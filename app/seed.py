from __future__ import annotations

from sqlalchemy.orm import Session

from .models import (
    AuditLog,
    Delivery,
    DemandForecast,
    FreshnessGradeEvent,
    MarkdownRule,
    OnlineOrder,
    Product,
    ProductBarcode,
    Sale,
    SaleItem,
    SupplierRestockAlert,
    User,
)
from .security import hash_secret, verify_secret

# Strong unique default passwords meeting OWASP complexity policy (8+ chars, upper, lower, digit, symbol)
STRONG_DEFAULT_PASSWORDS: dict[str, str] = {
    "admin": "Admin@2026!",
    "cashier": "Cashier@2026!",
    "distributor": "Supply@2026!",
    "delivery": "Rider@2026!",
    "delivery2": "Rider2@2026!",
}


def upgrade_weak_default_passwords(db: Session) -> bool:
    """Upgrades legacy weak '1234' seeded hashes in live Cloud DB to strong Argon2id passwords."""
    upgraded_users: list[str] = []
    for uname, strong_pw in STRONG_DEFAULT_PASSWORDS.items():
        user = db.query(User).filter(User.username == uname).first()
        if user is not None and verify_secret("1234", user.password_hash):
            user.password_hash = hash_secret(strong_pw)
            upgraded_users.append(uname)
    if upgraded_users:
        db.add(
            AuditLog(
                actor_username="system",
                actor_role="system",
                action="Password Policy Hardened",
                target=", ".join(upgraded_users),
                details="Migrated legacy weak passwords to OWASP Argon2id strong credentials",
            )
        )
        db.commit()
        return True
    return False


def serialize_user(u: User) -> dict:
    checks = int(u.nic_verified) + int(u.license_verified) + int(u.vehicle_verified) + int(u.background_verified)
    is_verified = (u.role != "delivery") or (u.driver_verification_status == "verified" and checks == 4)
    return {
        "id": u.id,
        "username": u.username,
        "name": u.name,
        "email": u.email,
        "phone": u.phone,
        "pin": u.pin_display,
        "role": u.role,
        "counter": u.counter,
        "active": u.active,
        "last_login": u.last_login,
        "password_reset_requested": u.password_reset_requested,
        "reset_requested_at": u.reset_requested_at,
        "must_change_password": u.must_change_password,
        "nic_number": u.nic_number,
        "license_number": u.license_number,
        "license_expiry": u.license_expiry,
        "vehicle_type": u.vehicle_type,
        "vehicle_plate": u.vehicle_plate,
        "emergency_contact": u.emergency_contact,
        "nic_verified": u.nic_verified,
        "license_verified": u.license_verified,
        "vehicle_verified": u.vehicle_verified,
        "background_verified": u.background_verified,
        "driver_verification_status": u.driver_verification_status,
        "verified_at": u.verified_at,
        "verified_by": u.verified_by,
        "is_driver_verified": is_verified,
    }


