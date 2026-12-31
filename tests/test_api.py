from __future__ import annotations

import os
import tempfile

# Use an isolated temporary DB for test runs so dev DB is untouched
_tmp_db = os.path.join(tempfile.gettempdir(), "foodcity_test_suite.db")
if os.path.exists(_tmp_db):
    os.remove(_tmp_db)
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp_db}"

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402


from app.seed import STRONG_DEFAULT_PASSWORDS  # noqa: E402


def _auth_header(client: TestClient, username: str, password: str | None = None) -> dict[str, str]:
    pw = password or STRONG_DEFAULT_PASSWORDS.get(username, "Admin@2026!")
    r = client.post("/api/v1/auth/login", json={"username": username, "password": pw})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_health_and_openapi_docs():
    with TestClient(app) as client:
        portal = client.get("/")
        assert portal.status_code == 200
        assert "Food City Online" in portal.text
        assert "Admin Database Viewer" not in portal.text
        admin_portal = client.get("/admin")
        assert admin_portal.status_code == 200
        assert "Food City Admin" in admin_portal.text

        h = client.get("/health")
        assert h.status_code == 200
        assert h.json()["status"] == "ok"

        spec = client.get("/openapi.json")
        assert spec.status_code == 200
        paths = spec.json()["paths"]
        assert "/api/v1/auth/login" in paths
        assert "/api/v1/barcodes/lookup/{code}" in paths
        assert "/api/v1/ai/publish-grade" in paths
        assert "/api/v1/database/overview" in paths
        assert "/api/v1/users/{user_id}/driver-verification" in paths
        assert "/api/v1/deliveries/{delivery_id}/location" in paths
        assert "/api/v1/ai/grade-produce" in paths


def test_jwt_pin_rbac_and_password_reset_flow():
    with TestClient(app) as client:
        # Legacy weak password '1234' MUST be rejected!
        weak_login = client.post("/api/v1/auth/login", json={"username": "admin", "password": "1234"})
        assert weak_login.status_code == 401

        # 4-digit offline shift PIN login
        pin_res = client.post("/api/v1/auth/pin-login", json={"pin": "1234"})
        assert pin_res.status_code == 200
        assert pin_res.json()["user"]["username"] == "cashier"

        # Refresh token works
        ref = client.post("/api/v1/auth/refresh", json={"refresh_token": pin_res.json()["refresh_token"]})
        assert ref.status_code == 200
        assert ref.json()["access_token"]

        # RBAC: cashier cannot read admin audit logs
        cashier_hdr = _auth_header(client, "cashier")
        assert client.get("/api/v1/audit-logs", headers=cashier_hdr).status_code == 403

        # Forgot password -> Admin issues strong temp -> weak temp rejected -> Cashier forced strong change
        fp = client.post("/api/v1/auth/forgot-password", json={"username": "cashier"})
        assert fp.status_code == 200
        admin_hdr = _auth_header(client, "admin")
        weak_issue = client.post(
            "/api/v1/users/USR-01/issue-temp-password",
            json={"temp_password": "temp9999"},
            headers=admin_hdr,
        )
        assert weak_issue.status_code == 400
        issued = client.post(
            "/api/v1/users/USR-01/issue-temp-password",
            json={"temp_password": "Temp#9999"},
            headers=admin_hdr,
        )
        assert issued.status_code == 200
        assert issued.json()["must_change_password"] is True

        temp_login = client.post("/api/v1/auth/login", json={"username": "cashier", "password": "Temp#9999"})
        assert temp_login.status_code == 200
        assert temp_login.json()["must_change_password"] is True
        temp_hdr = {"Authorization": f"Bearer {temp_login.json()['access_token']}"}

        # Weak password change rejected; strong password accepted
        assert client.post("/api/v1/auth/change-password", json={"new_password": "1234"}, headers=temp_hdr).status_code == 400
        changed = client.post(
            "/api/v1/auth/change-password",
            json={"new_password": STRONG_DEFAULT_PASSWORDS["cashier"]},
            headers=temp_hdr,
        )
        assert changed.status_code == 200
        assert changed.json()["must_change_password"] is False


