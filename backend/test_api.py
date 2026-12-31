"""Automated backend tests for Mystery Miles SQLite DB, engine, and REST handlers."""

from io import BytesIO
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent))

from db import (
    create_inaccuracy_report,
    create_partner_listing,
    init_db,
    list_accommodations,
    list_destinations,
    list_inaccuracy_reports,
    save_journey,
    transition_listing_status,
    update_partner_listing,
)
from engine import recommend_from_db
from server import make_handler


class FakeSocket:
    def __init__(self, raw_request: bytes):
        self._in = BytesIO(raw_request)
        self._out = BytesIO()

    def makefile(self, mode, *args, **kwargs):
        if "r" in mode:
            return self._in
        return self._out

    def sendall(self, data: bytes):
        self._out.write(data)


def invoke_handler(handler_cls, method, path, body=None):
    payload_bytes = json.dumps(body).encode("utf-8") if body is not None else b""
    headers = f"{method} {path} HTTP/1.1\r\nHost: 127.0.0.1\r\n"
    if body is not None:
        headers += f"Content-Type: application/json\r\nContent-Length: {len(payload_bytes)}\r\n"
    headers += "\r\n"
    sock = FakeSocket(headers.encode("utf-8") + payload_bytes)
    handler_cls(sock, ("127.0.0.1", 0), None)
    raw_resp = sock._out.getvalue().decode("utf-8")
    head, _, resp_body = raw_resp.partition("\r\n\r\n")
    status_line = head.splitlines()[0]
    status_code = int(status_line.split(" ")[1])
    return status_code, json.loads(resp_body) if resp_body else {}


class TestMysteryMilesBackend(unittest.TestCase):
    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.tmpdir.name) / "test_mm.db"
        init_db(self.db_path)
        self.handler_cls = make_handler(db_path=self.db_path)

    def tearDown(self):
        self.tmpdir.cleanup()

    def test_seed_counts_and_health_endpoint(self):
        status, data = invoke_handler(self.handler_cls, "GET", "/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(data["status"], "ok")
        self.assertEqual(data["destinationsCount"], 10)
        self.assertEqual(data["accommodationsCount"], 26)
        self.assertFalse(data["liveInventoryConnected"])

    def test_sample_stays_never_marked_verified(self):
        stays = list_accommodations(self.db_path)
        self.assertEqual(len(stays), 26)
        self.assertTrue(all(s["listingStatus"] == "sample" for s in stays))

    def test_strict_budget_enforced_in_discover(self):
        profile = {
            "budgetINR": 1500,
            "travellers": 2,
            "durationDays": 4,
            "includeTransport": True,
            "budgetStrictness": "strict",
            "originCity": "delhi",
            "interests": ["nature"],
        }
        status, res = invoke_handler(self.handler_cls, "POST", "/api/discover", profile)
        self.assertEqual(status, 200)
        self.assertIsNone(res["primaryMatch"])
        self.assertEqual(len(res["excluded"]), 10)

        ok_profile = {**profile, "budgetINR": 32000}
        status2, res2 = invoke_handler(self.handler_cls, "POST", "/api/discover", ok_profile)
        self.assertEqual(status2, 200)
        self.assertIsNotNone(res2["primaryMatch"])
        self.assertLessEqual(res2["primaryMatch"]["totalINR"], 32000)

    def test_partner_lifecycle_pending_to_approved_and_edit(self):
        # Invalid submission rejected with 400
        bad_status, bad_data = invoke_handler(
            self.handler_cls, "POST", "/api/partners/listings", {"name": "A"}
        )
        self.assertEqual(bad_status, 400)
        self.assertIn("error", bad_data)

        # Valid submission starts as pending (NOT verified/approved)
        valid_payload = {
            "name": "Galaxy Pine Homestay",
            "type": "homestay",
            "contactName": "Asha Nair",
            "contactDetails": "asha@example.in",
            "destinationId": "rishikesh",
            "locationArea": "Tapovan",
            "roomTypeLabel": "Garden Double",
            "pricingUnit": "per_room_night",
            "maxGuestsPerUnit": 2,
            "illustrativeNightlyRate": 1400,
            "amenities": ["Wi-Fi", "Breakfast Included"],
        }
        status, created_resp = invoke_handler(
            self.handler_cls, "POST", "/api/partners/listings", valid_payload
        )
        self.assertEqual(status, 201)
        created = created_resp["listing"]
        self.assertEqual(created["listingStatus"], "pending")
        self.assertFalse(created["ownershipVerified"])

        # Pending listing should NOT be selected by discovery engine yet
        dests = list_destinations(self.db_path)
        stays_before = list_accommodations(self.db_path)
        rec_before = recommend_from_db(
            dests,
            stays_before,
            {"budgetINR": 30000, "travellers": 2, "durationDays": 4, "originCity": "delhi"},
        )
        self.assertNotEqual(rec_before["primaryMatch"]["recommendedStayId"], created["id"])

        # Edit rate and transition to approved
        edit_status, edit_resp = invoke_handler(
            self.handler_cls,
            "PATCH",
            f"/api/partners/listings/{created['id']}",
            {"illustrativeNightlyRate": 1550, "roomTypeLabel": "Updated River Room"},
        )
        self.assertEqual(edit_status, 200)
        self.assertEqual(edit_resp["listing"]["illustrativeNightlyRate"], 1550)

        rev_status, rev_resp = invoke_handler(
            self.handler_cls,
            "PATCH",
            f"/api/partners/listings/{created['id']}/status",
            {"status": "approved", "reviewNote": "Checked", "ownershipVerified": True},
        )
        self.assertEqual(rev_status, 200)
        self.assertEqual(rev_resp["listing"]["listingStatus"], "approved")
        self.assertTrue(rev_resp["listing"]["ownershipVerified"])

    def test_inaccuracy_report_and_save_journey(self):
        rep_status, rep_data = invoke_handler(
            self.handler_cls,
            "POST",
            "/api/stays/stay_rish_1/report",
            {"stayName": "Shivalik Riverfront Hostel", "reason": "Sample price check"},
        )
        self.assertEqual(rep_status, 201)
        self.assertEqual(rep_data["report"]["stayId"], "stay_rish_1")

        get_status, get_reports = invoke_handler(self.handler_cls, "GET", "/api/reports")
        self.assertEqual(get_status, 200)
        self.assertEqual(len(get_reports["reports"]), 1)

        j_status, j_data = invoke_handler(
            self.handler_cls,
            "POST",
            "/api/journeys",
            {"destinationId": "rishikesh", "stayId": "stay_rish_1", "profile": {"budgetINR": 30000}},
        )
        self.assertEqual(j_status, 201)
        self.assertEqual(j_data["journey"]["destinationId"], "rishikesh")


if __name__ == "__main__":
    unittest.main()
