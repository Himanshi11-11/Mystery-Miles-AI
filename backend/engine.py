"""Backend recommendation and budget calculation engine for Mystery Miles."""

import math

ORIGIN_REGIONS = {
    "delhi": ("Delhi NCR", "north"),
    "mumbai": ("Mumbai", "west"),
    "bengaluru": ("Bengaluru", "south"),
    "chennai": ("Chennai", "south"),
    "kolkata": ("Kolkata", "east"),
    "hyderabad": ("Hyderabad", "south_central"),
    "pune": ("Pune", "west"),
    "jaipur": ("Jaipur", "north"),
    "kochi": ("Kochi", "south"),
    "other": ("Other Indian City", "pan_india"),
}

SEASON_TO_MONTHS = {
    "winter": ["dec", "jan", "feb"],
    "spring": ["mar"],
    "summer": ["apr", "may"],
    "monsoon": ["jun", "jul", "aug", "sep"],
    "autumn": ["oct", "nov"],
}

DEFAULT_WEIGHTS = {
    "interestMatch": 0.34,
    "budgetFit": 0.22,
    "seasonSuitability": 0.16,
    "paceAndCrowdFit": 0.14,
    "accommodationFit": 0.14,
}


def estimate_stay_cost(stay, travellers, duration_days):
    nights = max(1, (duration_days or 3) - 1)
    count = max(1, travellers or 1)
    units_needed = (
        count
        if stay["pricingUnit"] == "per_bed_night"
        else math.ceil(count / max(1, stay.get("maxGuestsPerUnit", 2)))
    )
    nightly_group = stay["illustrativeNightlyRate"] * units_needed
    total_stay = nightly_group * nights
    return {
        "nights": nights,
        "unitsNeeded": units_needed,
        "unitLabel": (
            ("bed" if units_needed == 1 else "beds")
            if stay["pricingUnit"] == "per_bed_night"
            else ("room" if units_needed == 1 else "rooms")
        ),
        "nightlyPerUnitINR": stay["illustrativeNightlyRate"],
        "nightlyGroupCostINR": nightly_group,
        "totalStayCostINR": total_stay,
    }


def calculate_non_stay_costs(destination, profile):
    travellers = max(1, int(profile.get("travellers", 1) or 1))
    duration_days = max(2, int(profile.get("durationDays", 4) or 4))
    comfort = profile.get("comfortLevel", "comfortable")
    include_transport = profile.get("includeTransport", True) is not False

    origin_label, region = ORIGIN_REGIONS.get(
        profile.get("originCity", "other"), ("Other Indian City", "pan_india")
    )
    matrix = destination["transportByRegion"].get(
        region, destination["transportByRegion"]["pan_india"]
    )
    transport_group = matrix["roundTripPerPersonINR"] * travellers
    transport_inr = transport_group if include_transport else 0

    daily_costs = destination["dailyCostsPerPersonINR"]
    daily_food = daily_costs["food"].get(comfort, daily_costs["food"]["comfortable"])
    daily_act = daily_costs["activities"].get(comfort, daily_costs["activities"]["comfortable"])
    daily_misc = daily_costs["misc"].get(comfort, daily_costs["misc"]["comfortable"])

    pace = profile.get("pace", "balanced")
    pace_mult = 1.15 if pace == "packed" else (0.85 if pace == "relaxed" else 1.0)

    food_inr = round(daily_food * travellers * duration_days)
    activities_inr = round(daily_act * pace_mult * travellers * max(1, duration_days - 0.5))
    misc_inr = round(daily_misc * travellers * duration_days)

    return {
        "originLabel": origin_label,
        "oneWayHours": matrix["oneWayHours"],
        "transportINR": transport_inr,
        "excludedTransportReferenceINR": 0 if include_transport else transport_group,
        "foodINR": food_inr,
        "activitiesINR": activities_inr,
        "miscellaneousINR": misc_inr,
        "nonStayTotalINR": transport_inr + food_inr + activities_inr + misc_inr,
    }


