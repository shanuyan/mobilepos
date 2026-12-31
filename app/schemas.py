from __future__ import annotations

import re
from datetime import datetime
from typing import Any, List, Optional
from pydantic import BaseModel, ConfigDict, Field

NIC_PATTERN = re.compile(r"^(\d{12}|\d{9}[VX])$")


def is_valid_sl_nic(nic: str) -> bool:
    return bool(NIC_PATTERN.match(nic.strip().upper()))


# ---------- Auth ----------
class LoginRequest(BaseModel):
    username: str
    password: str


class PinLoginRequest(BaseModel):
    pin: str = Field(..., min_length=4, max_length=4)


class ForgotPasswordRequest(BaseModel):
    username: str


class CompletePasswordChangeRequest(BaseModel):
    new_password: str = Field(..., min_length=4)


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    username: str
    name: str
    email: str
    phone: str
    pin: str
    role: str
    counter: str
    active: bool
    last_login: str
    password_reset_requested: bool
    reset_requested_at: Optional[str] = None
    must_change_password: bool
    nic_number: str = ""
    license_number: str = ""
    license_expiry: str = ""
    vehicle_type: str = ""
    vehicle_plate: str = ""
    emergency_contact: str = ""
    nic_verified: bool = False
    license_verified: bool = False
    vehicle_verified: bool = False
    background_verified: bool = False
    driver_verification_status: str = "pending"
    verified_at: Optional[str] = None
    verified_by: Optional[str] = None
    is_driver_verified: bool = True


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    must_change_password: bool = False
    user: UserOut


# ---------- Users & Driver KYC ----------
class UserCreate(BaseModel):
    name: str = Field(..., min_length=1)
    username: str = Field(..., min_length=2)
    email: str = ""
    phone: str = ""
    password: str = Field(..., min_length=4)
    pin: str = ""
    role: str = Field(..., pattern="^(cashier|admin|distributor|delivery)$")
    counter: str = ""
    nic_number: str = ""
    license_number: str = ""
    license_expiry: str = ""
    vehicle_type: str = ""
    vehicle_plate: str = ""
    emergency_contact: str = ""
    nic_verified: bool = False
    license_verified: bool = False
    vehicle_verified: bool = False
    background_verified: bool = False


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    pin: Optional[str] = None
    role: Optional[str] = None
    counter: Optional[str] = None
    active: Optional[bool] = None
    nic_number: Optional[str] = None
    license_number: Optional[str] = None
    license_expiry: Optional[str] = None
    vehicle_type: Optional[str] = None
    vehicle_plate: Optional[str] = None
    emergency_contact: Optional[str] = None


class DriverVerificationUpdate(BaseModel):
    nic_number: str
    license_number: str
    license_expiry: str = ""
    vehicle_type: str = "Motorbike"
    vehicle_plate: str
    emergency_contact: str = ""
    nic_verified: bool
    license_verified: bool
    vehicle_verified: bool
    background_verified: bool
    status: str = Field(..., pattern="^(verified|pending|rejected)$")


class IssueTempPasswordRequest(BaseModel):
    temp_password: str = Field(..., min_length=4)


# ---------- Products & Stock ----------
class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    barcode: Optional[str] = None
    plu: str
    name: str
    category: str
    is_loose: bool
    unit_label: str
    price_per_unit: int
    stock_qty: int
    reorder_level: int
    grade: str
    origin: str
    price_updated_at: str = "Today 07:30"
    grade_updated_at: str = "Today 07:30"


class ProductCreate(BaseModel):
    plu: str = Field(..., min_length=2)
    barcode: Optional[str] = None
    name: str = Field(..., min_length=1)
    category: str = "Groceries"
    is_loose: bool = False
    unit_label: str = "per pack"
    price_per_unit: int = Field(..., gt=0)
    stock_qty: int = Field(default=20, ge=0)
    reorder_level: int = Field(default=10, ge=0)
    grade: str = "A"
    origin: str = "Sri Lanka"


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    barcode: Optional[str] = None
    category: Optional[str] = None
    price_per_unit: Optional[int] = Field(default=None, gt=0)
    stock_qty: Optional[int] = Field(default=None, ge=0)
    reorder_level: Optional[int] = Field(default=None, ge=0)
    grade: Optional[str] = None
    origin: Optional[str] = None


