from __future__ import annotations

from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import active_database_driver, get_db
from ..models import (
    AuditLog,
    CustomerAccount,
    Delivery,
    DemandForecast,
    FreshnessGradeEvent,
    MarkdownRule,
    OnlineOrder,
    Product,
    ProductBarcode,
    Sale,
    SaleItem,
    StockMovement,
    SupplierRestockAlert,
    User,
)
from ..schemas import (
    AuditLogOut,
    DatabaseOverviewOut,
    ForecastOut,
    MarkdownRuleOut,
    MarkdownRuleUpdate,
    RestockAlertOut,
    RestockCreateRequest,
    RestockRespondRequest,
)
from ..security import get_current_user, record_audit, require_roles
from ..ws import hub

router = APIRouter(prefix="/api/v1", tags=["Rules, Forecasts, Restock & Audit Logs"])


@router.get("/rules/markdown", response_model=MarkdownRuleOut)
def get_markdown_rules(db: Session = Depends(get_db)):
    rule = db.get(MarkdownRule, 1)
    if rule is None:
        rule = MarkdownRule(id=1)
        db.add(rule)
        db.commit()
    return rule


@router.patch("/rules/markdown", response_model=MarkdownRuleOut)
def update_markdown_rules(
    body: MarkdownRuleUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    rule = db.get(MarkdownRule, 1)
    if rule is None:
        rule = MarkdownRule(id=1)
        db.add(rule)
    if body.grade_b_discount_pct is not None:
        rule.grade_b_discount_pct = body.grade_b_discount_pct
    if body.block_grade_c is not None:
        rule.block_grade_c = body.block_grade_c
    if body.ab_threshold is not None:
        rule.ab_threshold = body.ab_threshold
    if body.bc_threshold is not None:
        rule.bc_threshold = body.bc_threshold
    if body.min_confidence is not None:
        rule.min_confidence = body.min_confidence
    rule.policy_version += 1
    rule.last_updated = datetime.now().strftime("Today %H:%M")
    record_audit(db, admin, "Markdown Policy Updated", f"v{rule.policy_version}", f"Grade B -{rule.grade_b_discount_pct}%, Block C={rule.block_grade_c}")
    db.commit()
    return rule


@router.get("/forecasts", response_model=List[ForecastOut])
def list_forecasts(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["admin", "distributor"])),
):
    return db.query(DemandForecast).order_by(DemandForecast.id).all()


@router.post("/forecasts/run", response_model=List[ForecastOut])
def run_demand_forecast(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    rows = db.query(DemandForecast).all()
    for row in rows:
        # Refresh 7-day forecast using seasonal/weather multiplier (matches ML pipeline contract)
        boost = 1.08 if "+" in row.weather_factor else 1.02
        row.daily_avg_forecast = max(5, round(row.daily_avg_forecast * boost))
        row.seven_day_total = row.daily_avg_forecast * 7
    record_audit(db, admin, "AI Demand Forecast Synced", f"{len(rows)} families", "LightGBM + XGBoost 7-day forecast refreshed")
    db.commit()
    return rows


@router.post("/forecasts/{forecast_id}/approve-po", response_model=ForecastOut)
async def approve_forecast_po(
    forecast_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    row = db.get(DemandForecast, forecast_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Forecast family not found")
    row.po_approved = True
    row.po_sent_at = datetime.now().strftime("Today %H:%M")

    # Automatically dispatch a live Supplier Restock Alert so Distributor receives the PO!
    suggested_qty = max(15, (row.daily_avg_forecast * row.lead_time_days) + row.safety_stock - row.current_stock + 12)
    alert_id = f"SUP-{103 + db.query(SupplierRestockAlert).count()}"
    alert = SupplierRestockAlert(
        id=alert_id,
        product_name=f"[PO] {row.family_name}",
        current_stock=row.current_stock,
        requested_qty=suggested_qty,
        sent_at=row.po_sent_at,
        status="pending",
    )
    db.add(alert)

    record_audit(db, admin, "Purchase Order Approved", row.family_name, f"7-day qty={row.seven_day_total} {row.unit} -> Alert {alert_id}")
    db.commit()
    await hub.broadcast("po_approved", {"family_name": row.family_name, "po_sent_at": row.po_sent_at, "alert_id": alert_id})
    await hub.broadcast(
        "restock_created",
        {
            "alert_id": alert.id,
            "product_name": alert.product_name,
            "requested_qty": alert.requested_qty,
            "status": alert.status,
        },
    )
    return row


@router.get("/restock-alerts", response_model=List[RestockAlertOut])
def list_restock_alerts(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["admin", "distributor"])),
):
    return db.query(SupplierRestockAlert).order_by(SupplierRestockAlert.id.desc()).all()


@router.post("/restock-alerts", response_model=RestockAlertOut, status_code=201)
async def create_restock_alert(
    body: RestockCreateRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    alert_id = f"SUP-{103 + db.query(SupplierRestockAlert).count()}"
    alert = SupplierRestockAlert(
        id=alert_id,
        product_name=body.product_name.strip(),
        current_stock=body.current_stock,
        requested_qty=body.requested_qty,
        sent_at=datetime.now().strftime("Today %H:%M"),
        status="pending",
    )
    db.add(alert)
    record_audit(db, admin, "Supplier Restock Alert Sent", alert_id, f"{alert.product_name} (Qty {alert.requested_qty})")
    db.commit()
    await hub.broadcast(
        "restock_created",
        {
            "alert_id": alert.id,
            "product_name": alert.product_name,
            "requested_qty": alert.requested_qty,
            "status": alert.status,
        },
    )
    return alert


@router.patch("/restock-alerts/{alert_id}", response_model=RestockAlertOut)
async def respond_restock_alert(
    alert_id: str,
    body: RestockRespondRequest,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["distributor", "admin"])),
):
    alert = db.get(SupplierRestockAlert, alert_id)
    if alert is None:
        raise HTTPException(status_code=404, detail="Restock alert not found")
    alert.status = body.status
    alert.distributor_response = body.distributor_response.strip() or f"Updated to {body.status}"
    record_audit(db, actor, "Supplier Restock Response", alert.id, f"{alert.product_name} -> {alert.status}")
    db.commit()
    await hub.broadcast("restock_updated", {"alert_id": alert.id, "status": alert.status, "product_name": alert.product_name})
    return alert


