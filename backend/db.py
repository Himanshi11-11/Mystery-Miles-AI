"""SQLite database initialization, seeding, and persistence helpers for Mystery Miles."""

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
import uuid

BACKEND_DIR = Path(__file__).resolve().parent
SCHEMA_PATH = BACKEND_DIR / "schema.sql"
SEED_PATH = BACKEND_DIR / "seed_data.json"
DEFAULT_DB_PATH = BACKEND_DIR / "mystery_miles.db"


def utc_now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def get_connection(db_path=DEFAULT_DB_PATH):
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db(db_path=DEFAULT_DB_PATH):
    conn = get_connection(db_path)
    try:
        schema_sql = SCHEMA_PATH.read_text(encoding="utf-8")
        conn.executescript(schema_sql)
        seed_db(conn)
        conn.commit()
    finally:
        conn.close()


def seed_db(conn):
    count = conn.execute("SELECT COUNT(*) FROM destinations").fetchone()[0]
    if count > 0:
        return

    seed = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    now = utc_now_iso()

    for d in seed["destinations"]:
        conn.execute(
            """
            INSERT OR IGNORE INTO destinations (
              id, name, state, region_tag, artwork_theme, lat, lng, summary,
              interests_json, ideal_pace_json, crowd_level, companions_json,
              accessibility_json, dietary_support_json, recommended_min_days,
              recommended_max_days, season_profile_json, daily_costs_json,
              transport_by_region_json, activities_pool_json, cost_saving_tips_json,
              assumptions_json, unavailable_data_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                d["id"],
                d["name"],
                d["state"],
                d["regionTag"],
                d["artworkTheme"],
                d["coordinates"]["lat"],
                d["coordinates"]["lng"],
                d["summary"],
                json.dumps(d["interests"]),
                json.dumps(d["idealPace"]),
                d["crowdLevel"],
                json.dumps(d["companions"]),
                json.dumps(d["accessibility"]),
                json.dumps(d["dietarySupport"]),
                d["recommendedMinDays"],
                d["recommendedMaxDays"],
                json.dumps(d["seasonProfile"]),
                json.dumps(d["dailyCostsPerPersonINR"]),
                json.dumps(d["transportByRegion"]),
                json.dumps(d["activitiesPool"]),
                json.dumps(d["costSavingTips"]),
                json.dumps(d["assumptions"]),
                json.dumps(d["unavailableData"]),
            ),
        )

    for a in seed["accommodations"]:
        conn.execute(
            """
            INSERT OR IGNORE INTO accommodations (
              id, destination_id, name, type, location_area,
              illustrative_nightly_rate, pricing_unit, room_type_label,
              max_guests_per_unit, amenities_json, suitable_for_json,
              accessibility_features_json, distance_to_attractions,
              listing_status, ownership_verified, ownership_status,
              policies, partner_summary, host_note, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                a["id"],
                a["destinationId"],
                a["name"],
                a["type"],
                a["locationArea"],
                a["illustrativeNightlyRate"],
                a["pricingUnit"],
                a.get("roomTypeLabel", "Standard Guest Room"),
                a["maxGuestsPerUnit"],
                json.dumps(a["amenities"]),
                json.dumps(a["suitableFor"]),
                json.dumps(a["accessibilityFeatures"]),
                a.get("distanceToAttractions"),
                a.get("listingStatus", "sample"),
                0,
                a.get("ownershipStatus", "not_applicable_sample"),
                a.get("policies", ""),
                a.get("partnerSummary", ""),
                a.get("hostNote", ""),
                now,
                now,
            ),
        )


def row_to_destination(row):
    return {
        "id": row["id"],
        "name": row["name"],
        "state": row["state"],
        "regionTag": row["region_tag"],
        "artworkTheme": row["artwork_theme"],
        "coordinates": {"lat": row["lat"], "lng": row["lng"]},
        "summary": row["summary"],
        "interests": json.loads(row["interests_json"]),
        "idealPace": json.loads(row["ideal_pace_json"]),
        "crowdLevel": row["crowd_level"],
        "companions": json.loads(row["companions_json"]),
        "accessibility": json.loads(row["accessibility_json"]),
        "dietarySupport": json.loads(row["dietary_support_json"]),
        "recommendedMinDays": row["recommended_min_days"],
        "recommendedMaxDays": row["recommended_max_days"],
        "seasonProfile": json.loads(row["season_profile_json"]),
        "dailyCostsPerPersonINR": json.loads(row["daily_costs_json"]),
        "transportByRegion": json.loads(row["transport_by_region_json"]),
        "activitiesPool": json.loads(row["activities_pool_json"]),
        "costSavingTips": json.loads(row["cost_saving_tips_json"]),
        "assumptions": json.loads(row["assumptions_json"]),
        "unavailableData": json.loads(row["unavailable_data_json"]),
    }