def evaluate_stays_for_destination(destination, stays, profile):
    travellers = max(1, int(profile.get("travellers", 1) or 1))
    duration_days = max(2, int(profile.get("durationDays", 4) or 4))
    req_access = profile.get("accessibility") or []
    pref_type = profile.get("accommodationPreference", "any")
    companion = profile.get("companions", "solo")
    budget_inr = float(profile.get("budgetINR", 0) or 0)
    strict = profile.get("budgetStrictness", "strict") != "flexible"
    budget_cap = budget_inr if strict else round(budget_inr * 1.15)

    non_stay = calculate_non_stay_costs(destination, profile)
    eligible_stays = [
        s for s in stays if s["listingStatus"] in ("sample", "approved")
    ]

    evaluated = []
    for stay in eligible_stays:
        stay_cost = estimate_stay_cost(stay, travellers, duration_days)
        projected_total = non_stay["nonStayTotalINR"] + stay_cost["totalStayCostINR"]
        max_group_cap = (
            12
            if stay["pricingUnit"] == "per_bed_night"
            else max(1, stay.get("maxGuestsPerUnit", 2)) * 4
        )
        capacity_ok = travellers <= max_group_cap
        missing_access = [r for r in req_access if r not in stay["accessibilityFeatures"]]
        access_ok = len(missing_access) == 0
        within_budget = projected_total <= budget_cap

        fit_score = 55
        if pref_type == "any" or stay["type"] == pref_type:
            fit_score += 10 if pref_type == "any" else 22
        if companion in stay["suitableFor"]:
            fit_score += 12
        if access_ok and req_access:
            fit_score += 8
        elif not access_ok:
            fit_score -= 30

        evaluated.append(
            {
                **stay,
                "stayCost": stay_cost,
                "capacityOk": capacity_ok,
                "accessibilityOk": access_ok,
                "withinTripBudget": within_budget,
                "projectedTripCostINR": projected_total,
                "fitScore": max(0, min(100, fit_score)),
            }
        )

    evaluated.sort(
        key=lambda s: (
            0 if s["withinTripBudget"] else 1,
            0 if s["accessibilityOk"] else 1,
            -s["fitScore"],
            s["stayCost"]["totalStayCostINR"],
        )
    )
    return evaluated, non_stay


