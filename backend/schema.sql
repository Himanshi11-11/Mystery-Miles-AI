-- Mystery Miles Backend Database Schema (SQLite / PostgreSQL-ready)

CREATE TABLE IF NOT EXISTS destinations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT NOT NULL,
  region_tag TEXT NOT NULL,
  artwork_theme TEXT NOT NULL,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  summary TEXT NOT NULL,
  interests_json TEXT NOT NULL,
  ideal_pace_json TEXT NOT NULL,
  crowd_level TEXT NOT NULL,
  companions_json TEXT NOT NULL,
  accessibility_json TEXT NOT NULL,
  dietary_support_json TEXT NOT NULL,
  recommended_min_days INTEGER NOT NULL,
  recommended_max_days INTEGER NOT NULL,
  season_profile_json TEXT NOT NULL,
  daily_costs_json TEXT NOT NULL,
  transport_by_region_json TEXT NOT NULL,
  activities_pool_json TEXT NOT NULL,
  cost_saving_tips_json TEXT NOT NULL,
  assumptions_json TEXT NOT NULL,
  unavailable_data_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS accommodations (
  id TEXT PRIMARY KEY,
  destination_id TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  location_area TEXT NOT NULL,
  illustrative_nightly_rate INTEGER NOT NULL,
  pricing_unit TEXT NOT NULL,
  room_type_label TEXT NOT NULL,
  max_guests_per_unit INTEGER NOT NULL,
  amenities_json TEXT NOT NULL,
  suitable_for_json TEXT NOT NULL,
  accessibility_features_json TEXT NOT NULL,
  distance_to_attractions TEXT,
  listing_status TEXT NOT NULL DEFAULT 'pending',
  ownership_verified INTEGER NOT NULL DEFAULT 0,
  ownership_status TEXT NOT NULL DEFAULT 'pending_review',
  policies TEXT,
  partner_summary TEXT,
  host_note TEXT,
  contact_person TEXT,
  verification_doc_plan TEXT,
  demo_availability TEXT,
  review_note TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (destination_id) REFERENCES destinations(id)
);

CREATE TABLE IF NOT EXISTS partner_review_audit (
  id TEXT PRIMARY KEY,
  accommodation_id TEXT NOT NULL,
  previous_status TEXT NOT NULL,
  next_status TEXT NOT NULL,
  review_note TEXT,
  reviewed_at TEXT NOT NULL,
  FOREIGN KEY (accommodation_id) REFERENCES accommodations(id)
);

CREATE TABLE IF NOT EXISTS inaccuracy_reports (
  id TEXT PRIMARY KEY,
  stay_id TEXT NOT NULL,
  stay_name TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'logged_for_review',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_journeys (
  id TEXT PRIMARY KEY,
  destination_id TEXT NOT NULL,
  stay_id TEXT,
  profile_json TEXT NOT NULL,
  cost_breakdown_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
