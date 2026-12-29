from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Delivery, OnlineOrder, User
from ..schemas import (
    DeliveryCreate,
    DeliveryLocationUpdate,
    DeliveryOut,
    DeliveryStatusUpdate,
)
from ..security import get_current_user, record_audit, require_roles
from ..seed import serialize_user
from ..ws import hub

router = APIRouter(prefix="/api/v1/deliveries", tags=["Home Deliveries & Live GPS"])


@router.get("", response_model=List[DeliveryOut])
def list_deliveries(
    rider_id: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    q = db.query(Delivery)
    if user.role == "delivery":
        q = q.filter(Delivery.assigned_rider_id == user.id)
    elif rider_id:
        q = q.filter(Delivery.assigned_rider_id == rider_id)
    if status:
        q = q.filter(Delivery.status == status)
    return q.order_by(Delivery.created_at.desc()).all()


@router.post("", response_model=DeliveryOut, status_code=201)
async def create_delivery(
    body: DeliveryCreate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["cashier", "admin"])),
):
    rider = db.get(User, body.assigned_rider_id)
    if rider is None or rider.role != "delivery" or not rider.active:
        raise HTTPException(status_code=400, detail="Assigned delivery rider is invalid or inactive")
    if not serialize_user(rider)["is_driver_verified"]:
        raise HTTPException(status_code=400, detail="Driver KYC verification is incomplete; cannot dispatch")

    del_id = f"DEL-{302 + db.query(Delivery).count()}"
    task = Delivery(
        id=del_id,
        bill_id=body.bill_id,
        assigned_rider_id=rider.id,
        assigned_rider_name=rider.name,
        assigned_rider_vehicle=rider.counter,
        assigned_by_cashier=actor.name,
        customer_name=body.customer_name.strip(),
        customer_phone=body.customer_phone.strip(),
        delivery_address=body.delivery_address.strip(),
        latitude=body.latitude,
        longitude=body.longitude,
        rider_lat=6.9068,
        rider_lng=79.8588,
        route_progress=0.0,
        payment_method=body.payment_method,
        is_paid=body.is_paid,
        total_amount=body.total_amount,
        items_json=body.items,
        assigned_at=datetime.now().strftime("%H:%M"),
        status="assigned",
        note=body.note,
    )
    db.add(task)
    # If this delivery dispatches an Online Order, move OnlineOrder -> out_for_delivery
    linked_order = db.get(OnlineOrder, body.bill_id)
    if linked_order is not None:
        linked_order.status = "out_for_delivery"
    record_audit(db, actor, "Delivery Dispatched", del_id, f"Rider={rider.name}, Customer={task.customer_name}")
    db.commit()
    db.refresh(task)

    await hub.broadcast(
        "delivery_assigned",
        {
            "delivery_id": task.id,
            "bill_id": task.bill_id,
            "rider_id": task.assigned_rider_id,
            "rider_name": task.assigned_rider_name,
            "customer_name": task.customer_name,
            "status": task.status,
        },
    )
    return task


@router.patch("/{delivery_id}/status", response_model=DeliveryOut)
async def update_delivery_status(
    delivery_id: str,
    body: DeliveryStatusUpdate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles(["delivery", "admin", "cashier"])),
):
    task = db.get(Delivery, delivery_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Delivery task not found")
    now_hm = datetime.now().strftime("%H:%M")
    task.status = body.status
    if body.status == "picked_up":
        task.picked_up_at = now_hm
        task.route_progress = max(task.route_progress, 0.08)
    elif body.status == "on_the_way":
        task.picked_up_at = task.picked_up_at or now_hm
        task.on_the_way_at = now_hm
        task.route_progress = max(task.route_progress, 0.15)
    elif body.status == "delivered":
        task.picked_up_at = task.picked_up_at or now_hm
        task.on_the_way_at = task.on_the_way_at or now_hm
        task.delivered_at = now_hm
        task.route_progress = 1.0
        task.rider_lat = task.latitude
        task.rider_lng = task.longitude
        linked_order = db.get(OnlineOrder, task.bill_id)
        if linked_order is not None:
            linked_order.status = "delivered"

    record_audit(db, actor, "Delivery Status Updated", task.id, f"Status -> {task.status}")
    db.commit()

    await hub.broadcast(
        "delivery_status_updated",
        {
            "delivery_id": task.id,
            "status": task.status,
            "route_progress": task.route_progress,
            "rider_lat": task.rider_lat,
            "rider_lng": task.rider_lng,
        },
    )
    return task


@router.patch("/{delivery_id}/location", response_model=DeliveryOut)
async def update_rider_gps(
    delivery_id: str,
    body: DeliveryLocationUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["delivery", "admin"])),
):
    task = db.get(Delivery, delivery_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Delivery task not found")
    task.rider_lat = body.rider_lat
    task.rider_lng = body.rider_lng
    if body.route_progress is not None:
        task.route_progress = body.route_progress
    db.commit()

    await hub.broadcast(
        "rider_location_update",
        {
            "delivery_id": task.id,
            "rider_lat": task.rider_lat,
            "rider_lng": task.rider_lng,
            "route_progress": task.route_progress,
        },
    )
    return task
