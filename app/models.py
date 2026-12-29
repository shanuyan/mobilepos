from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    username: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(160), nullable=False)
    phone: Mapped[str] = mapped_column(String(32), default="", nullable=False)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    pin_hash: Mapped[str] = mapped_column(Text, nullable=False)
    pin_display: Mapped[str] = mapped_column(String(8), default="1234", nullable=False)
    role: Mapped[str] = mapped_column(String(24), index=True, nullable=False)  # cashier|admin|distributor|delivery
    counter: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_login: Mapped[str] = mapped_column(String(64), default="Never", nullable=False)
    password_reset_requested: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    reset_requested_at: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    must_change_password: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Delivery Driver KYC & Verification
    nic_number: Mapped[str] = mapped_column(String(24), default="", nullable=False)
    license_number: Mapped[str] = mapped_column(String(32), default="", nullable=False)
    license_expiry: Mapped[str] = mapped_column(String(24), default="", nullable=False)
    vehicle_type: Mapped[str] = mapped_column(String(40), default="", nullable=False)
    vehicle_plate: Mapped[str] = mapped_column(String(32), default="", nullable=False)
    emergency_contact: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    nic_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    license_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    vehicle_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    background_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    driver_verification_status: Mapped[str] = mapped_column(String(24), default="pending", nullable=False)
    verified_at: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    verified_by: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class Product(Base):
    __tablename__ = "products"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    barcode: Mapped[Optional[str]] = mapped_column(String(64), unique=True, index=True, nullable=True)
    plu: Mapped[str] = mapped_column(String(48), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    category: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    is_loose: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    unit_label: Mapped[str] = mapped_column(String(32), default="per pack", nullable=False)
    price_per_unit: Mapped[int] = mapped_column(Integer, nullable=False)
    stock_qty: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    reorder_level: Mapped[int] = mapped_column(Integer, default=12, nullable=False)
    grade: Mapped[str] = mapped_column(String(4), default="A", nullable=False)
    origin: Mapped[str] = mapped_column(String(120), default="Sri Lanka", nullable=False)
    price_updated_at: Mapped[str] = mapped_column(String(64), default="Today 07:30", nullable=False)
    grade_updated_at: Mapped[str] = mapped_column(String(64), default="Today 07:30", nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    barcodes: Mapped[list["ProductBarcode"]] = relationship(
        back_populates="product",
        cascade="all, delete-orphan",
    )


class ProductBarcode(Base):
    """Dedicated Barcode Registry table mapping EAN-13 / UPC / PLU / QR barcodes to Things in products."""

    __tablename__ = "product_barcodes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    barcode_value: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    barcode_type: Mapped[str] = mapped_column(String(20), default="EAN13", nullable=False)  # EAN13|UPC|PLU|QR|CODE128
    product_id: Mapped[str] = mapped_column(String(32), ForeignKey("products.id", ondelete="CASCADE"), index=True, nullable=False)
    pack_label: Mapped[str] = mapped_column(String(64), default="Standard Unit", nullable=False)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_by: Mapped[str] = mapped_column(String(120), default="System Seed", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    product: Mapped["Product"] = relationship(back_populates="barcodes")


class FreshnessGradeEvent(Base):
    """Persisted Manager AI Freshness inspection audit trail."""

    __tablename__ = "freshness_grade_events"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    product_id: Mapped[str] = mapped_column(String(32), ForeignKey("products.id", ondelete="CASCADE"), index=True, nullable=False)
    product_name: Mapped[str] = mapped_column(String(160), nullable=False)
    inspector_name: Mapped[str] = mapped_column(String(120), nullable=False)
    weight_grams: Mapped[int] = mapped_column(Integer, default=1000, nullable=False)
    confidence: Mapped[float] = mapped_column(Float, default=0.95, nullable=False)
    stale_prob: Mapped[float] = mapped_column(Float, default=0.10, nullable=False)
    model_grade: Mapped[str] = mapped_column(String(16), nullable=False)
    final_grade: Mapped[str] = mapped_column(String(16), nullable=False)
    markdown_pct: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    action: Mapped[str] = mapped_column(String(200), nullable=False)
    timestamp_label: Mapped[str] = mapped_column(String(32), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class StockMovement(Base):
    __tablename__ = "stock_movements"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    product_id: Mapped[str] = mapped_column(String(32), ForeignKey("products.id", ondelete="CASCADE"), index=True)
    delta: Mapped[int] = mapped_column(Integer, nullable=False)
    new_stock_qty: Mapped[int] = mapped_column(Integer, nullable=False)
    reason: Mapped[str] = mapped_column(String(120), nullable=False)
    actor: Mapped[str] = mapped_column(String(120), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class Sale(Base):
    __tablename__ = "sales"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    cashier_name: Mapped[str] = mapped_column(String(120), nullable=False)
    payment_method: Mapped[str] = mapped_column(String(64), nullable=False)
    total_amount: Mapped[int] = mapped_column(Integer, nullable=False)
    discount_saved: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    cash_received: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    change_due: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(String(24), default="completed", nullable=False)  # completed | voided
    void_reason: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    timestamp_label: Mapped[str] = mapped_column(String(32), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    items: Mapped[list["SaleItem"]] = relationship(back_populates="sale", cascade="all, delete-orphan")


class SaleItem(Base):
    __tablename__ = "sale_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    sale_id: Mapped[str] = mapped_column(String(32), ForeignKey("sales.id", ondelete="CASCADE"), index=True)
    product_id: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    meta: Mapped[str] = mapped_column(String(160), nullable=False)
    final_price: Mapped[int] = mapped_column(Integer, nullable=False)

    sale: Mapped["Sale"] = relationship(back_populates="items")


class OnlineOrder(Base):
    __tablename__ = "online_orders"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    customer_name: Mapped[str] = mapped_column(String(120), nullable=False)
    phone: Mapped[str] = mapped_column(String(32), nullable=False)
    address: Mapped[str] = mapped_column(Text, nullable=False)
    placed_at: Mapped[str] = mapped_column(String(64), nullable=False)
    payment_method: Mapped[str] = mapped_column(String(64), nullable=False)
    payment_verified: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="placed", nullable=False)
    items_json: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    total: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class Delivery(Base):
    __tablename__ = "deliveries"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    bill_id: Mapped[str] = mapped_column(String(32), index=True, nullable=False)
    assigned_rider_id: Mapped[str] = mapped_column(String(32), index=True, nullable=False)
    assigned_rider_name: Mapped[str] = mapped_column(String(120), nullable=False)
    assigned_rider_vehicle: Mapped[str] = mapped_column(String(120), nullable=False)
    assigned_by_cashier: Mapped[str] = mapped_column(String(120), nullable=False)
    customer_name: Mapped[str] = mapped_column(String(120), nullable=False)
    customer_phone: Mapped[str] = mapped_column(String(32), nullable=False)
    delivery_address: Mapped[Text] = mapped_column(Text, nullable=False)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    store_name: Mapped[str] = mapped_column(String(160), default="Food City — Colombo 07 Branch", nullable=False)
    store_lat: Mapped[float] = mapped_column(Float, default=6.9068, nullable=False)
    store_lng: Mapped[float] = mapped_column(Float, default=79.8588, nullable=False)
    rider_lat: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    rider_lng: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    route_progress: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    payment_method: Mapped[str] = mapped_column(String(64), nullable=False)
    is_paid: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    total_amount: Mapped[int] = mapped_column(Integer, nullable=False)
    items_json: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    assigned_at: Mapped[str] = mapped_column(String(32), nullable=False)
    picked_up_at: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    on_the_way_at: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    delivered_at: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    status: Mapped[str] = mapped_column(String(24), default="assigned", index=True, nullable=False)
    note: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class MarkdownRule(Base):
    __tablename__ = "markdown_rules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    grade_b_discount_pct: Mapped[int] = mapped_column(Integer, default=20, nullable=False)
    block_grade_c: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    ab_threshold: Mapped[float] = mapped_column(Float, default=0.35, nullable=False)
    bc_threshold: Mapped[float] = mapped_column(Float, default=0.72, nullable=False)
    min_confidence: Mapped[float] = mapped_column(Float, default=0.65, nullable=False)
    policy_version: Mapped[int] = mapped_column(Integer, default=4, nullable=False)
    last_updated: Mapped[str] = mapped_column(String(64), default="Today 08:00", nullable=False)


class DemandForecast(Base):
    __tablename__ = "demand_forecasts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    family_name: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    unit: Mapped[str] = mapped_column(String(24), nullable=False)
    current_stock: Mapped[int] = mapped_column(Integer, nullable=False)
    daily_avg_forecast: Mapped[int] = mapped_column(Integer, nullable=False)
    seven_day_total: Mapped[int] = mapped_column(Integer, nullable=False)
    weather_factor: Mapped[str] = mapped_column(String(120), nullable=False)
    festival_factor: Mapped[str] = mapped_column(String(120), nullable=False)
    lead_time_days: Mapped[int] = mapped_column(Integer, default=2, nullable=False)
    safety_stock: Mapped[int] = mapped_column(Integer, default=18, nullable=False)
    po_approved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    po_sent_at: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    model_used: Mapped[str] = mapped_column(String(64), default="LightGBM + XGBoost Ensemble", nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)


class SupplierRestockAlert(Base):
    __tablename__ = "supplier_restock_alerts"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    product_name: Mapped[str] = mapped_column(String(160), nullable=False)
    current_stock: Mapped[int] = mapped_column(Integer, nullable=False)
    requested_qty: Mapped[int] = mapped_column(Integer, nullable=False)
    sent_at: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(24), default="pending", nullable=False)  # pending|confirmed|dispatched
    distributor_response: Mapped[Optional[str]] = mapped_column(Text, nullable=True)


class CustomerAccount(Base):
    """Registered Online Storefront Customers stored in Cloud DB with Argon2id password hashes."""

    __tablename__ = "customers"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    phone: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(160), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    default_address: Mapped[str] = mapped_column(Text, default="", nullable=False)
    loyalty_points: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    actor_username: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    actor_role: Mapped[str] = mapped_column(String(24), nullable=False)
    action: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    target: Mapped[str] = mapped_column(String(120), nullable=False)
    details: Mapped[str] = mapped_column(Text, default="", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