def row_to_accommodation(row):
    return {
        "id": row["id"],
        "destinationId": row["destination_id"],
        "name": row["name"],
        "type": row["type"],
        "locationArea": row["location_area"],
        "illustrativeNightlyRate": row["illustrative_nightly_rate"],
        "pricingUnit": row["pricing_unit"],
        "roomTypeLabel": row["room_type_label"],
        "maxGuestsPerUnit": row["max_guests_per_unit"],
        "amenities": json.loads(row["amenities_json"]),
        "suitableFor": json.loads(row["suitable_for_json"]),
        "accessibilityFeatures": json.loads(row["accessibility_features_json"]),
        "distanceToAttractions": row["distance_to_attractions"],
        "listingStatus": row["listing_status"],
        "ownershipVerified": bool(row["ownership_verified"]),
        "ownershipStatus": row["ownership_status"],
        "policies": row["policies"] or "",
        "partnerSummary": row["partner_summary"] or "",
        "hostNote": row["host_note"] or "",
        "contactPerson": row["contact_person"],
        "verificationDocPlan": row["verification_doc_plan"],
        "demoAvailability": row["demo_availability"],
        "reviewNote": row["review_note"],
        "createdAt": row["created_at"],
        "updatedAt": row["updated_at"],
    }


def list_destinations(db_path=DEFAULT_DB_PATH):
    conn = get_connection(db_path)
    try:
        rows = conn.execute("SELECT * FROM destinations ORDER BY name").fetchall()
        return [row_to_destination(r) for r in rows]
    finally:
        conn.close()


def list_accommodations(db_path=DEFAULT_DB_PATH, destination_id=None, only_partner_drafts=False):
    conn = get_connection(db_path)
    try:
        query = "SELECT * FROM accommodations WHERE 1=1"
        params = []
        if destination_id:
            query += " AND destination_id = ?"
            params.append(destination_id)
        if only_partner_drafts:
            query += " AND listing_status != 'sample'"
        query += " ORDER BY created_at DESC"
        rows = conn.execute(query, params).fetchall()
        return [row_to_accommodation(r) for r in rows]
    finally:
        conn.close()