def test_admin_driver_kyc_verification_and_dispatch_guard():
    with TestClient(app) as client:
        admin_hdr = _auth_header(client, "admin")
        cashier_hdr = _auth_header(client, "cashier")

        # Invalid NIC rejected
        bad = client.post(
            "/api/v1/users",
            headers=admin_hdr,
            json={
                "name": "Bad NIC Driver",
                "username": "baddriver",
                "phone": "077-111-2233",
                "password": "Driver@2026!",
                "role": "delivery",
                "nic_number": "12345",
                "license_number": "B991122",
                "vehicle_plate": "WP-ABC-1234",
            },
        )
        assert bad.status_code == 400

        # Valid NIC, incomplete KYC -> saved as pending
        created = client.post(
            "/api/v1/users",
            headers=admin_hdr,
            json={
                "name": "Nuwan Bandara",
                "username": "nuwandriver",
                "phone": "077-441-8899",
                "password": "Driver@2026!",
                "pin": "4321",
                "role": "delivery",
                "nic_number": "199724501234",
                "license_number": "B9941205",
                "license_expiry": "2029-12-31",
                "vehicle_type": "Motorbike",
                "vehicle_plate": "WP-BHG-7721",
                "emergency_contact": "077-555-0192 (Spouse)",
                "nic_verified": True,
                "license_verified": True,
                "vehicle_verified": False,
                "background_verified": False,
            },
        )
        assert created.status_code == 201, created.text
        driver_id = created.json()["id"]
        assert created.json()["is_driver_verified"] is False

        # Cashier cannot dispatch pending driver
        blocked_del = client.post(
            "/api/v1/deliveries",
            headers=cashier_hdr,
            json={
                "bill_id": "POS-9999",
                "assigned_rider_id": driver_id,
                "customer_name": "Test Customer",
                "customer_phone": "077-555-6677",
                "delivery_address": "Colombo 07",
                "latitude": 6.9125,
                "longitude": 79.8635,
                "total_amount": 1200,
            },
        )
        assert blocked_del.status_code == 400

        # Admin completes all 4 KYC checks -> Approved!
        verified = client.put(
            f"/api/v1/users/{driver_id}/driver-verification",
            headers=admin_hdr,
            json={
                "nic_number": "199724501234",
                "license_number": "B9941205",
                "license_expiry": "2029-12-31",
                "vehicle_type": "Motorbike",
                "vehicle_plate": "WP-BHG-7721",
                "emergency_contact": "077-555-0192 (Spouse)",
                "nic_verified": True,
                "license_verified": True,
                "vehicle_verified": True,
                "background_verified": True,
                "status": "verified",
            },
        )
        assert verified.status_code == 200
        assert verified.json()["is_driver_verified"] is True

        # Clean up test driver
        assert client.delete(f"/api/v1/users/{driver_id}", headers=admin_hdr).status_code == 200


def test_products_pos_sale_void_and_ai_freshness():
    with TestClient(app) as client:
        cashier_hdr = _auth_header(client, "cashier")
        admin_hdr = _auth_header(client, "admin")

        # Barcode lookup
        item = client.get("/api/v1/products/by-barcode/4011")
        assert item.status_code == 200
        initial_stock = item.json()["stock_qty"]

        # Create POS sale -> deducts stock
        sale = client.post(
            "/api/v1/sales",
            headers=cashier_hdr,
            json={
                "payment_method": "Cash",
                "total_amount": 760,
                "discount_saved": 0,
                "cash_received": 1000,
                "change_due": 240,
                "items": [{"product_id": "PRD-001", "name": "Ambul Banana", "meta": "2 kg", "qty_deduct": 2, "final_price": 760}],
            },
        )
        assert sale.status_code == 201
        sale_id = sale.json()["id"]
        assert client.get("/api/v1/products/by-barcode/4011").json()["stock_qty"] == initial_stock - 2

        # Void & restore
        assert client.post(f"/api/v1/sales/{sale_id}/void", json={"reason": "Customer returned"}, headers=admin_hdr).json()["status"] == "voided"
        assert client.post(f"/api/v1/sales/{sale_id}/restore", headers=admin_hdr).json()["status"] == "completed"

        # Markdown rule + AI Freshness Grade B check
        client.patch("/api/v1/rules/markdown", json={"grade_b_discount_pct": 25}, headers=admin_hdr)
        graded = client.post(
            "/api/v1/ai/grade-produce",
            headers=cashier_hdr,
            json={"product_name": "Ambul Banana", "base_price": 400, "visual_blemish_score": 0.50},
        )
        assert graded.status_code == 200
        assert graded.json()["grade"] == "B"
        assert graded.json()["final_price"] == 300

        # Trained MobileNetV3 model info + real image upload inference
        info = client.get("/api/v1/ai/model-info")
        assert info.status_code == 200
        assert info.json()["tflite_bundled"] is True
        assert info.json()["training_report"]["keras_test_accuracy"] >= 0.90

        from pathlib import Path
        sample_imgs = sorted(Path(__file__).resolve().parents[2].glob("ml/dataset/clean/test/grade_a_fresh/*.jpg"))
        if sample_imgs:
            with sample_imgs[0].open("rb") as f:
                up = client.post(
                    "/api/v1/ai/grade-produce-image",
                    headers=cashier_hdr,
                    files={"image": ("sample.jpg", f, "image/jpeg")},
                    data={"product_name": "Ambul Banana", "base_price": "380"},
                )
            assert up.status_code == 200
            assert up.json()["grade"] in {"A", "B", "C"}
            assert "probabilities" in up.json()