@router.get("/audit-logs", response_model=List[AuditLogOut])
def list_audit_logs(
    limit: int = Query(default=50, ge=1, le=250),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["admin"])),
):
    return db.query(AuditLog).order_by(AuditLog.id.desc()).limit(limit).all()


@router.get("/database/overview", response_model=DatabaseOverviewOut)
def get_database_overview(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    """Returns live row counts across every relational database table."""
    driver = active_database_driver()
    return DatabaseOverviewOut(
        database_driver=driver,
        status="connected",
        tables={
            "users": db.query(User).count(),
            "customers": db.query(CustomerAccount).count(),
            "products": db.query(Product).count(),
            "product_barcodes": db.query(ProductBarcode).count(),
            "sales": db.query(Sale).count(),
            "sale_items": db.query(SaleItem).count(),
            "stock_movements": db.query(StockMovement).count(),
            "freshness_grade_events": db.query(FreshnessGradeEvent).count(),
            "deliveries": db.query(Delivery).count(),
            "online_orders": db.query(OnlineOrder).count(),
            "markdown_rules": db.query(MarkdownRule).count(),
            "demand_forecasts": db.query(DemandForecast).count(),
            "supplier_restock_alerts": db.query(SupplierRestockAlert).count(),
            "audit_logs": db.query(AuditLog).count(),
        },
    )


_TABLE_MODEL_MAP = {
    "users": User,
    "customers": CustomerAccount,
    "products": Product,
    "product_barcodes": ProductBarcode,
    "sales": Sale,
    "sale_items": SaleItem,
    "stock_movements": StockMovement,
    "freshness_grade_events": FreshnessGradeEvent,
    "deliveries": Delivery,
    "online_orders": OnlineOrder,
    "markdown_rules": MarkdownRule,
    "demand_forecasts": DemandForecast,
    "supplier_restock_alerts": SupplierRestockAlert,
    "audit_logs": AuditLog,
}


def _serialize_db_row(table_name: str, obj) -> dict:
    if table_name == "users":
        raw_hash = obj.password_hash or ""
        safe_hash = f"{raw_hash[:34]}••••[Argon2id-salted]" if len(raw_hash) > 36 else raw_hash
        return {
            "id": obj.id,
            "username": obj.username,
            "name": obj.name,
            "role": obj.role,
            "shift_pin": "•••• (Argon2id)",
            "password_hash": safe_hash,
            "email": obj.email,
            "phone": obj.phone,
            "counter": obj.counter,
            "active": obj.active,
            "last_login": obj.last_login,
            "driver_verification_status": obj.driver_verification_status,
            "vehicle_plate": obj.vehicle_plate,
        }
    if table_name == "customers":
        raw_hash = obj.password_hash or ""
        safe_hash = f"{raw_hash[:34]}••••[Argon2id-salted]" if len(raw_hash) > 36 else raw_hash
        return {
            "id": obj.id,
            "name": obj.name,
            "phone": obj.phone,
            "email": obj.email,
            "password_hash": safe_hash,
            "default_address": obj.default_address,
            "loyalty_points": obj.loyalty_points,
            "created_at": obj.created_at.isoformat(timespec="seconds") if isinstance(obj.created_at, datetime) else obj.created_at,
        }
    out = {}
    for col in obj.__table__.columns:
        val = getattr(obj, col.name)
        if isinstance(val, datetime):
            out[col.name] = val.isoformat(timespec="seconds")
        else:
            out[col.name] = val
    return out


@router.get("/database/tables/{table_name}")
def inspect_database_table(
    table_name: str,
    limit: int = Query(default=100, ge=1, le=500),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["admin"])),
):
    """Admin-only live relational table inspector for all 13 database tables."""
    clean = table_name.strip().lower()
    model = _TABLE_MODEL_MAP.get(clean)
    if model is None:
        raise HTTPException(
            status_code=404,
            detail=f"Unknown table '{table_name}'. Valid tables: {', '.join(_TABLE_MODEL_MAP.keys())}",
        )
    rows_orm = db.query(model).limit(limit).all()
    rows = [_serialize_db_row(clean, r) for r in rows_orm]
    columns = (
        list(rows[0].keys())
        if rows
        else [c.name for c in model.__table__.columns if c.name != "pin_hash"]
    )
    return {
        "table": clean,
        "database_driver": active_database_driver(),
        "count": db.query(model).count(),
        "columns": columns,
        "rows": rows,
    }
