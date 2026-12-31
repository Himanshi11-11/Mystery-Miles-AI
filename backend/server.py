"""Mystery Miles Python REST API + Static Frontend Server (Zero External Dependencies)."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from db import (
    DEFAULT_DB_PATH,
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

PROJECT_ROOT = Path(__file__).resolve().parent.parent


def load_env_file():
    env_path = Path(__file__).resolve().parent / ".env"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        os.environ.setdefault(key.strip(), val.strip())


def validate_partner_payload(payload):
    errors = []
    if not payload.get("name") or len(str(payload["name"]).strip()) < 3:
        errors.append("Property name must be at least 3 characters.")
    if not payload.get("contactName") or len(str(payload["contactName"]).strip()) < 2:
        errors.append("Contact person name is required.")
    if not payload.get("contactDetails") or len(str(payload["contactDetails"]).strip()) < 5:
        errors.append("Business contact email or phone is required.")
    if not payload.get("destinationId"):
        errors.append("destinationId is required.")
    if not payload.get("locationArea") or len(str(payload["locationArea"]).strip()) < 2:
        errors.append("locationArea is required.")
    try:
        rate = float(payload.get("illustrativeNightlyRate", 0))
        if rate < 250:
            errors.append("illustrativeNightlyRate must be at least 250 INR.")
    except (TypeError, ValueError):
        errors.append("illustrativeNightlyRate must be a valid number.")
    try:
        cap = int(payload.get("maxGuestsPerUnit", 0))
        if cap < 1 or cap > 12:
            errors.append("maxGuestsPerUnit must be between 1 and 12.")
    except (TypeError, ValueError):
        errors.append("maxGuestsPerUnit must be an integer.")
    return errors


def make_handler(db_path=DEFAULT_DB_PATH, allowed_origin="*"):
    class MysteryMilesHandler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(PROJECT_ROOT), **kwargs)

        def _send_json(self, status_code, data):
            body = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(status_code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", allowed_origin)
            self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.end_headers()
            self.wfile.write(body)

        def _read_json_body(self):
            length = int(self.headers.get("Content-Length", 0) or 0)
            if length <= 0:
                return {}
            raw = self.rfile.read(length)
            return json.loads(raw.decode("utf-8"))

        def do_OPTIONS(self):
            self.send_response(204)
            self.send_header("Access-Control-Allow-Origin", allowed_origin)
            self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.end_headers()

        def do_GET(self):
            parsed = urlparse(self.path)
            path = parsed.path

            if path == "/api/health":
                dests = list_destinations(db_path)
                stays = list_accommodations(db_path)
                return self._send_json(
                    200,
                    {
                        "status": "ok",
                        "engine": "python-sqlite-prototype",
                        "destinationsCount": len(dests),
                        "accommodationsCount": len(stays),
                        "liveInventoryConnected": False,
                    },
                )

            if path == "/api/destinations":
                return self._send_json(200, {"destinations": list_destinations(db_path)})

            if path == "/api/stays":
                qs = parse_qs(parsed.query)
                dest_id = qs.get("destinationId", [None])[0]
                stays = list_accommodations(db_path, destination_id=dest_id)
                return self._send_json(200, {"stays": stays})

            if path == "/api/partners/listings":
                drafts = list_accommodations(db_path, only_partner_drafts=True)
                return self._send_json(200, {"listings": drafts})

            if path == "/api/reports":
                return self._send_json(200, {"reports": list_inaccuracy_reports(db_path)})

            if path.startswith("/api/"):
                return self._send_json(404, {"error": "API endpoint not found"})

            return super().do_GET()

        def do_POST(self):
            parsed = urlparse(self.path)
            path = parsed.path

            try:
                payload = self._read_json_body()
            except Exception:
                return self._send_json(400, {"error": "Invalid JSON body"})

            if path == "/api/discover":
                destinations = list_destinations(db_path)
                stays = list_accommodations(db_path)
                result = recommend_from_db(destinations, stays, payload)
                return self._send_json(200, result)

            if path == "/api/partners/listings":
                errors = validate_partner_payload(payload)
                if errors:
                    return self._send_json(400, {"error": " ".join(errors), "errors": errors})
                created = create_partner_listing(db_path, payload)
                return self._send_json(201, {"listing": created})

            if path.startswith("/api/stays/") and path.endswith("/report"):
                stay_id = path.split("/")[3]
                stay_name = payload.get("stayName", stay_id)
                reason = payload.get("reason", "Flagged by traveller for review")
                report = create_inaccuracy_report(db_path, stay_id, stay_name, reason)
                return self._send_json(201, {"report": report})

            if path == "/api/journeys":
                if not payload.get("destinationId"):
                    return self._send_json(400, {"error": "destinationId is required"})
                saved = save_journey(
                    db_path,
                    payload["destinationId"],
                    payload.get("stayId"),
                    payload.get("profile", {}),
                    payload.get("costBreakdown", {}),
                )
                return self._send_json(201, {"journey": saved})

            return self._send_json(404, {"error": "API endpoint not found"})

        def do_PATCH(self):
            parsed = urlparse(self.path)
            path = parsed.path

            try:
                payload = self._read_json_body()
            except Exception:
                return self._send_json(400, {"error": "Invalid JSON body"})

            parts = [p for p in path.split("/") if p]
            # PATCH /api/partners/listings/<id>
            if len(parts) == 4 and parts[:3] == ["api", "partners", "listings"]:
                listing_id = parts[3]
                updated = update_partner_listing(db_path, listing_id, payload)
                if not updated:
                    return self._send_json(404, {"error": "Listing not found"})
                return self._send_json(200, {"listing": updated})

            # PATCH /api/partners/listings/<id>/status
            if len(parts) == 5 and parts[:3] == ["api", "partners", "listings"] and parts[4] == "status":
                listing_id = parts[3]
                next_status = payload.get("status")
                try:
                    updated = transition_listing_status(
                        db_path,
                        listing_id,
                        next_status,
                        payload.get("reviewNote", ""),
                        payload.get("ownershipVerified"),
                    )
                except ValueError as exc:
                    return self._send_json(400, {"error": str(exc)})
                if not updated:
                    return self._send_json(404, {"error": "Listing not found"})
                return self._send_json(200, {"listing": updated})

            return self._send_json(404, {"error": "API endpoint not found"})

    return MysteryMilesHandler


def run_server():
    load_env_file()
    host = os.environ.get("MM_HOST", "127.0.0.1")
    port = int(os.environ.get("MM_PORT", "8123"))
    db_path = Path(os.environ.get("MM_DB_PATH", str(DEFAULT_DB_PATH)))
    if not db_path.is_absolute():
        db_path = PROJECT_ROOT / db_path
    allowed_origin = os.environ.get("MM_ALLOWED_ORIGIN", "*")

    init_db(db_path)
    handler = make_handler(db_path=db_path, allowed_origin=allowed_origin)
    server = ThreadingHTTPServer((host, port), handler)
    print(f"Mystery Miles server running on http://{host}:{port}/ (SQLite: {db_path})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Mystery Miles server.")
        server.server_close()


if __name__ == "__main__":
    run_server()
