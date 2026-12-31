from __future__ import annotations

import re
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..schemas import (
    DriverVerificationUpdate,
    IssueTempPasswordRequest,
    UserCreate,
    UserOut,
    UserUpdate,
    is_valid_sl_nic,
)
from ..security import hash_secret, record_audit, require_roles, validate_strong_password
from ..seed import serialize_user

router = APIRouter(prefix="/api/v1/users", tags=["Users & Driver KYC (Admin)"])


@router.get("", response_model=List[UserOut])
def list_users(
    role: Optional[str] = Query(default=None),
    verified_only: bool = Query(default=False),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(["admin", "cashier"])),
):
    q = db.query(User)
    if role:
        q = q.filter(User.role == role)
    users = [serialize_user(u) for u in q.order_by(User.id).all()]
    if verified_only:
        users = [u for u in users if u["active"] and u["is_driver_verified"]]
    return [UserOut(**u) for u in users]


@router.post("", response_model=UserOut, status_code=201)
def create_user(
    body: UserCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    clean_user = body.username.strip().lower()
    validate_strong_password(body.password)
    if db.query(User).filter(User.username == clean_user).first():
        raise HTTPException(status_code=409, detail=f'Username "{clean_user}" already exists')
    clean_pin = body.pin.strip()
    if clean_pin and not re.match(r"^\d{4}$", clean_pin):
        raise HTTPException(status_code=400, detail="Offline Shift PIN must be exactly 4 digits")

    if body.role == "delivery":
        if len(body.phone.strip()) < 9:
            raise HTTPException(status_code=400, detail="Delivery driver requires a valid phone number")
        if not is_valid_sl_nic(body.nic_number):
            raise HTTPException(status_code=400, detail="Enter valid Sri Lankan NIC (12 digits or 9 digits + V/X)")
        if len(body.license_number.strip()) < 5:
            raise HTTPException(status_code=400, detail="Valid Driving License number is required")
        if len(body.vehicle_plate.strip()) < 4:
            raise HTTPException(status_code=400, detail="Valid vehicle registration plate is required")

    max_num = 0
    for u in db.query(User).all():
        m = re.search(r"(\d+)$", u.id)
        if m:
            max_num = max(max_num, int(m.group(1)))
    new_id = f"USR-{max_num + 1:02d}"
    pin_val = clean_pin or f"{(1000 + (max_num + 1) * 1111) % 9999:04d}"
    vtype = body.vehicle_type.strip() or "Motorbike"
    plate = body.vehicle_plate.strip().upper()
    counter = f"{vtype} • {plate}" if (body.role == "delivery" and plate) else (body.counter.strip() or body.role.title())
    all_checked = body.nic_verified and body.license_verified and body.vehicle_verified and body.background_verified
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M")

    user = User(
        id=new_id,
        username=clean_user,
        name=body.name.strip(),
        email=body.email.strip() or f"{clean_user}@foodcity-demo.lk",
        phone=body.phone.strip(),
        password_hash=hash_secret(body.password.strip()),
        pin_hash=hash_secret(pin_val),
        pin_display=pin_val,
        role=body.role,
        counter=counter,
        active=True,
        last_login="Just created",
        nic_number=body.nic_number.strip().upper(),
        license_number=body.license_number.strip().upper(),
        license_expiry=body.license_expiry.strip(),
        vehicle_type=vtype if body.role == "delivery" else "",
        vehicle_plate=plate if body.role == "delivery" else "",
        emergency_contact=body.emergency_contact.strip(),
        nic_verified=body.role == "delivery" and body.nic_verified,
        license_verified=body.role == "delivery" and body.license_verified,
        vehicle_verified=body.role == "delivery" and body.vehicle_verified,
        background_verified=body.role == "delivery" and body.background_verified,
        driver_verification_status=("verified" if all_checked else "pending") if body.role == "delivery" else "verified",
        verified_at=now_str if (body.role == "delivery" and all_checked) else None,
        verified_by=admin.name if (body.role == "delivery" and all_checked) else None,
    )
    db.add(user)
    record_audit(db, admin, "Created Staff Account", f"@{clean_user}", f"Role={body.role}, KYC={user.driver_verification_status}")
    db.commit()
    return UserOut(**serialize_user(user))


@router.patch("/{user_id}", response_model=UserOut)
def update_user(
    user_id: str,
    body: UserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="Staff account not found")
    is_self = admin.id == user.id
    if body.pin is not None and body.pin.strip():
        if not re.match(r"^\d{4}$", body.pin.strip()):
            raise HTTPException(status_code=400, detail="PIN must be exactly 4 digits")
        user.pin_display = body.pin.strip()
        user.pin_hash = hash_secret(body.pin.strip())
    if body.name is not None and body.name.strip():
        user.name = body.name.strip()
    if body.email is not None and body.email.strip():
        user.email = body.email.strip()
    if body.phone is not None:
        user.phone = body.phone.strip()
    if body.role is not None and not is_self:
        user.role = body.role
    if body.active is not None and not is_self:
        user.active = body.active
    if body.nic_number is not None:
        if body.nic_number.strip() and not is_valid_sl_nic(body.nic_number):
            raise HTTPException(status_code=400, detail="Invalid Sri Lankan NIC format")
        user.nic_number = body.nic_number.strip().upper()
    if body.license_number is not None:
        user.license_number = body.license_number.strip().upper()
    if body.license_expiry is not None:
        user.license_expiry = body.license_expiry.strip()
    if body.vehicle_type is not None:
        user.vehicle_type = body.vehicle_type.strip()
    if body.vehicle_plate is not None:
        user.vehicle_plate = body.vehicle_plate.strip().upper()
    if body.emergency_contact is not None:
        user.emergency_contact = body.emergency_contact.strip()
    if body.counter is not None and body.counter.strip():
        user.counter = body.counter.strip()
    elif user.role == "delivery" and user.vehicle_plate:
        user.counter = f"{user.vehicle_type or 'Motorbike'} • {user.vehicle_plate}"

    record_audit(db, admin, "Updated Staff Profile", f"@{user.username}", f"Role={user.role}, Active={user.active}")
    db.commit()
    return UserOut(**serialize_user(user))


@router.put("/{user_id}/driver-verification", response_model=UserOut)
def verify_driver(
    user_id: str,
    body: DriverVerificationUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    user = db.get(User, user_id)
    if user is None or user.role != "delivery":
        raise HTTPException(status_code=404, detail="Delivery driver not found")
    if not is_valid_sl_nic(body.nic_number):
        raise HTTPException(status_code=400, detail="Invalid Sri Lankan NIC format")
    if len(body.license_number.strip()) < 5 or len(body.vehicle_plate.strip()) < 4:
        raise HTTPException(status_code=400, detail="Valid Driving License and Vehicle Plate required")
    all_checked = body.nic_verified and body.license_verified and body.vehicle_verified and body.background_verified
    if body.status == "verified" and not all_checked:
        raise HTTPException(status_code=400, detail="Complete all 4 verification checks before approving driver")

    user.nic_number = body.nic_number.strip().upper()
    user.license_number = body.license_number.strip().upper()
    user.license_expiry = body.license_expiry.strip()
    user.vehicle_type = body.vehicle_type.strip() or "Motorbike"
    user.vehicle_plate = body.vehicle_plate.strip().upper()
    user.emergency_contact = body.emergency_contact.strip()
    user.counter = f"{user.vehicle_type} • {user.vehicle_plate}"
    user.nic_verified = body.nic_verified
    user.license_verified = body.license_verified
    user.vehicle_verified = body.vehicle_verified
    user.background_verified = body.background_verified
    user.driver_verification_status = body.status
    if body.status == "verified":
        user.verified_at = datetime.now().strftime("%Y-%m-%d %H:%M")
        user.verified_by = admin.name
        user.active = True
    elif body.status == "rejected":
        user.active = False

    record_audit(db, admin, "Driver KYC Updated", f"@{user.username}", f"Status={body.status}, Plate={user.vehicle_plate}")
    db.commit()
    return UserOut(**serialize_user(user))


@router.post("/{user_id}/issue-temp-password", response_model=UserOut)
def issue_temp_password(
    user_id: str,
    body: IssueTempPasswordRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="Staff account not found")
    validate_strong_password(body.temp_password)
    user.password_hash = hash_secret(body.temp_password.strip())
    user.must_change_password = True
    user.password_reset_requested = False
    record_audit(db, admin, "Issued Temporary Password", f"@{user.username}", "Forced password change enabled")
    db.commit()
    return UserOut(**serialize_user(user))


@router.delete("/{user_id}")
def delete_user(
    user_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["admin"])),
):
    if admin.id == user_id:
        raise HTTPException(status_code=400, detail="Cannot delete currently signed-in admin")
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="Staff account not found")
    if user.role == "admin":
        active_admins = db.query(User).filter(User.role == "admin", User.active == True).count()  # noqa: E712
        if active_admins <= 1:
            raise HTTPException(status_code=400, detail="Cannot delete the last active admin")
    username = user.username
    db.delete(user)
    record_audit(db, admin, "Deleted Staff Account", f"@{username}", f"Removed user {user_id}")
    db.commit()
    return {"ok": True, "deleted_id": user_id}
