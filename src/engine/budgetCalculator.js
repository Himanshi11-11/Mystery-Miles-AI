import { CURRENCY_CONFIG, DESTINATIONS, ORIGIN_HUBS } from '../data/destinations.js';
import { applyStayFilters, getDestinationListings } from './accommodationSearch.js';
import { scoreAccommodationOption } from './accommodationScorer.js';

/**
 * Convert an INR amount into the user's selected display currency.
 */
export function convertFromINR(amountINR, currency = 'INR') {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR;
  return Math.round(amountINR * cfg.rateFromINR);
}

/**
 * Convert a user-entered budget in selected currency back into base INR.
 */
export function convertToINR(amount, currency = 'INR') {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR;
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount / cfg.rateFromINR);
}

/**
 * Format an INR amount in the user's chosen currency.
 */
export function formatMoney(amountINR, currency = 'INR') {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR;
  const converted = convertFromINR(amountINR, currency);
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return `${cfg.symbol}${converted.toLocaleString(locale)}`;
}

/**
 * Compute required units (beds or rooms) and total stay cost in INR.
 * Explicitly separates nightly unit cost from total stay cost.
 */
export function estimateStayCost(stay, travellers, durationDays) {
  const nights = Math.max(1, (durationDays || 3) - 1);
  const count = Math.max(1, travellers || 1);
  const unitsNeeded =
    stay.pricingUnit === 'per_bed_night'
      ? count
      : Math.ceil(count / Math.max(1, stay.maxGuestsPerUnit || 2));

  const nightlyGroupCostINR = stay.illustrativeNightlyRate * unitsNeeded;
  const totalStayCostINR = nightlyGroupCostINR * nights;

  return {
    nights,
    unitsNeeded,
    unitLabel:
      stay.pricingUnit === 'per_bed_night'
        ? unitsNeeded === 1
          ? 'bed'
          : 'beds'
        : unitsNeeded === 1
          ? 'room'
          : 'rooms',
    nightlyPerUnitINR: stay.illustrativeNightlyRate,
    nightlyGroupCostINR,
    totalStayCostINR
  };
}

export function getOriginHub(originCityId) {
  return ORIGIN_HUBS.find((h) => h.id === originCityId) || ORIGIN_HUBS[ORIGIN_HUBS.length - 1];
}

export function estimateTransportOptions(destination, originCityId, travellers = 1) {
  const hub = getOriginHub(originCityId);
  const matrix = destination.transportByRegion[hub.region] || destination.transportByRegion.pan_india;
  const count = Math.max(1, travellers || 1);

  const primary = {
    label: matrix.mode,
    perPersonINR: matrix.roundTripPerPersonINR,
    totalGroupINR: matrix.roundTripPerPersonINR * count,
    oneWayHours: matrix.oneWayHours,
    isPrimaryBudgetOption: true
  };

  const options = [primary];

  if (matrix.altFlightPerPersonINR) {
    options.push({
      label: 'Faster Flight + Local Transfer Option',
      perPersonINR: matrix.altFlightPerPersonINR,
      totalGroupINR: matrix.altFlightPerPersonINR * count,
      oneWayHours: matrix.altHours || 4.5,
      isPrimaryBudgetOption: false
    });
  } else if (matrix.altRailPerPersonINR) {
    options.push({
      label: 'Budget Rail / Bus Alternative',
      perPersonINR: matrix.altRailPerPersonINR,
      totalGroupINR: matrix.altRailPerPersonINR * count,
      oneWayHours: matrix.altRailHours || 24,
      isPrimaryBudgetOption: false
    });
  }

  return {
    originLabel: hub.label,
    primary,
    options
  };
}

/**
 * Compute non-accommodation destination trip components (Transport, Food, Activities, Miscellaneous).
 */
