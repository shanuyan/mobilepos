from __future__ import annotations

from datetime import datetime, timedelta, timezone
import re
import time
from typing import Iterable, Optional

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from .config import get_settings
from .database import get_db
from .models import AuditLog, CustomerAccount, User

# OWASP-recommended Argon2id hashing parameters (64 MiB memory, 3 iterations, 4 lanes)
_ph = PasswordHasher(time_cost=3, memory_cost=65536, parallelism=4)
_bearer = HTTPBearer(auto_error=False)

# In-memory brute-force lockout guard (5 consecutive failed attempts -> 60s lockout)
_FAILED_LOGINS: dict[str, list[float]] = {}
_MAX_LOGIN_ATTEMPTS = 5
_LOCKOUT_SECONDS = 60


def validate_strong_password(plain: str) -> None:
    """Enforces enterprise password policy: >=8 chars, uppercase, lowercase, digit, special char."""
    pw = plain.strip()
    if (
        len(pw) < 8
        or not re.search(r"[A-Z]", pw)
        or not re.search(r"[a-z]", pw)
        or not re.search(r"\d", pw)
        or not re.search(r"[^A-Za-z0-9]", pw)
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                "Weak password: must be at least 8 characters and include "
                "uppercase (A-Z), lowercase (a-z), number (0-9), and special character (!@#$%^&*)."
            ),
        )


def check_login_rate_limit(key: str) -> None:
    now = time.monotonic()
    attempts = [ts for ts in _FAILED_LOGINS.get(key, []) if (now - ts) < _LOCKOUT_SECONDS]
    _FAILED_LOGINS[key] = attempts
    if len(attempts) >= _MAX_LOGIN_ATTEMPTS:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Account temporarily locked after {_MAX_LOGIN_ATTEMPTS} failed attempts. Try again in {_LOCKOUT_SECONDS}s.",
        )


def record_failed_login(key: str) -> None:
    now = time.monotonic()
    attempts = [ts for ts in _FAILED_LOGINS.get(key, []) if (now - ts) < _LOCKOUT_SECONDS]
    attempts.append(now)
    _FAILED_LOGINS[key] = attempts


def clear_failed_logins(key: str) -> None:
    _FAILED_LOGINS.pop(key, None)


def hash_secret(plain: str) -> str:
    return _ph.hash(plain)


def verify_secret(plain: str, hashed: str) -> bool:
    try:
        return _ph.verify(hashed, plain)
    except VerifyMismatchError:
        return False
    except Exception:
        return False


def create_access_token(user: User) -> str:
    settings = get_settings()
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user.id,
        "username": user.username,
        "role": user.role,
        "name": user.name,
        "type": "access",
        "iat": now,
        "exp": now + timedelta(minutes=settings.access_token_expire_minutes),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def create_refresh_token(user: User) -> str:
    settings = get_settings()
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user.id,
        "username": user.username,
        "type": "refresh",
        "iat": now,
        "exp": now + timedelta(days=settings.refresh_token_expire_days),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_token(token: str) -> dict:
    settings = get_settings()
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication token")


def get_current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(_bearer),
    db: Session = Depends(get_db),
) -> User:
    if creds is None or not creds.credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authorization Bearer token required")
    payload = decode_token(creds.credentials)
    if payload.get("type") != "access":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type")
    user = db.get(User, payload.get("sub"))
    if user is None or not user.active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User inactive or not found")
    return user


def create_customer_access_token(customer: CustomerAccount) -> str:
    settings = get_settings()
    now = datetime.now(timezone.utc)
    payload = {
        "sub": customer.id,
        "email": customer.email,
        "phone": customer.phone,
        "role": "customer",
        "name": customer.name,
        "type": "customer_access",
        "iat": now,
        "exp": now + timedelta(days=7),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def get_current_customer(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(_bearer),
    db: Session = Depends(get_db),
) -> CustomerAccount:
    if creds is None or not creds.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Please sign in to your Food City customer account first.",
        )
    payload = decode_token(creds.credentials)
    if payload.get("type") != "customer_access":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Customer authentication token required")
    cust = db.get(CustomerAccount, payload.get("sub"))
    if cust is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Customer account not found")
    return cust


def get_authenticated_order_actor(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(_bearer),
    db: Session = Depends(get_db),
) -> tuple[Optional[CustomerAccount], Optional[User]]:
    """Allows either a signed-in CustomerAccount or an authenticated Staff (admin/cashier) to place an online order."""
    if creds is None or not creds.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Please sign in to your Food City customer account before placing an order.",
        )
    payload = decode_token(creds.credentials)
    tok_type = payload.get("type")
    if tok_type == "customer_access":
        cust = db.get(CustomerAccount, payload.get("sub"))
        if cust is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Customer session expired. Please sign in again.")
        return (cust, None)
    if tok_type == "access":
        user = db.get(User, payload.get("sub"))
        if user is None or not user.active or user.role not in {"admin", "cashier"}:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Authorized customer or store staff login required")
        return (None, user)
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authentication token")


def require_roles(allowed: Iterable[str]):
    allowed_set = set(allowed)

    def _checker(user: User = Depends(get_current_user)) -> User:
        if user.role not in allowed_set:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{user.role}' is not authorized for this operation",
            )
        return user

    return _checker


def record_audit(
    db: Session,
    actor: Optional[User],
    action: str,
    target: str,
    details: str = "",
    fallback_username: str = "system",
    fallback_role: str = "system",
) -> None:
    db.add(
        AuditLog(
            actor_username=actor.username if actor else fallback_username,
            actor_role=actor.role if actor else fallback_role,
            action=action,
            target=target,
            details=details,
        )
    )
