# Mystery Miles — Person-First Travel Discovery Prototype

**Tagline:** *Your Personality. Your Budget. Your Next Adventure.*

Mystery Miles is a person-first travel discovery and journey-planning web application prototype built with zero external dependencies (HTML5, CSS3, and modular ES Modules).

## Core Flow

`Person → Budget → Preferences → Destination Reveal → Partner Stays → Personalized Journey → Travel Community`

1. **Budget First (Ask Before Revealing):** Collects total trip budget (`INR`, `USD`, `EUR`), travellers, trip duration, transport inclusion, and strict vs. flexible (+15%) mode before revealing any destination.
2. **Preferences & Timing:** Captures interests, travel pace, accommodation style, dietary requirements, crowd preference, companions, accessibility needs, travel season/month, and origin city.
3. **Modular Recommendation Engine:** Evaluates hard constraints (strict budget caps, accessibility, transit practicality) separately from weighted preference scoring.
4. **Mystery Reveal & Hotel Integration:** Displays ranked destination matches, transparent factor scores, seasonality uncertainty notes, 5-part cost breakdowns (`Transport + Accommodation + Food + Activities + Miscellaneous`), filterable sample stays, and category comparisons.
5. **Personalized Journey Planner:** Generates a pace-adapted day-by-day itinerary, transport options, dietary notes, and cost-saving tips.
6. **Hotel Partner Portal & Community Architecture:** Includes a prototype partner registration form, listing lifecycle (`pending`, `approved`, `rejected`, `suspended`), non-live `AvailabilityProvider` boundary, and placeholders for future modules (`Travel Tribe`, `Local Connect`, `Guide Selection & Reviews`, `Group Sync`).

## Running Locally

### With Python + SQLite Backend (Recommended)
From the project root:

```bash
python3 backend/server.py
```

This initializes `backend/mystery_miles.db`, seeds the 10 destinations and 26 sample stays, and serves both the frontend and REST API (`/api/health`, `/api/discover`, `/api/partners/listings`, `/api/reports`, `/api/journeys`) on `http://127.0.0.1:8123/`.

### Static Frontend Only
```bash
python3 -m http.server 8123 --bind 127.0.0.1
```

Then open:
- App: `http://127.0.0.1:8123/`
- Frontend Engine Tests: `http://127.0.0.1:8123/tests/engine-tests.html`
- Backend Tests: `python3 -m unittest backend/test_api.py -v`

## Prototype Disclaimer

All destinations, stay listings, prices, distances, and availability statuses are **illustrative sample data** stored locally in the browser session (`sessionStorage`). No live booking, payment, authentication, or external API integrations are active.