def seed_database(db: Session) -> None:
    if db.query(User).count() == 0:
        db.add_all(
            [
                User(
                    id="USR-01",
                    username="cashier",
                    name="Nimali Perera",
                    email="nimali.pos@foodcity-demo.lk",
                    phone="077-102-3401",
                    password_hash=hash_secret(STRONG_DEFAULT_PASSWORDS["cashier"]),
                    pin_hash=hash_secret("1234"),
                    pin_display="1234",
                    role="cashier",
                    counter="Counter #2 — Produce & Main",
                    active=True,
                    last_login="Today 08:15",
                    driver_verification_status="verified",
                ),
                User(
                    id="USR-03",
                    username="admin",
                    name="Pageerathan S.",
                    email="admin@foodcity-demo.lk",
                    phone="071-200-9900",
                    password_hash=hash_secret(STRONG_DEFAULT_PASSWORDS["admin"]),
                    pin_hash=hash_secret("0000"),
                    pin_display="0000",
                    role="admin",
                    counter="Platform System Admin",
                    active=True,
                    last_login="Today 07:45",
                    driver_verification_status="verified",
                ),
                User(
                    id="USR-05",
                    username="distributor",
                    name="Arun Distributors",
                    email="distributor@foodcity-demo.lk",
                    phone="077-450-1188",
                    password_hash=hash_secret(STRONG_DEFAULT_PASSWORDS["distributor"]),
                    pin_hash=hash_secret("7777"),
                    pin_display="7777",
                    role="distributor",
                    counter="Central Supply Depot",
                    active=True,
                    last_login="Today 09:10",
                    driver_verification_status="verified",
                ),
                User(
                    id="USR-06",
                    username="delivery",
                    name="Kasun Perera",
                    email="kasun.delivery@foodcity-demo.lk",
                    phone="077-884-2210",
                    password_hash=hash_secret(STRONG_DEFAULT_PASSWORDS["delivery"]),
                    pin_hash=hash_secret("5555"),
                    pin_display="5555",
                    role="delivery",
                    counter="Motorbike • WP-BGA-4821",
                    active=True,
                    last_login="Today 09:20",
                    nic_number="199612402819",
                    license_number="B4829104",
                    license_expiry="2029-08-15",
                    vehicle_type="Motorbike",
                    vehicle_plate="WP-BGA-4821",
                    emergency_contact="077-310-4412 (Spouse)",
                    nic_verified=True,
                    license_verified=True,
                    vehicle_verified=True,
                    background_verified=True,
                    driver_verification_status="verified",
                    verified_at="2026-11-12",
                    verified_by="Pageerathan S.",
                ),
                User(
                    id="USR-07",
                    username="delivery2",
                    name="Rajan Kumar",
                    email="rajan.delivery@foodcity-demo.lk",
                    phone="076-312-9045",
                    password_hash=hash_secret(STRONG_DEFAULT_PASSWORDS["delivery2"]),
                    pin_hash=hash_secret("6666"),
                    pin_display="6666",
                    role="delivery",
                    counter="Delivery Van • WP-CAD-1190",
                    active=True,
                    last_login="Today 08:50",
                    nic_number="922481503V",
                    license_number="B6190442",
                    license_expiry="2028-11-30",
                    vehicle_type="Delivery Van",
                    vehicle_plate="WP-CAD-1190",
                    emergency_contact="071-889-0231 (Brother)",
                    nic_verified=True,
                    license_verified=True,
                    vehicle_verified=True,
                    background_verified=True,
                    driver_verification_status="verified",
                    verified_at="2026-11-18",
                    verified_by="Pageerathan S.",
                ),
            ]
        )

    if db.query(Product).count() == 0:
        seed_products = [
            Product(id="PRD-001", plu="4011", name="Ambul Banana (Local)", category="Fresh Produce", is_loose=True, unit_label="per kg", price_per_unit=380, stock_qty=36, reorder_level=15, grade="A", origin="Embilipitiya Farm"),
            Product(id="PRD-002", plu="4064", name="Nuwara Eliya Red Tomatoes", category="Fresh Produce", is_loose=True, unit_label="per kg", price_per_unit=540, stock_qty=8, reorder_level=15, grade="A", origin="Nuwara Eliya"),
            Product(id="PRD-003", plu="4131", name="Royal Gala Red Apples", category="Fresh Produce", is_loose=True, unit_label="per kg", price_per_unit=1450, stock_qty=22, reorder_level=12, grade="A", origin="Imported Grade A"),
            Product(id="PRD-004", plu="4088", name="Green Bell Capsicum", category="Fresh Produce", is_loose=True, unit_label="per kg", price_per_unit=920, stock_qty=6, reorder_level=10, grade="B", origin="Bandarawela"),
            Product(id="PRD-010", plu="4062", name="Upcountry Carrots", category="Fresh Produce", is_loose=True, unit_label="per kg", price_per_unit=490, stock_qty=19, reorder_level=12, grade="A", origin="Nuwara Eliya"),
            Product(id="PRD-011", plu="4072", name="Nuwara Eliya Potatoes", category="Fresh Produce", is_loose=True, unit_label="per kg", price_per_unit=420, stock_qty=28, reorder_level=15, grade="A", origin="Welimada Farm"),
            Product(id="PRD-012", plu="4065", name="Fresh Green Cucumber", category="Fresh Produce", is_loose=True, unit_label="per kg", price_per_unit=320, stock_qty=15, reorder_level=10, grade="A", origin="Dambulla Market"),
            Product(id="PRD-013", plu="4051", name="Karthakolomban Mango", category="Fresh Produce", is_loose=True, unit_label="per kg", price_per_unit=680, stock_qty=18, reorder_level=10, grade="A", origin="Jaffna Orchard"),
            Product(id="PRD-014", plu="4048", name="Fresh Local Lime", category="Fresh Produce", is_loose=True, unit_label="per kg", price_per_unit=760, stock_qty=11, reorder_level=10, grade="A", origin="Monaragala"),
            Product(id="PRD-015", plu="4082", name="Big Onions (Local)", category="Fresh Produce", is_loose=True, unit_label="per kg", price_per_unit=390, stock_qty=32, reorder_level=12, grade="A", origin="Dambulla Farm"),
            Product(id="PRD-005", barcode="4792024001012", plu="4792024001012", name="Kotmale Fresh Milk 1L", category="Dairy & Eggs", is_loose=False, unit_label="1L carton", price_per_unit=520, stock_qty=44, reorder_level=15, grade="A", origin="Kotmale Dairy"),
            Product(id="PRD-006", barcode="4792024002045", plu="4792024002045", name="Richlife Buffalo Curd 900g", category="Dairy & Eggs", is_loose=False, unit_label="900g pot", price_per_unit=690, stock_qty=9, reorder_level=12, grade="A", origin="Southern Farms"),
            Product(id="PRD-007", barcode="4792024003089", plu="4792024003089", name="MD Roasted Curry Powder 250g", category="Pantry", is_loose=False, unit_label="250g pack", price_per_unit=460, stock_qty=58, reorder_level=15, grade="A", origin="Colombo Spice Mill"),
            Product(id="PRD-008", barcode="4792024004120", plu="4792024004120", name="Araliya Red Kekulu Rice 1kg", category="Pantry", is_loose=False, unit_label="1kg pack", price_per_unit=295, stock_qty=72, reorder_level=20, grade="A", origin="Polonnaruwa"),
            Product(id="PRD-009", barcode="4792024005110", plu="4792024005110", name="Artisan Roast Paan (Sliced)", category="Bakery", is_loose=False, unit_label="1 loaf", price_per_unit=260, stock_qty=14, reorder_level=10, grade="A", origin="In-Store Bakery"),
        ]
        db.add_all(seed_products)
        db.flush()

    if db.query(ProductBarcode).count() == 0:
        all_prods = db.query(Product).all()
        for p in all_prods:
            code_val = p.barcode or p.plu
            btype = "PLU" if p.is_loose else "EAN13"
            if code_val and db.query(ProductBarcode).filter(ProductBarcode.barcode_value == code_val).first() is None:
                db.add(
                    ProductBarcode(
                        barcode_value=code_val,
                        barcode_type=btype,
                        product_id=p.id,
                        pack_label=p.unit_label,
                        is_primary=True,
                        created_by="System Seed",
                    )
                )

    if db.query(FreshnessGradeEvent).count() == 0:
        db.add_all(
            [
                FreshnessGradeEvent(
                    id="GRD-2091",
                    product_id="PRD-004",
                    product_name="Green Bell Capsicum",
                    inspector_name="Pageerathan S.",
                    weight_grams=1000,
                    confidence=0.91,
                    stale_prob=0.48,
                    model_grade="B",
                    final_grade="B",
                    markdown_pct=20,
                    action="Manager Published Grade B (−20% → Rs. 736/kg)",
                    timestamp_label="Today 08:15",
                ),
                FreshnessGradeEvent(
                    id="GRD-2090",
                    product_id="PRD-001",
                    product_name="Ambul Banana (Local)",
                    inspector_name="Pageerathan S.",
                    weight_grams=1000,
                    confidence=0.96,
                    stale_prob=0.09,
                    model_grade="A",
                    final_grade="A",
                    markdown_pct=0,
                    action="Manager Verified Grade A (Rs. 380/kg)",
                    timestamp_label="Today 07:45",
                ),
            ]
        )

    if db.query(MarkdownRule).count() == 0:
        db.add(MarkdownRule(id=1, grade_b_discount_pct=20, block_grade_c=True, ab_threshold=0.35, bc_threshold=0.72, min_confidence=0.65, policy_version=4, last_updated="Today 08:00"))

    if db.query(Sale).count() == 0:
        s1 = Sale(
            id="POS-9040",
            cashier_name="Nimali Perera",
            payment_method="LankaQR",
            total_amount=1355,
            discount_saved=95,
            status="completed",
            timestamp_label="09:55",
        )
        s1.items.append(SaleItem(product_id="PRD-001", name="Ambul Banana (Local)", meta="1.5 kg • Grade B (-20%)", final_price=456))
        s1.items.append(SaleItem(product_id="PRD-004", name="Richlife Buffalo Curd 900g", meta="1 pot • Grade A", final_price=690))
        db.add(s1)

    if db.query(OnlineOrder).count() == 0:
        db.add(
            OnlineOrder(
                id="ORD-8821",
                customer_name="Dilani Fernando",
                phone="077-291-8834",
                address="No. 24, Barnes Place, Colombo 07",
                placed_at="Today 10:08",
                payment_method="LankaQR",
                payment_verified=True,
                status="placed",
                items_json=[
                    {"name": "Ambul Banana (Local)", "qtyLabel": "2 kg", "price": 760},
                    {"name": "Richlife Buffalo Curd 900g", "qtyLabel": "1 pot", "price": 690},
                ],
                total=1450,
            )
        )

    if db.query(Delivery).count() == 0:
        db.add_all(
            [
                Delivery(
                    id="DEL-301",
                    bill_id="POS-9041",
                    assigned_rider_id="USR-06",
                    assigned_rider_name="Kasun Perera",
                    assigned_rider_vehicle="Motorbike • WP-BGA-4821",
                    assigned_by_cashier="Nimali Perera",
                    customer_name="Kavindi Jayasinghe",
                    customer_phone="077-482-1904",
                    delivery_address="No. 42, Ward Place, Colombo 07",
                    latitude=6.9154,
                    longitude=79.8689,
                    store_name="Food City — Colombo 07 Branch",
                    store_lat=6.9068,
                    store_lng=79.8588,
                    rider_lat=6.9068,
                    rider_lng=79.8588,
                    route_progress=0.0,
                    payment_method="Cash on Delivery",
                    is_paid=False,
                    total_amount=1948,
                    items_json=[{"name": "Araliya Keeri Samba Rice 5kg", "meta": "1 bag", "finalPrice": 1450}],
                    assigned_at="10:12",
                    status="assigned",
                    note="Call at main gate",
                ),
                Delivery(
                    id="DEL-300",
                    bill_id="POS-9040",
                    assigned_rider_id="USR-06",
                    assigned_rider_name="Kasun Perera",
                    assigned_rider_vehicle="Motorbike • WP-BGA-4821",
                    assigned_by_cashier="Nimali Perera",
                    customer_name="Tharindu Bandara",
                    customer_phone="071-905-3312",
                    delivery_address="No. 18/2, Galle Road, Bambalapitiya, Colombo 04",
                    latitude=6.8935,
                    longitude=79.8551,
                    store_name="Food City — Colombo 07 Branch",
                    store_lat=6.9068,
                    store_lng=79.8588,
                    rider_lat=6.9008,
                    rider_lng=79.8571,
                    route_progress=0.45,
                    payment_method="LankaQR",
                    is_paid=True,
                    total_amount=1355,
                    items_json=[{"name": "Ambul Banana (Local)", "meta": "1.5 kg", "finalPrice": 456}],
                    assigned_at="09:58",
                    picked_up_at="10:02",
                    on_the_way_at="10:05",
                    status="on_the_way",
                ),
            ]
        )

    if db.query(DemandForecast).count() == 0:
        db.add_all(
            [
                DemandForecast(family_name="Fresh Produce (Bananas & Tomatoes)", unit="kg", current_stock=44, daily_avg_forecast=38, seven_day_total=266, weather_factor="Warm & Humid (+12%)", festival_factor="Weekend Rush (+18%)", lead_time_days=2, safety_stock=20, model_used="LightGBM + XGBoost Ensemble"),
                DemandForecast(family_name="Dairy & Chilled (Milk & Curd)", unit="packs", current_stock=20, daily_avg_forecast=24, seven_day_total=168, weather_factor="High Temp (+9%)", festival_factor="Normal", lead_time_days=2, safety_stock=18, model_used="LightGBM"),
                DemandForecast(family_name="Rice & Grains (Keeri Samba)", unit="bags", current_stock=19, daily_avg_forecast=14, seven_day_total=98, weather_factor="Neutral", festival_factor="Month-End Payday (+22%)", lead_time_days=3, safety_stock=15, model_used="XGBoost"),
            ]
        )

    if db.query(SupplierRestockAlert).count() == 0:
        db.add_all(
            [
                SupplierRestockAlert(id="SUP-101", product_name="Nuwara Eliya Red Tomatoes", current_stock=8, requested_qty=40, sent_at="Today 08:40", status="pending"),
                SupplierRestockAlert(id="SUP-102", product_name="Anchor Full Cream Milk 1L", current_stock=6, requested_qty=36, sent_at="Today 09:05", status="pending"),
            ]
        )

    if db.query(AuditLog).count() == 0:
        db.add(AuditLog(actor_username="system", actor_role="system", action="Database Seeded", target="PostgreSQL/SQLAlchemy", details="Initialized Food City reference catalog, users, driver KYC, rules, and forecasts"))

    db.commit()