def create_partner_listing(db_path, payload):
    now = utc_now_iso()
    listing_id = f"partner_{uuid.uuid4().hex[:10]}"
    # Enforce verification boundary: new partner drafts ALWAYS start as 'pending'
    pricing_unit = payload.get("pricingUnit", "per_room_night")
    if payload.get("type") == "hostel" and pricing_unit == "per_bed_night":
        pricing_unit = "per_bed_night"
    elif pricing_unit not in ("per_room_night", "per_bed_night"):
        pricing_unit = "per_room_night"

    conn = get_connection(db_path)
    try:
        conn.execute(
            """
            INSERT INTO accommodations (
              id, destination_id, name, type, location_area,
              illustrative_nightly_rate, pricing_unit, room_type_label,
              max_guests_per_unit, amenities_json, suitable_for_json,
              accessibility_features_json, distance_to_attractions,
              listing_status, ownership_verified, ownership_status,
              policies, partner_summary, host_note, contact_person,
              verification_doc_plan, demo_availability, review_note,
              created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0, 'pending_review', ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                listing_id,
                payload["destinationId"],
                payload["name"].strip(),
                payload.get("type", "homestay"),
                payload["locationArea"].strip(),
                int(round(float(payload["illustrativeNightlyRate"]))),
                pricing_unit,
                (payload.get("roomTypeLabel") or "Standard Guest Room").strip(),
                int(payload.get("maxGuestsPerUnit", 2)),
                json.dumps(payload.get("amenities") or ["Wi-Fi"]),
                json.dumps(payload.get("suitableFor") or ["solo", "friends"]),
                json.dumps(payload.get("accessibilityFeatures") or []),
                payload.get("distanceToAttractions"),
                (payload.get("policies") or "Standard check-in policy to be verified").strip(),
                (payload.get("description") or "Partner-submitted property draft awaiting review.").strip(),
                f"Submitted by {payload['contactName'].strip()}",
                payload["contactName"].strip(),
                (payload.get("verificationDocNote") or "Pending secure backend KYC").strip(),
                payload.get("demoAvailability") or "Indicative seasonal availability (unverified)",
                "Awaiting administrative ownership & safety review.",
                now,
                now,
            ),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM accommodations WHERE id = ?", (listing_id,)).fetchone()
        return row_to_accommodation(row)
    finally:
        conn.close()


def update_partner_listing(db_path, listing_id, patch):
    conn = get_connection(db_path)
    try:
        row = conn.execute("SELECT * FROM accommodations WHERE id = ?", (listing_id,)).fetchone()
        if not row:
            return None
        nightly = (
            max(250, int(round(float(patch["illustrativeNightlyRate"]))))
            if "illustrativeNightlyRate" in patch and patch["illustrativeNightlyRate"] is not None
            else row["illustrative_nightly_rate"]
        )
        room_label = (
            str(patch["roomTypeLabel"]).strip()
            if "roomTypeLabel" in patch and patch["roomTypeLabel"] is not None
            else row["room_type_label"]
        )
        demo_avail = (
            str(patch["demoAvailability"]).strip()
            if "demoAvailability" in patch and patch["demoAvailability"] is not None
            else row["demo_availability"]
        )
        conn.execute(
            """
            UPDATE accommodations
            SET illustrative_nightly_rate = ?, room_type_label = ?, demo_availability = ?, updated_at = ?
            WHERE id = ?
            """,
            (nightly, room_label, demo_avail, utc_now_iso(), listing_id),
        )
        conn.commit()
        updated = conn.execute("SELECT * FROM accommodations WHERE id = ?", (listing_id,)).fetchone()
        return row_to_accommodation(updated)
    finally:
        conn.close()


def transition_listing_status(db_path, listing_id, next_status, review_note="", ownership_verified=None):
    valid_statuses = {"pending", "approved", "rejected", "suspended"}
    if next_status not in valid_statuses:
        raise ValueError(f"Invalid status: {next_status}")

    conn = get_connection(db_path)
    try:
        row = conn.execute("SELECT * FROM accommodations WHERE id = ?", (listing_id,)).fetchone()
        if not row:
            return None
        if row["listing_status"] == "sample":
            raise ValueError("Built-in sample listings cannot be transitioned to verified partner states")

        prev_status = row["listing_status"]
        verified_flag = row["ownership_verified"] if ownership_verified is None else int(bool(ownership_verified))
        ownership_status = (
            "demo_ownership_checked"
            if next_status == "approved" and verified_flag
            else ("rejected" if next_status == "rejected" else "pending_review")
        )
        now = utc_now_iso()
        note = review_note or f"Status updated to {next_status}."

        conn.execute(
            """
            UPDATE accommodations
            SET listing_status = ?, ownership_verified = ?, ownership_status = ?, review_note = ?, updated_at = ?
            WHERE id = ?
            """,
            (next_status, verified_flag, ownership_status, note, now, listing_id),
        )
        conn.execute(
            """
            INSERT INTO partner_review_audit (id, accommodation_id, previous_status, next_status, review_note, reviewed_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (f"audit_{uuid.uuid4().hex[:10]}", listing_id, prev_status, next_status, note, now),
        )
        conn.commit()
        updated = conn.execute("SELECT * FROM accommodations WHERE id = ?", (listing_id,)).fetchone()
        return row_to_accommodation(updated)
    finally:
        conn.close()


def create_inaccuracy_report(db_path, stay_id, stay_name, reason):
    report_id = f"report_{uuid.uuid4().hex[:10]}"
    now = utc_now_iso()
    conn = get_connection(db_path)
    try:
        conn.execute(
            """
            INSERT INTO inaccuracy_reports (id, stay_id, stay_name, reason, status, created_at)
            VALUES (?, ?, ?, ?, 'logged_for_review', ?)
            """,
            (report_id, stay_id, stay_name, reason.strip(), now),
        )
        conn.commit()
        return {
            "id": report_id,
            "stayId": stay_id,
            "stayName": stay_name,
            "reason": reason.strip(),
            "status": "logged_for_review",
            "createdAt": now,
        }
    finally:
        conn.close()


def list_inaccuracy_reports(db_path=DEFAULT_DB_PATH):
    conn = get_connection(db_path)
    try:
        rows = conn.execute("SELECT * FROM inaccuracy_reports ORDER BY created_at DESC").fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def save_journey(db_path, destination_id, stay_id, profile, cost_breakdown):
    journey_id = f"journey_{uuid.uuid4().hex[:10]}"
    now = utc_now_iso()
    conn = get_connection(db_path)
    try:
        conn.execute(
            """
            INSERT INTO saved_journeys (id, destination_id, stay_id, profile_json, cost_breakdown_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                journey_id,
                destination_id,
                stay_id,
                json.dumps(profile),
                json.dumps(cost_breakdown),
                now,
            ),
        )
        conn.commit()
        return {
            "id": journey_id,
            "destinationId": destination_id,
            "stayId": stay_id,
            "createdAt": now,
        }
    finally:
        conn.close()
