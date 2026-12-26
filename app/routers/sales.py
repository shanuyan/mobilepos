from __future__ import annotations

from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Product, Sale, SaleItem, StockMovement, User
from ..schemas import SaleCreate, SaleOut, SaleVoidRequest
from ..security import record_audit, require_roles
from ..ws import hub

router = APIRouter(prefix="/api/v1/sales", tags=["POS Sales & Billing"])


@router.get("", response_model=List[SaleOut])
def list_sales(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["admin", "cashier"])),
):
    return (
        db.query(Sale)
        .options(joinedload(Sale.items))
        .order_by(Sale.created_at.desc())
        .all()
    )


@router.post("", response_model=SaleOut, status_code=201)
async def create_sale(
    body: SaleCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["cashier", "admin"])),
):
    sale_num = 9042 + db.query(Sale).count()
    sale_id = f"POS-{sale_num}"
    now_hm = datetime.now().strftime("%H:%M")

    sale = Sale(
        id=sale_id,
        cashier_name=actor.name,
        payment_method=body.payment_method,
        total_amount=body.total_amount,
        discount_saved=body.discount_saved,
        cash_received=body.cash_received,
        change_due=body.change_due,
        status="completed",
        timestamp_label=now_hm,
    )
    for line in body.items:
        sale.items.append(
            SaleItem(
                product_id=line.product_id,
                name=line.name,
                meta=line.meta,
                final_price=line.final_price,
            )
        )
        if line.product_id:
            prod = db.get(Product, line.product_id)
            if prod is not None:
                deduct = max(1, line.qty_deduct)
                prod.stock_qty = max(0, prod.stock_qty - deduct)
                db.add(
                    StockMovement(
                        product_id=prod.id,
                        delta=-deduct,
                        new_stock_qty=prod.stock_qty,
                        reason=f"POS Sale {sale_id}",
                        actor=actor.name,
                    )
                )

    db.add(sale)
    record_audit(db, actor, "POS Sale Completed", sale_id, f"Total Rs.{body.total_amount} via {body.payment_method}")
    db.commit()
    db.refresh(sale)

    await hub.broadcast(
        "sale_completed",
        {
            "sale_id": sale.id,
            "cashier": actor.name,
            "total_amount": sale.total_amount,
            "payment_method": sale.payment_method,
        },
    )
    return sale


@router.post("/{sale_id}/void", response_model=SaleOut)
def void_sale(
    sale_id: str,
    body: SaleVoidRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    sale = db.query(Sale).options(joinedload(Sale.items)).filter(Sale.id == sale_id).first()
    if sale is None:
        raise HTTPException(status_code=404, detail="Sale bill not found")
    sale.status = "voided"
    sale.void_reason = body.reason.strip()
    record_audit(db, admin, "Sale Bill Voided", sale.id, body.reason.strip())
    db.commit()
    return sale


@router.post("/{sale_id}/restore", response_model=SaleOut)
def restore_sale(
    sale_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    sale = db.query(Sale).options(joinedload(Sale.items)).filter(Sale.id == sale_id).first()
    if sale is None:
        raise HTTPException(status_code=404, detail="Sale bill not found")
    sale.status = "completed"
    sale.void_reason = None
    record_audit(db, admin, "Sale Bill Restored", sale.id, "Restored from voided status")
    db.commit()
    return sale
