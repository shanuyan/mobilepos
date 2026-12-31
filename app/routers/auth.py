from __future__ import annotations

from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import CustomerAccount, User
from ..schemas import (
    CompletePasswordChangeRequest,
    CustomerLoginRequest,
    CustomerOut,
    CustomerRegisterRequest,
    ForgotPasswordRequest,
    LoginRequest,
    PinLoginRequest,
    RefreshTokenRequest,
    TokenResponse,
    UserOut,
)
from ..security import (
    check_login_rate_limit,
    clear_failed_logins,
    create_access_token,
    create_customer_access_token,
    create_refresh_token,
    decode_token,
    get_current_user,
    hash_secret,
    record_audit,
    record_failed_login,
    validate_strong_password,
    verify_secret,
)
from ..seed import serialize_user

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication & JWT"])


def _now_label() -> str:
    return datetime.now().strftime("Today %H:%M")


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    clean = body.username.strip().lower()
    check_login_rate_limit(f"staff:{clean}")
    user = db.query(User).filter((User.username == clean) | (User.email == clean)).first()
    if user is None or not verify_secret(body.password.strip(), user.password_hash):
        record_failed_login(f"staff:{clean}")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid username or password")
    if not user.active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Staff account is disabled by Admin")

    clear_failed_logins(f"staff:{clean}")
    user.last_login = _now_label()
    record_audit(db, user, "User Login", user.username, f"JWT login from {user.role}")
    db.commit()
    return TokenResponse(
        access_token=create_access_token(user),
        refresh_token=create_refresh_token(user),
        must_change_password=user.must_change_password,
        user=UserOut(**serialize_user(user)),
    )


@router.post("/pin-login", response_model=TokenResponse)
def pin_login(body: PinLoginRequest, db: Session = Depends(get_db)):
    users = db.query(User).filter(User.active == True).all()  # noqa: E712
    matched = next((u for u in users if verify_secret(body.pin.strip(), u.pin_hash)), None)
    if matched is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid 4-digit Shift PIN")
    matched.last_login = _now_label()
    record_audit(db, matched, "Shift PIN Login", matched.username, "Authenticated via 4-digit shift PIN")
    db.commit()
    return TokenResponse(
        access_token=create_access_token(matched),
        refresh_token=create_refresh_token(matched),
        must_change_password=matched.must_change_password,
        user=UserOut(**serialize_user(matched)),
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(body: RefreshTokenRequest, db: Session = Depends(get_db)):
    payload = decode_token(body.refresh_token)
    if payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token required")
    user = db.get(User, payload.get("sub"))
    if user is None or not user.active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User inactive or not found")
    return TokenResponse(
        access_token=create_access_token(user),
        refresh_token=create_refresh_token(user),
        must_change_password=user.must_change_password,
        user=UserOut(**serialize_user(user)),
    )


@router.get("/me", response_model=UserOut)
def get_me(user: User = Depends(get_current_user)):
    return UserOut(**serialize_user(user))


@router.post("/forgot-password")
def request_password_reset(body: ForgotPasswordRequest, db: Session = Depends(get_db)):
    clean = body.username.strip().lower()
    user = db.query(User).filter(User.username == clean).first()
    if user is None:
        raise HTTPException(status_code=404, detail="Staff username not found")
    if user.role == "admin":
        raise HTTPException(status_code=400, detail="System Admin accounts must reset credentials directly")
    user.password_reset_requested = True
    user.reset_requested_at = _now_label()
    record_audit(db, user, "Password Reset Requested", user.username, "Queued for Admin temp password approval")
    db.commit()
    return {"ok": True, "message": "Password reset request sent to System Admin."}


@router.post("/change-password", response_model=UserOut)
def complete_password_change(
    body: CompletePasswordChangeRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    validate_strong_password(body.new_password)
    user.password_hash = hash_secret(body.new_password.strip())
    user.must_change_password = False
    user.password_reset_requested = False
    record_audit(db, user, "Password Updated", user.username, "Staff set a new strong password")
    db.commit()
    return UserOut(**serialize_user(user))


@router.post("/customer/register", response_model=CustomerOut, status_code=201)
def register_customer(body: CustomerRegisterRequest, db: Session = Depends(get_db)):
    validate_strong_password(body.password)
    clean_email = body.email.strip().lower()
    clean_phone = body.phone.strip()
    if db.query(CustomerAccount).filter(CustomerAccount.email == clean_email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    if db.query(CustomerAccount).filter(CustomerAccount.phone == clean_phone).first():
        raise HTTPException(status_code=409, detail="An account with this phone number already exists")
    cust_id = f"CUST-{1001 + db.query(CustomerAccount).count()}"
    cust = CustomerAccount(
        id=cust_id,
        name=body.name.strip(),
        phone=clean_phone,
        email=clean_email,
        password_hash=hash_secret(body.password.strip()),
        default_address=body.default_address.strip(),
        loyalty_points=50,  # Welcome bonus points
    )
    db.add(cust)
    record_audit(
        db,
        None,
        "Customer Registered",
        cust_id,
        f"{cust.name} ({cust.phone})",
        fallback_username=clean_email,
        fallback_role="customer",
    )
    db.commit()
    db.refresh(cust)
    return CustomerOut(
        id=cust.id,
        name=cust.name,
        phone=cust.phone,
        email=cust.email,
        default_address=cust.default_address,
        loyalty_points=cust.loyalty_points,
        access_token=create_customer_access_token(cust),
    )


@router.post("/customer/login", response_model=CustomerOut)
def login_customer(body: CustomerLoginRequest, db: Session = Depends(get_db)):
    clean = body.identifier.strip()
    lower = clean.lower()
    check_login_rate_limit(f"cust:{lower}")
    cust = (
        db.query(CustomerAccount)
        .filter((CustomerAccount.email == lower) | (CustomerAccount.phone == clean))
        .first()
    )
    if cust is None or not verify_secret(body.password.strip(), cust.password_hash):
        record_failed_login(f"cust:{lower}")
        raise HTTPException(status_code=401, detail="Invalid mobile/email or password")
    clear_failed_logins(f"cust:{lower}")
    return CustomerOut(
        id=cust.id,
        name=cust.name,
        phone=cust.phone,
        email=cust.email,
        default_address=cust.default_address,
        loyalty_points=cust.loyalty_points,
        access_token=create_customer_access_token(cust),
    )
