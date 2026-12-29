from __future__ import annotations

from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import OnlineOrder, User
from ..schemas import OnlineOrderCreate, OnlineOrderOut, OnlineOrderStatusUpdate
from ..security import record_audit, require_roles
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


@router.get("", response_model=List[OnlineOrderOut])
def list_orders(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["admin", "cashier"])),
):
    return db.query(OnlineOrder).order_by(OnlineOrder.created_at.desc()).all()


@router.post("", response_model=OnlineOrderOut, status_code=201)
async def place_online_order(body: OnlineOrderCreate, db: Session = Depends(get_db)):
    order_id = f"ORD-{8822 + db.query(OnlineOrder).count()}"
    order = OnlineOrder(
        id=order_id,
        customer_name=body.customer_name.strip(),
        phone=body.phone.strip(),
        address=body.address.strip(),
        placed_at=datetime.now().strftime("Today %H:%M"),
        payment_method=body.payment_method,
        payment_verified=True,
        status="placed",
        items_json=body.items,
        total=body.total,
    )
    db.add(order)
    record_audit(
        db,
        None,
        "Online Order Placed",
        order_id,
        f"{order.customer_name} • Rs.{order.total}",
        fallback_username="customer-web",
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