def test_websocket_live_order_and_rider_gps_broadcast():
    with TestClient(app) as client:
        rider_hdr = _auth_header(client, "delivery")
        admin_hdr = _auth_header(client, "admin")

        with client.websocket_connect("/ws/live") as ws:
            hello = ws.receive_json()
            assert hello["event"] == "connected"

            # 1. Online order placed (requires auth) -> live WebSocket alert received!
            order = client.post(
                "/api/v1/orders",
                headers=admin_hdr,
                json={
                    "customer_name": "Amaya Perera",
                    "phone": "077-812-3456",
                    "address": "Colombo 05",
                    "payment_method": "LankaQR",
                    "items": [{"name": "Ambul Banana", "qtyLabel": "1 kg", "price": 380}],
                    "total": 380,
                },
            )
            assert order.status_code == 201
            evt1 = ws.receive_json()
            assert evt1["event"] == "new_online_order"
            assert evt1["data"]["customer_name"] == "Amaya Perera"

            # 2. Rider updates live GPS -> live WebSocket GPS event received!
            gps = client.patch(
                "/api/v1/deliveries/DEL-300/location",
                headers=rider_hdr,
                json={"rider_lat": 6.8981, "rider_lng": 79.8562, "route_progress": 0.65},
            )
            assert gps.status_code == 200
            evt2 = ws.receive_json()
            assert evt2["event"] == "rider_location_update"
            assert evt2["data"]["delivery_id"] == "DEL-300"
            assert evt2["data"]["route_progress"] == 0.65

        # 3. Forecast run, Approve PO -> Distributor receives Restock Alert & responds + restocks!
        dist_hdr = _auth_header(client, "distributor")
        fc = client.post("/api/v1/forecasts/run", headers=admin_hdr)
        assert fc.status_code == 200
        assert len(fc.json()) >= 3
        first_fc_id = fc.json()[0]["id"]
        before_alerts = len(client.get("/api/v1/restock-alerts", headers=dist_hdr).json())
        po_res = client.post(f"/api/v1/forecasts/{first_fc_id}/approve-po", headers=admin_hdr)
        assert po_res.status_code == 200 and po_res.json()["po_approved"] is True
        after_alerts = client.get("/api/v1/restock-alerts", headers=dist_hdr).json()
        assert len(after_alerts) == before_alerts + 1
        new_alert_id = after_alerts[0]["id"]
        resp_res = client.patch(
            f"/api/v1/restock-alerts/{new_alert_id}",
            headers=dist_hdr,
            json={"status": "dispatched", "distributor_response": "Truck leaving depot now"},
        )
        assert resp_res.status_code == 200 and resp_res.json()["status"] == "dispatched"
        restock_res = client.post(
            "/api/v1/products/PRD-005/adjust-stock",
            headers=dist_hdr,
            json={"delta": 20, "reason": "Distributor restock delivery"},
        )
        assert restock_res.status_code == 200

        logs = client.get("/api/v1/audit-logs", headers=admin_hdr)
        assert logs.status_code == 200
        assert len(logs.json()) >= 3


