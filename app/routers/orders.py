from __future__ import annotations

from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import CustomerAccount, MarkdownRule, OnlineOrder, Product, StockMovement, User
from ..schemas import OnlineOrderCreate, OnlineOrderOut, OnlineOrderStatusUpdate
from ..security import get_authenticated_order_actor, get_current_customer, record_audit, require_roles
from ..ws import hub

router = APIRouter(prefix="/api/v1/orders", tags=["Online Orders & Live Alerts"])


@router.get("/track", response_model=List[OnlineOrderOut])
def track_customer_orders(
    q: str = Query(..., min_length=3, description="Order ID (e.g. ORD-8822) or customer phone number"),
    db: Session = Depends(get_db),
):
    """Public customer-safe order status tracker by Order ID or phone number."""
    term = q.strip()
    digits = "".join(ch for ch in term if ch.isdigit())
    rows = db.query(OnlineOrder).order_by(OnlineOrder.created_at.desc()).all()
    matched = []
    for o in rows:
        o_digits = "".join(ch for ch in o.phone if ch.isdigit())
        if o.id.lower() == term.lower() or (len(digits) >= 7 and digits in o_digits):
            matched.append(o)
    return matched[:10]


@router.get("/my", response_model=List[OnlineOrderOut])
def list_my_customer_orders(
    customer: CustomerAccount = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    """Returns all online orders belonging to the currently signed-in customer."""
    my_digits = "".join(ch for ch in customer.phone if ch.isdigit())
    rows = db.query(OnlineOrder).order_by(OnlineOrder.created_at.desc()).all()
    matched = [
        o for o in rows
        if o.phone.strip() == customer.phone.strip()
        or (len(my_digits) >= 7 and my_digits in "".join(ch for ch in o.phone if ch.isdigit()))
    ]
    return matched[:25]


@router.get("", response_model=List[OnlineOrderOut])
def list_orders(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["admin", "cashier"])),
):
    return db.query(OnlineOrder).order_by(OnlineOrder.created_at.desc()).all()


@router.post("", response_model=OnlineOrderOut, status_code=201)
async def place_online_order(
    body: OnlineOrderCreate,
    actor: tuple[CustomerAccount | None, User | None] = Depends(get_authenticated_order_actor),
    db: Session = Depends(get_db),
):
    auth_customer, auth_staff = actor
    order_id = f"ORD-{8822 + db.query(OnlineOrder).count()}"
    rule = db.get(MarkdownRule, 1)
    block_c = rule.block_grade_c if rule else True

    # Validate Grade C block + deduct live product stock + record stock movement
    for it in body.items:
        pid = it.get("product_id")
        prod = db.get(Product, str(pid)) if pid else None
        if prod is None and it.get("name"):
            prod = db.query(Product).filter(Product.name == str(it.get("name"))).first()
        if prod is not None:
            if prod.is_loose and prod.grade == "C" and block_c:
                raise HTTPException(
                    status_code=400,
                    detail=f'"{prod.name}" is currently unavailable due to quality grading.',
                )
            qty_raw = it.get("qty", 1)
            try:
                deduct = max(1, int(round(float(qty_raw))))
            except Exception:
                deduct = 1
            prod.stock_qty = max(0, prod.stock_qty - deduct)
            db.add(
                StockMovement(
                    product_id=prod.id,
                    delta=-deduct,
                    new_stock_qty=prod.stock_qty,
                    reason=f"Online Order {order_id}",
                    actor=(auth_customer.name if auth_customer else body.customer_name.strip()) or "Online Customer",
                )
            )

    customer_name = body.customer_name.strip() or (auth_customer.name if auth_customer else "Customer")
    customer_phone = body.phone.strip() or (auth_customer.phone if auth_customer else "")

    order = OnlineOrder(
        id=order_id,
        customer_name=customer_name,
        phone=customer_phone,
        address=body.address.strip(),
        placed_at=datetime.now().strftime("Today %H:%M"),
        payment_method=body.payment_method,
        payment_verified=body.payment_method != "Cash on Delivery",
        status="placed",
        items_json=body.items,
        total=body.total,
    )
    db.add(order)

    # Award loyalty points to the signed-in customer account
    target_cust = auth_customer or db.query(CustomerAccount).filter(CustomerAccount.phone == customer_phone).first()
    if target_cust is not None:
        target_cust.loyalty_points += max(1, body.total // 100)

    record_audit(
        db,
        auth_staff,
        "Online Order Placed",
        order_id,
        f"{order.customer_name} • Rs.{order.total}",
        fallback_username=(auth_customer.email if auth_customer else "customer-web"),
        fallback_role="customer",
    )
    db.commit()
    db.refresh(order)

    await hub.broadcast(
        "new_online_order",
        {
            "order_id": order.id,
            "customer_name": order.customer_name,
            "total": order.total,
            "status": order.status,
            "placed_at": order.placed_at,
        },
    )
    return order


@router.patch("/{order_id}/status", response_model=OnlineOrderOut)
async def update_order_status(
    order_id: str,
    body: OnlineOrderStatusUpdate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["admin", "cashier"])),
):
    order = db.get(OnlineOrder, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Online order not found")
    order.status = body.status
    record_audit(db, actor, "Online Order Status", order.id, f"Status -> {body.status}")
    db.commit()
    await hub.broadcast("order_status_updated", {"order_id": order.id, "status": order.status})
    return order