def recommend_from_db(destinations, all_stays, profile, weights=None):
    w = weights or DEFAULT_WEIGHTS
    budget_inr = float(profile.get("budgetINR", 0) or 0)
    strict = profile.get("budgetStrictness", "strict") != "flexible"
    budget_cap = budget_inr if strict else budget_inr * 1.15
    duration_days = int(profile.get("durationDays", 4) or 4)
    req_access = profile.get("accessibility") or []
    user_interests = profile.get("interests") or []
    pref_month = profile.get("preferredMonth", "any")
    pref_season = profile.get("preferredSeason", "any")

    months = (
        [pref_month]
        if pref_month and pref_month != "any"
        else SEASON_TO_MONTHS.get(pref_season, [])
    )

    feasible = []
    excluded = []

    for dest in destinations:
        dest_stays = [s for s in all_stays if s["destinationId"] == dest["id"]]
        evaluated_stays, non_stay = evaluate_stays_for_destination(dest, dest_stays, profile)

        accessible_stays = [
            s for s in evaluated_stays if s["accessibilityOk"] and s["capacityOk"]
        ]
        candidates = accessible_stays or evaluated_stays
        chosen_stay = candidates[0] if candidates else None

        if chosen_stay:
            total_inr = non_stay["nonStayTotalINR"] + chosen_stay["stayCost"]["totalStayCostINR"]
            if total_inr > budget_cap and len(candidates) > 1:
                for alt in sorted(candidates, key=lambda x: x["stayCost"]["totalStayCostINR"]):
                    alt_total = non_stay["nonStayTotalINR"] + alt["stayCost"]["totalStayCostINR"]
                    if alt_total <= budget_cap:
                        chosen_stay = alt
                        total_inr = alt_total
                        break
        else:
            total_inr = non_stay["nonStayTotalINR"]

        failures = []
        if total_inr > budget_cap:
            failures.append(
                {
                    "type": "budget_exceeded" if strict else "budget_stretch_exceeded",
                    "message": f"Estimated total (₹{total_inr:,}) exceeds cap (₹{int(budget_cap):,}).",
                }
            )
        if "step_free" in req_access and not dest["accessibility"].get("stepFreeFriendly"):
            failures.append({"type": "accessibility", "message": "Not step-free friendly."})
        if "minimal_trekking" in req_access and not dest["accessibility"].get("minimalTrekkingOption"):
            failures.append({"type": "accessibility", "message": "Requires steeper trails."})
        if "medical_nearby" in req_access and not dest["accessibility"].get("medicalNearby"):
            failures.append({"type": "accessibility", "message": "Limited nearby medical facilities."})
        if req_access and not any(s["accessibilityOk"] for s in evaluated_stays):
            failures.append({"type": "accommodation_accessibility", "message": "No accessible stay available."})
        if duration_days <= 2 and non_stay["oneWayHours"] > 11:
            failures.append(
                {
                    "type": "transit_impractical",
                    "message": f"~{non_stay['oneWayHours']}h transit is impractical for {duration_days} days.",
                }
            )

        if failures:
            excluded.append({"destinationId": dest["id"], "name": dest["name"], "failures": failures})
            continue

        # Season score
        if not months:
            season_score = 75
        else:
            sp = dest["seasonProfile"]
            scores = [
                100 if m in sp["peakMonths"] else (70 if m in sp["shoulderMonths"] else 32)
                for m in months
            ]
            season_score = round(sum(scores) / len(scores))

        # Interest score
        if user_interests:
            matched = [i for i in user_interests if i in dest["interests"]]
            interest_score = round(25 + (len(matched) / len(user_interests)) * 75)
        else:
            interest_score = 72

        ratio = total_inr / max(1, budget_inr)
        budget_score = 96 if ratio <= 0.85 else (88 if ratio <= 1.0 else 62)

        pace_crowd_score = 50
        if profile.get("pace", "balanced") in dest["idealPace"]:
            pace_crowd_score += 25
        user_crowd = profile.get("crowdPreference", "moderate")
        if dest["crowdLevel"] == user_crowd:
            pace_crowd_score += 18
        elif dest["crowdLevel"] == "moderate" or user_crowd == "moderate":
            pace_crowd_score += 9
        if profile.get("companions", "solo") in dest["companions"]:
            pace_crowd_score += 7
        pace_crowd_score = min(100, pace_crowd_score)

        acc_score = chosen_stay["fitScore"] if chosen_stay else 50
        total_score = round(
            interest_score * w["interestMatch"]
            + budget_score * w["budgetFit"]
            + season_score * w["seasonSuitability"]
            + pace_crowd_score * w["paceAndCrowdFit"]
            + acc_score * w["accommodationFit"]
        )

        feasible.append(
            {
                "destinationId": dest["id"],
                "name": dest["name"],
                "state": dest["state"],
                "totalScore": total_score,
                "totalINR": total_inr,
                "accommodationINR": chosen_stay["stayCost"]["totalStayCostINR"] if chosen_stay else 0,
                "transportINR": non_stay["transportINR"],
                "foodINR": non_stay["foodINR"],
                "activitiesINR": non_stay["activitiesINR"],
                "miscellaneousINR": non_stay["miscellaneousINR"],
                "recommendedStayId": chosen_stay["id"] if chosen_stay else None,
            }
        )

    feasible.sort(key=lambda r: (-r["totalScore"], r["totalINR"]))
    return {
        "primaryMatch": feasible[0] if feasible else None,
        "alternatives": feasible[1:5],
        "allFeasible": feasible,
        "excluded": excluded,
    }