def test_barcode_registry_manager_publish_grade_and_db_overview():
    with TestClient(app) as client:
        admin_hdr = _auth_header(client, "admin")

        # 1. Database overview shows all 13 tables including Users, Products (Things), Barcodes, etc.
        ov = client.get("/api/v1/database/overview", headers=admin_hdr)
        assert ov.status_code == 200, ov.text
        tables = ov.json()["tables"]
        assert tables["users"] >= 5
        assert tables["products"] >= 14
        assert tables["product_barcodes"] >= 14
        assert tables["markdown_rules"] >= 1

        # 1b. Admin live table inspector shows users with Argon2id password_hash (never plaintext)
        utbl = client.get("/api/v1/database/tables/users", headers=admin_hdr)
        assert utbl.status_code == 200, utbl.text
        urows = utbl.json()["rows"]
        assert any(r["username"] == "admin" and str(r["password_hash"]).startswith("$argon2") for r in urows)

        # 2. Pick existing Thing (PRD-002 Tomatoes) and bind a new EAN-13 barcode to it
        assigned = client.post(
            "/api/v1/barcodes",
            headers=admin_hdr,
            json={
                "product_id": "PRD-002",
                "barcode_value": "4799999888777",
                "barcode_type": "EAN13",
                "pack_label": "Supermarket 1kg Tray",
                "is_primary": False,
            },
        )
        assert assigned.status_code == 201, assigned.text
        assert assigned.json()["product_id"] == "PRD-002"
        barcode_id = assigned.json()["id"]

        # Duplicate barcode rejected with 409 Conflict
        dup = client.post(
            "/api/v1/barcodes",
            headers=admin_hdr,
            json={
                "product_id": "PRD-001",
                "barcode_value": "4799999888777",
                "barcode_type": "EAN13",
            },
        )
        assert dup.status_code == 409

        # 3. Manager updates Tomatoes daily rate to Rs. 600/kg and publishes Grade B (-25% from earlier test -> reset to 20%)
        client.patch("/api/v1/rules/markdown", json={"grade_b_discount_pct": 20, "block_grade_c": True}, headers=admin_hdr)
        client.patch("/api/v1/products/PRD-002", json={"price_per_unit": 600}, headers=admin_hdr)

        with client.websocket_connect("/ws/live") as ws:
            ws.receive_json()  # connected
            pub_b = client.post(
                "/api/v1/ai/publish-grade",
                headers=admin_hdr,
                json={"product_id": "PRD-002", "grade": "B", "confidence": 0.92, "stale_prob": 0.45},
            )
            assert pub_b.status_code == 201, pub_b.text
            ws_ev = ws.receive_json()
            assert ws_ev["event"] == "produce_grade_updated"
            assert ws_ev["data"]["product_id"] == "PRD-002"
            assert ws_ev["data"]["active_selling_price"] == 480

        # 4. Lookup the newly linked barcode -> returns Tomatoes with live Rs. 480/kg Grade B price!
        lookup = client.get("/api/v1/barcodes/lookup/4799999888777")
        assert lookup.status_code == 200, lookup.text
        data = lookup.json()
        assert data["product"]["id"] == "PRD-002"
        assert data["active_selling_price"] == 480
        assert data["discount_pct"] == 20
        assert data["blocked_for_sale"] is False
        assert "4799999888777" in data["all_barcodes"]
        assert "4064" in data["all_barcodes"]

        # 5. Manager blocks Upcountry Carrots (PRD-010) as Grade C -> barcode lookup marks blocked_for_sale=True
        pub_c = client.post(
            "/api/v1/ai/publish-grade",
            headers=admin_hdr,
            json={"product_id": "PRD-010", "grade": "C", "confidence": 0.95, "stale_prob": 0.91},
        )
        assert pub_c.status_code == 201
        blocked = client.get("/api/v1/barcodes/lookup/4062")
        assert blocked.status_code == 200
        assert blocked.json()["blocked_for_sale"] is True

        # 6. Grade events history & clean up test barcode
        events = client.get("/api/v1/ai/grade-events", headers=admin_hdr)
        assert events.status_code == 200
        assert len(events.json()) >= 2
        assert client.delete(f"/api/v1/barcodes/{barcode_id}", headers=admin_hdr).status_code == 200


