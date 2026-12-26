from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import MarkdownRule, Product, ProductBarcode, User
from ..schemas import BarcodeCreate, BarcodeLookupOut, BarcodeOut, ProductOut
from ..security import record_audit, require_roles
from ..ws import hub

router = APIRouter(prefix="/api/v1/barcodes", tags=["Barcode Registry Database"])


def _compute_pos_pricing(product: Product, rule: MarkdownRule) -> tuple[int, int, bool, Optional[str]]:
    if not product.is_loose:
        return product.price_per_unit, 0, False, None
    grade = (product.grade or "A").upper()
    if grade == "C" and rule.block_grade_c:
        return 0, 100, True, f"{product.name} is blocked from sale (Grade C Spoiled — Manager AI Inspection)."
    if grade == "B":
        disc = rule.grade_b_discount_pct
        active = product.price_per_unit - round(product.price_per_unit * disc / 100)
        return active, disc, False, None
    return product.price_per_unit, 0, False, None


def _serialize_barcode(b: ProductBarcode, rule: MarkdownRule) -> BarcodeOut:
    p = b.product
    active_price, _, blocked, _ = _compute_pos_pricing(p, rule)
    return BarcodeOut(
        id=b.id,
        barcode_value=b.barcode_value,
        barcode_type=b.barcode_type,
        product_id=p.id,
        product_name=p.name,
        product_category=p.category,
        is_loose=p.is_loose,
        unit_label=p.unit_label,
        price_per_unit=p.price_per_unit,
        active_selling_price=active_price,
        grade=p.grade,
        blocked_for_sale=blocked,
        pack_label=b.pack_label,
        is_primary=b.is_primary,
        created_by=b.created_by,
    )


@router.get("", response_model=List[BarcodeOut])
def list_barcodes(
    search: Optional[str] = Query(default=None),
    product_id: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    """Returns all registered barcode-to-thing mappings with live daily & freshness prices."""
    rule = db.get(MarkdownRule, 1) or MarkdownRule(id=1)
    q = db.query(ProductBarcode).options(joinedload(ProductBarcode.product))
    if product_id:
        q = q.filter(ProductBarcode.product_id == product_id.strip())
    rows = q.order_by(ProductBarcode.id.desc()).all()
    out = [_serialize_barcode(r, rule) for r in rows if r.product is not None]
    if search:
        s = search.strip().lower()
        out = [
            r
            for r in out
            if s in r.barcode_value.lower()
            or s in r.product_name.lower()
            or s in r.product_id.lower()
            or s in r.barcode_type.lower()
        ]
    return out


@router.get("/lookup/{code}", response_model=BarcodeLookupOut)
def lookup_barcode_full(code: str, db: Session = Depends(get_db)):
    """Fast POS lookup: resolves any registered EAN-13 / UPC / PLU / QR barcode to its linked Thing + active AI price."""
    clean = code.strip()
    rule = db.get(MarkdownRule, 1) or MarkdownRule(id=1)

    mapping = (
        db.query(ProductBarcode)
        .options(joinedload(ProductBarcode.product))
        .filter(ProductBarcode.barcode_value == clean)
        .first()
    )
    if mapping is not None and mapping.product is not None:
        prod = mapping.product
        btype = mapping.barcode_type
        pack = mapping.pack_label
    else:
        prod = (
            db.query(Product)
            .filter((Product.plu == clean) | (Product.barcode == clean) | (Product.id == clean))
            .first()
        )
        if prod is None:
            raise HTTPException(status_code=404, detail=f"Barcode '{clean}' not found in Barcode Database")
        btype = "PLU" if prod.is_loose else "EAN13"
        pack = prod.unit_label

    active_price, disc, blocked, reason = _compute_pos_pricing(prod, rule)
    all_codes = [b.barcode_value for b in db.query(ProductBarcode).filter(ProductBarcode.product_id == prod.id).all()]
    if prod.plu not in all_codes:
        all_codes.append(prod.plu)

    return BarcodeLookupOut(
        found=True,
        barcode_value=clean,
        barcode_type=btype,
        pack_label=pack,
        product=ProductOut.model_validate(prod),
        active_selling_price=active_price,
        discount_pct=disc,
        blocked_for_sale=blocked,
        block_reason=reason,
        all_barcodes=all_codes,
    )


@router.post("", response_model=BarcodeOut, status_code=201)
async def assign_barcode_to_product(
    body: BarcodeCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["admin", "cashier"])),
):
    """Picks an existing Thing from the products database and binds a new barcode / PLU / QR code to it."""
    clean_code = body.barcode_value.strip()
    prod = db.get(Product, body.product_id.strip())
    if prod is None:
        raise HTTPException(status_code=404, detail=f"Product '{body.product_id}' not found in Things database")

    existing = (
        db.query(ProductBarcode)
        .options(joinedload(ProductBarcode.product))
        .filter(ProductBarcode.barcode_value == clean_code)
        .first()
    )
    if existing is not None:
        owner = existing.product.name if existing.product else existing.product_id
        raise HTTPException(
            status_code=409,
            detail=f"Barcode '{clean_code}' is already linked to '{owner}' ({existing.product_id})",
        )

    mapping = ProductBarcode(
        barcode_value=clean_code,
        barcode_type=body.barcode_type.strip().upper(),
        product_id=prod.id,
        pack_label=body.pack_label.strip() or prod.unit_label,
        is_primary=body.is_primary,
        created_by=actor.name,
    )
    if body.is_primary or (not prod.is_loose and not prod.barcode):
        prod.barcode = clean_code
    db.add(mapping)
    record_audit(db, actor, "Barcode Linked to Thing", clean_code, f"{prod.id} ({prod.name}) [{mapping.barcode_type}]")
    db.commit()
    db.refresh(mapping)
    mapping.product = prod

    rule = db.get(MarkdownRule, 1) or MarkdownRule(id=1)
    serialized = _serialize_barcode(mapping, rule)
    await hub.broadcast(
        "barcode_mapped",
        {
            "barcode_value": serialized.barcode_value,
            "barcode_type": serialized.barcode_type,
            "product_id": serialized.product_id,
            "product_name": serialized.product_name,
        },
    )
    return serialized


@router.delete("/{barcode_id}")
def delete_barcode_mapping(
    barcode_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    mapping = db.get(ProductBarcode, barcode_id)
    if mapping is None:
        raise HTTPException(status_code=404, detail="Barcode mapping not found")
    code = mapping.barcode_value
    pid = mapping.product_id
    db.delete(mapping)
    record_audit(db, admin, "Barcode Removed", code, f"Unlinked from {pid}")
    db.commit()
    return {"deleted": True, "barcode_value": code, "product_id": pid}