class StockAdjustRequest(BaseModel):
    delta: int
    reason: str = "Manual stock adjustment"


# ---------- Dedicated Barcode Registry ----------
class BarcodeCreate(BaseModel):
    product_id: str = Field(..., min_length=2)
    barcode_value: str = Field(..., min_length=2, max_length=64)
    barcode_type: str = Field(default="EAN13", pattern="^(EAN13|UPC|PLU|QR|CODE128)$")
    pack_label: str = "Standard Unit"
    is_primary: bool = False


class BarcodeOut(BaseModel):
    id: int
    barcode_value: str
    barcode_type: str
    product_id: str
    product_name: str
    product_category: str
    is_loose: bool
    unit_label: str
    price_per_unit: int
    active_selling_price: int
    grade: str
    blocked_for_sale: bool
    pack_label: str
    is_primary: bool
    created_by: str


class BarcodeLookupOut(BaseModel):
    found: bool
    barcode_value: str
    barcode_type: str
    pack_label: str
    product: ProductOut
    active_selling_price: int
    discount_pct: int
    blocked_for_sale: bool
    block_reason: Optional[str] = None
    all_barcodes: List[str] = Field(default_factory=list)


# ---------- Sales ----------
class SaleLineIn(BaseModel):
    product_id: Optional[str] = None
    name: str
    meta: str
    qty_deduct: int = 1
    final_price: int


class SaleCreate(BaseModel):
    payment_method: str
    total_amount: int = Field(..., ge=0)
    discount_saved: int = Field(default=0, ge=0)
    cash_received: Optional[int] = None
    change_due: Optional[int] = None
    items: List[SaleLineIn] = Field(..., min_length=1)


class SaleVoidRequest(BaseModel):
    reason: str = "Cashier/Admin voided transaction"


class SaleLineOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    name: str
    meta: str
    final_price: int


class SaleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    cashier_name: str
    payment_method: str
    total_amount: int
    discount_saved: int
    cash_received: Optional[int]
    change_due: Optional[int]
    status: str
    void_reason: Optional[str]
    timestamp_label: str
    items: List[SaleLineOut]


# ---------- Online Orders ----------
class OnlineOrderCreate(BaseModel):
    customer_name: str
    phone: str
    address: str
    payment_method: str = "LankaQR"
    items: List[dict[str, Any]]
    total: int = Field(..., ge=0)


class CustomerRegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=7, max_length=32)
    email: str = Field(..., min_length=4, max_length=160)
    password: str = Field(..., min_length=4, max_length=128)
    default_address: str = ""


class CustomerLoginRequest(BaseModel):
    identifier: str = Field(..., min_length=3)  # phone or email
    password: str = Field(..., min_length=4)


class CustomerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    name: str
    phone: str
    email: str
    default_address: str
    loyalty_points: int
    access_token: Optional[str] = None


class OnlineOrderStatusUpdate(BaseModel):
    status: str = Field(
        ...,
        pattern="^(placed|verified|ready_for_dispatch|out_for_delivery|delivered|rejected)$",
    )


class OnlineOrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    customer_name: str
    phone: str
    address: str
    placed_at: str
    payment_method: str
    payment_verified: bool
    status: str
    items_json: List[dict[str, Any]]
    total: int


# ---------- Deliveries & Live GPS ----------
class DeliveryCreate(BaseModel):
    bill_id: str
    assigned_rider_id: str
    customer_name: str
    customer_phone: str
    delivery_address: str
    latitude: float
    longitude: float
    payment_method: str = "Cash on Delivery"
    is_paid: bool = False
    total_amount: int = Field(..., ge=0)
    items: List[dict[str, Any]] = Field(default_factory=list)
    note: Optional[str] = None


class DeliveryStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(assigned|picked_up|on_the_way|delivered)$")


class DeliveryLocationUpdate(BaseModel):
    rider_lat: float
    rider_lng: float
    route_progress: Optional[float] = Field(default=None, ge=0.0, le=1.0)


class DeliveryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    bill_id: str
    assigned_rider_id: str
    assigned_rider_name: str
    assigned_rider_vehicle: str
    assigned_by_cashier: str
    customer_name: str
    customer_phone: str
    delivery_address: str
    latitude: float
    longitude: float
    store_name: str
    store_lat: float
    store_lng: float
    rider_lat: Optional[float]
    rider_lng: Optional[float]
    route_progress: float
    payment_method: str
    is_paid: bool
    total_amount: int
    items_json: List[dict[str, Any]]
    assigned_at: str
    picked_up_at: Optional[str]
    on_the_way_at: Optional[str]
    delivered_at: Optional[str]
    status: str
    note: Optional[str]


# ---------- Rules, Forecasts, Restock, Audit ----------
class MarkdownRuleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    grade_b_discount_pct: int
    block_grade_c: bool
    ab_threshold: float
    bc_threshold: float
    min_confidence: float
    policy_version: int
    last_updated: str


class MarkdownRuleUpdate(BaseModel):
    grade_b_discount_pct: Optional[int] = Field(default=None, ge=5, le=70)
    block_grade_c: Optional[bool] = None
    ab_threshold: Optional[float] = Field(default=None, ge=0.1, le=0.8)
    bc_threshold: Optional[float] = Field(default=None, ge=0.4, le=0.95)
    min_confidence: Optional[float] = Field(default=None, ge=0.4, le=0.95)


class ForecastOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    family_name: str
    unit: str
    current_stock: int
    daily_avg_forecast: int
    seven_day_total: int
    weather_factor: str
    festival_factor: str
    lead_time_days: int
    safety_stock: int
    po_approved: bool
    po_sent_at: Optional[str]
    model_used: str


class RestockRespondRequest(BaseModel):
    status: str = Field(..., pattern="^(pending|confirmed|dispatched)$")
    distributor_response: str = ""


class RestockCreateRequest(BaseModel):
    product_name: str = Field(..., min_length=1)
    current_stock: int = Field(default=0, ge=0)
    requested_qty: int = Field(..., gt=0)


class RestockAlertOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    product_name: str
    current_stock: int
    requested_qty: int
    sent_at: str
    status: str
    distributor_response: Optional[str]


class AuditLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    actor_username: str
    actor_role: str
    action: str
    target: str
    details: str
    created_at: datetime


class FreshnessGradeRequest(BaseModel):
    product_name: str
    base_price: int = Field(..., gt=0)
    visual_blemish_score: float = Field(default=0.18, ge=0.0, le=1.0)


class FreshnessGradeResponse(BaseModel):
    product_name: str
    grade: str
    confidence: float
    discount_pct: int
    final_price: int
    blocked_for_sale: bool
    model_name: str
    policy_version: int


class PublishFreshnessGradeRequest(BaseModel):
    product_id: str = Field(..., min_length=2)
    grade: str = Field(..., pattern="^[ABC]$")
    confidence: float = Field(default=0.94, ge=0.0, le=1.0)
    stale_prob: float = Field(default=0.15, ge=0.0, le=1.0)
    weight_grams: int = Field(default=1000, ge=50, le=50000)


class FreshnessGradeEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    product_id: str
    product_name: str
    inspector_name: str
    weight_grams: int
    confidence: float
    stale_prob: float
    model_grade: str
    final_grade: str
    markdown_pct: int
    action: str
    timestamp_label: str


class DatabaseOverviewOut(BaseModel):
    database_driver: str
    status: str
    tables: dict[str, int]
