from __future__ import annotations

from datetime import datetime
import re
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Product, ProductBarcode, StockMovement, User
from ..schemas import ProductCreate, ProductOut, ProductUpdate, StockAdjustRequest
from ..security import get_current_user, record_audit, require_roles
from ..ws import hub

router = APIRouter(prefix="/api/v1/products", tags=["Products & Stock"])


@router.get("", response_model=List[ProductOut])
def list_products(
    search: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    low_stock_only: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    q = db.query(Product)
    if category:
        q = q.filter(Product.category == category)
    items = q.order_by(Product.id).all()
    if search:
        s = search.strip().lower()
        items = [p for p in items if s in p.name.lower() or s in p.plu.lower() or s in p.category.lower()]
    if low_stock_only:
        items = [p for p in items if p.stock_qty <= p.reorder_level]
    return items


@router.get("/by-barcode/{code}", response_model=ProductOut)
def lookup_barcode(code: str, db: Session = Depends(get_db)):
    clean = code.strip()
    mapping = db.query(ProductBarcode).filter(ProductBarcode.barcode_value == clean).first()
    if mapping is not None:
        item = db.get(Product, mapping.product_id)
        if item is not None:
            return item
    item = (
        db.query(Product)
        .filter((Product.plu == clean) | (Product.barcode == clean) | (Product.id == clean))
        .first()
    )
    if item is None:
        raise HTTPException(status_code=404, detail=f"Barcode/PLU '{code}' not found")
    return item


@router.post("", response_model=ProductOut, status_code=201)
async def create_product(
    body: ProductCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["admin", "cashier"])),
):
    clean_plu = body.plu.strip()
    clean_barcode = body.barcode.strip() if body.barcode and body.barcode.strip() else (None if body.is_loose else clean_plu)
    if db.query(Product).filter(Product.plu == clean_plu).first():
        raise HTTPException(status_code=409, detail=f"Barcode/PLU '{clean_plu}' already exists")
    if clean_barcode and db.query(ProductBarcode).filter(ProductBarcode.barcode_value == clean_barcode).first():
        raise HTTPException(status_code=409, detail=f"Barcode '{clean_barcode}' already exists in Barcode Registry")
    max_num = 0
    for p in db.query(Product).all():
        m = re.search(r"(\d+)$", p.id)
        if m:
            max_num = max(max_num, int(m.group(1)))
    now_label = datetime.now().strftime("Today %H:%M")
    prod = Product(
        id=f"PRD-{max_num + 1:03d}",
        barcode=clean_barcode,
        plu=clean_plu,
        name=body.name.strip(),
        category=body.category.strip(),
        is_loose=body.is_loose,
        unit_label=body.unit_label.strip(),
        price_per_unit=body.price_per_unit,
        stock_qty=body.stock_qty,
        reorder_level=body.reorder_level,
        grade=body.grade.strip().upper(),
        origin=body.origin.strip(),
        price_updated_at=now_label,
        grade_updated_at=now_label,
    )
    db.add(prod)
    db.flush()
    primary_code = clean_barcode or clean_plu
    if db.query(ProductBarcode).filter(ProductBarcode.barcode_value == primary_code).first() is None:
        db.add(
            ProductBarcode(
                barcode_value=primary_code,
                barcode_type="PLU" if prod.is_loose else "EAN13",
                product_id=prod.id,
                pack_label=prod.unit_label,
                is_primary=True,
                created_by=actor.name,
            )
        )
    db.add(StockMovement(product_id=prod.id, delta=prod.stock_qty, new_stock_qty=prod.stock_qty, reason="Initial SKU creation", actor=actor.name))
    record_audit(db, actor, "Product Registered", prod.id, f"{prod.name} (Code {primary_code}, Rs. {prod.price_per_unit})")
    db.commit()
    await hub.broadcast(
        "product_updated",
        {
            "product_id": prod.id,
            "name": prod.name,
            "price_per_unit": prod.price_per_unit,
            "stock_qty": prod.stock_qty,
            "grade": prod.grade,
        },
    )
    return prod


@router.patch("/{product_id}", response_model=ProductOut)
async def update_product(
    product_id: str,
    body: ProductUpdate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["admin"])),
):
    prod = db.get(Product, product_id)
    if prod is None:
        raise HTTPException(status_code=404, detail="Product not found")
    now_label = datetime.now().strftime("Today %H:%M")
    if body.name is not None:
        prod.name = body.name.strip()
    if body.barcode is not None:
        prod.barcode = body.barcode.strip() or None
    if body.category is not None:
        prod.category = body.category.strip()
    if body.price_per_unit is not None:
        if prod.price_per_unit != body.price_per_unit:
            prod.price_updated_at = now_label
        prod.price_per_unit = body.price_per_unit
    if body.stock_qty is not None:
        delta = body.stock_qty - prod.stock_qty
        prod.stock_qty = body.stock_qty
        db.add(StockMovement(product_id=prod.id, delta=delta, new_stock_qty=prod.stock_qty, reason="Admin edit", actor=actor.name))
    if body.reorder_level is not None:
        prod.reorder_level = body.reorder_level
    if body.grade is not None:
        prod.grade = body.grade.strip().upper()
        prod.grade_updated_at = now_label
    if body.origin is not None:
        prod.origin = body.origin.strip()
    record_audit(db, actor, "Product Updated", prod.id, f"{prod.name}, Rs.{prod.price_per_unit}, Stock={prod.stock_qty}, Grade={prod.grade}")
    db.commit()
    await hub.broadcast(
        "product_updated",
        {
            "product_id": prod.id,
            "name": prod.name,
            "price_per_unit": prod.price_per_unit,
            "stock_qty": prod.stock_qty,
            "grade": prod.grade,
            "price_updated_at": prod.price_updated_at,
        },
    )
    return prod


@router.post("/{product_id}/adjust-stock", response_model=ProductOut)
async def adjust_stock(
    product_id: str,
    body: StockAdjustRequest,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["admin", "distributor", "cashier"])),
):
    prod = db.get(Product, product_id)
    if prod is None:
        raise HTTPException(status_code=404, detail="Product not found")
    prod.stock_qty = max(0, prod.stock_qty + body.delta)
    db.add(StockMovement(product_id=prod.id, delta=body.delta, new_stock_qty=prod.stock_qty, reason=body.reason, actor=actor.name))
    record_audit(db, actor, "Stock Adjusted", prod.id, f"Delta={body.delta:+d}, New={prod.stock_qty} ({body.reason})")
    db.commit()
    await hub.broadcast(
        "product_updated",
        {
            "product_id": prod.id,
            "name": prod.name,
            "price_per_unit": prod.price_per_unit,
            "stock_qty": prod.stock_qty,
            "grade": prod.grade,
        },
    )
    return prod


@router.get("/movements")
def list_stock_movements(
    limit: int = Query(default=30, ge=1, le=200),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    rows = db.query(StockMovement).order_by(StockMovement.id.desc()).limit(limit).all()
    return [
        {
            "id": r.id,
            "product_id": r.product_id,
            "delta": r.delta,
            "new_stock_qty": r.new_stock_qty,
            "reason": r.reason,
            "actor": r.actor,
            "created_at": r.created_at.isoformat(),
        }
        for r in rows
    ]