def test_full_customer_order_stock_deduction_and_rider_delivery_lifecycle():
    with TestClient(app) as client:
        admin_hdr = _auth_header(client, "admin")
        rider_hdr = _auth_header(client, "delivery")

        # 1. Customer registers & logs in against real `customers` DB table (weak password rejected)
        weak_reg = client.post(
            "/api/v1/auth/customer/register",
            json={
                "name": "Dinithi Fernando",
                "phone": "077-991-2233",
                "email": "dinithi@example.lk",
                "password": "weak",
                "default_address": "10 Barnes Place, Colombo 07",
            },
        )
        assert weak_reg.status_code == 400
        reg = client.post(
            "/api/v1/auth/customer/register",
            json={
                "name": "Dinithi Fernando",
                "phone": "077-991-2233",
                "email": "dinithi@example.lk",
                "password": "Customer@2026!",
                "default_address": "10 Barnes Place, Colombo 07",
            },
        )
        assert reg.status_code == 201, reg.text
        assert reg.json()["loyalty_points"] == 50

        login = client.post(
            "/api/v1/auth/customer/login",
            json={"identifier": "077-991-2233", "password": "Customer@2026!"},
        )
        assert login.status_code == 200, login.text
        assert login.json()["name"] == "Dinithi Fernando"
        cust_token = login.json()["access_token"]
        assert cust_token
        cust_hdr = {"Authorization": f"Bearer {cust_token}"}

        # 1b. Guest (unauthenticated) order MUST be blocked with 401!
        guest_blocked = client.post(
            "/api/v1/orders",
            json={
                "customer_name": "Guest User",
                "phone": "077-000-0000",
                "address": "Colombo",
                "payment_method": "LankaQR",
                "items": [{"product_id": "PRD-005", "name": "Kotmale Fresh Milk 1L", "qty": 1, "qtyLabel": "1 x 1L", "price": 520}],
                "total": 520,
            },
        )
        assert guest_blocked.status_code == 401

        # 2. Signed-in Customer places Online Order -> verifies real stock deduction in `products` table
        before_prods = {p["id"]: p["stock_qty"] for p in client.get("/api/v1/products").json()}
        order_res = client.post(
            "/api/v1/orders",
            headers=cust_hdr,
            json={
                "customer_name": "Dinithi Fernando",
                "phone": "077-991-2233",
                "address": "[Same-Day Home Delivery] 10 Barnes Place, Colombo 07",
                "payment_method": "LankaQR (Ref: LKR-QR-123456)",
                "items": [{"product_id": "PRD-005", "name": "Kotmale Fresh Milk 1L", "qty": 2, "qtyLabel": "2 x 1L", "price": 1040}],
                "total": 1040,
            },
        )
        assert order_res.status_code == 201, order_res.text
        order_id = order_res.json()["id"]

        # Customer's own order history endpoint returns this order
        my_orders = client.get("/api/v1/orders/my", headers=cust_hdr)
        assert my_orders.status_code == 200
        assert any(o["id"] == order_id for o in my_orders.json())

        after_prods = {p["id"]: p["stock_qty"] for p in client.get("/api/v1/products").json()}
        assert after_prods["PRD-005"] == before_prods["PRD-005"] - 2

        # 3. Admin verifies -> packs -> dispatches to verified Rider -> OnlineOrder -> out_for_delivery
        assert client.patch(f"/api/v1/orders/{order_id}/status", json={"status": "verified"}, headers=admin_hdr).status_code == 200
        assert client.patch(f"/api/v1/orders/{order_id}/status", json={"status": "ready_for_dispatch"}, headers=admin_hdr).status_code == 200

        del_res = client.post(
            "/api/v1/deliveries",
            headers=admin_hdr,
            json={
                "bill_id": order_id,
                "assigned_rider_id": "USR-06",
                "customer_name": "Dinithi Fernando",
                "customer_phone": "077-991-2233",
                "delivery_address": "10 Barnes Place, Colombo 07",
                "latitude": 6.9125,
                "longitude": 79.8635,
                "payment_method": "LankaQR",
                "is_paid": True,
                "total_amount": 1040,
                "items": [{"name": "Kotmale Fresh Milk 1L", "meta": "2 x 1L", "finalPrice": 1040}],
            },
        )
        assert del_res.status_code == 201, del_res.text
        del_id = del_res.json()["id"]

        track1 = client.get(f"/api/v1/orders/track?q={order_id}").json()
        assert len(track1) == 1 and track1[0]["status"] == "out_for_delivery"

        # 4. Rider marks Delivered -> Customer Track Order automatically shows DELIVERED!
        assert client.patch(f"/api/v1/deliveries/{del_id}/status", json={"status": "delivered"}, headers=rider_hdr).status_code == 200
        track2 = client.get(f"/api/v1/orders/track?q={order_id}").json()
        assert len(track2) == 1 and track2[0]["status"] == "delivered"