export function calculateNonStayTripCosts(destination, profile) {
  const travellers = Math.max(1, profile.travellers || 1);
  const durationDays = Math.max(2, profile.durationDays || 4);
  const comfort = profile.comfortLevel || 'comfortable';
  const includeTransport = profile.includeTransport !== false;

  const transportInfo = estimateTransportOptions(destination, profile.originCity, travellers);
  const transportINR = includeTransport ? transportInfo.primary.totalGroupINR : 0;

  const dailyFood =
    destination.dailyCostsPerPersonINR.food[comfort] ||
    destination.dailyCostsPerPersonINR.food.comfortable;
  const dailyAct =
    destination.dailyCostsPerPersonINR.activities[comfort] ||
    destination.dailyCostsPerPersonINR.activities.comfortable;
  const dailyMisc =
    destination.dailyCostsPerPersonINR.misc[comfort] ||
    destination.dailyCostsPerPersonINR.misc.comfortable;

  const paceMultiplier = profile.pace === 'packed' ? 1.15 : profile.pace === 'relaxed' ? 0.85 : 1.0;

  const foodINR = Math.round(dailyFood * travellers * durationDays);
  const activitiesINR = Math.round(dailyAct * paceMultiplier * travellers * Math.max(1, durationDays - 0.5));
  const miscellaneousINR = Math.round(dailyMisc * travellers * durationDays);

  return {
    transportINR,
    excludedTransportReferenceINR: includeTransport ? 0 : transportInfo.primary.totalGroupINR,
    foodINR,
    activitiesINR,
    miscellaneousINR,
    nonStayTotalINR: transportINR + foodINR + activitiesINR + miscellaneousINR,
    transportInfo
  };
}

/**
 * Evaluate, score, and filter accommodations for a destination given user constraints & UI filters.
 */
export function evaluateDestinationAccommodations(
  destinationId,
  profile,
  filters = {},
  extraListings = []
) {
  const destination = DESTINATIONS.find((d) => d.id === destinationId);
  const stays = getDestinationListings(destinationId, extraListings);
  const travellers = Math.max(1, profile.travellers || 1);
  const durationDays = Math.max(2, profile.durationDays || 4);

  const nonStay = destination
    ? calculateNonStayTripCosts(destination, profile)
    : { nonStayTotalINR: 0 };

  const evaluated = stays.map((stay) => {
    const stayCost = estimateStayCost(stay, travellers, durationDays);
    const projectedTripCostINR = nonStay.nonStayTotalINR + stayCost.totalStayCostINR;
    const scoreMeta = scoreAccommodationOption(stay, stayCost, projectedTripCostINR, profile);

    return {
      ...stay,
      stayCost,
      ...scoreMeta
    };
  });

  evaluated.sort((a, b) => {
    if (a.withinTripBudget !== b.withinTripBudget) return a.withinTripBudget ? -1 : 1;
    if (a.accessibilityOk !== b.accessibilityOk) return a.accessibilityOk ? -1 : 1;
    if (b.fitScore !== a.fitScore) return b.fitScore - a.fitScore;
    return a.stayCost.totalStayCostINR - b.stayCost.totalStayCostINR;
  });

  return applyStayFilters(evaluated, filters);
}

/**
 * Calculate full trip cost breakdown:
 * Estimated Total Trip Cost = Transport + Accommodation + Food + Activities + Miscellaneous Expenses.
 */
export function calculateTripCostBreakdown(
  destination,
  profile,
  selectedStay = null,
  extraListings = []
) {
  const travellers = Math.max(1, profile.travellers || 1);
  const durationDays = Math.max(2, profile.durationDays || 4);
  const nonStay = calculateNonStayTripCosts(destination, profile);

  let stayObj = selectedStay;
  if (!stayObj) {
    const evaluated = evaluateDestinationAccommodations(destination.id, profile, {}, extraListings);
    stayObj = evaluated[0];
  }
  const stayCost = stayObj
    ? estimateStayCost(stayObj, travellers, durationDays)
    : { totalStayCostINR: 0, nights: durationDays - 1 };
  const accommodationINR = stayCost.totalStayCostINR;

  const totalINR = nonStay.nonStayTotalINR + accommodationINR;
  const budgetINR = profile.budgetINR || 0;
  const differenceINR = budgetINR - totalINR;

  let budgetStatus = 'within_budget';
  if (totalINR > budgetINR) {
    budgetStatus =
      profile.budgetStrictness === 'flexible' && totalINR <= budgetINR * 1.15
        ? 'within_flexible_stretch'
        : 'over_budget';
  }

  return {
    transportINR: nonStay.transportINR,
    excludedTransportReferenceINR: nonStay.excludedTransportReferenceINR,
    accommodationINR,
    foodINR: nonStay.foodINR,
    activitiesINR: nonStay.activitiesINR,
    miscellaneousINR: nonStay.miscellaneousINR,
    totalINR,
    perPersonINR: Math.round(totalINR / travellers),
    budgetINR,
    differenceINR,
    budgetStatus,
    nights: stayCost.nights,
    transportInfo: nonStay.transportInfo,
    selectedStay: stayObj
  };
}
