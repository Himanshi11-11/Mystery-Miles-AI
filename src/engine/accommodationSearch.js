/**
 * Accommodation search, filtering, and category comparison module.
 * Kept separate from stay-cost math and hotel scoring per modular architecture.
 */

import { ACCOMMODATIONS, ACCOMMODATION_TYPE_LABELS } from '../data/accommodations.js';

/**
 * Retrieve active listings for a destination from built-in sample data
 * plus any local partner-submitted prototype listings that are visible (approved/sample/optional pending).
 */
export function getDestinationListings(destinationId, extraListings = []) {
  const combined = [...ACCOMMODATIONS, ...extraListings];
  return combined.filter(
    (s) =>
      s.destinationId === destinationId &&
      s.listingStatus !== 'rejected' &&
      s.listingStatus !== 'suspended'
  );
}

/**
 * Apply UI search filters (type, nightly price ceiling, amenity, capacity, accessibility, budget fit).
 */
export function applyStayFilters(evaluatedStays, filters = {}) {
  return evaluatedStays.map((stay) => {
    const typeFilterOk = !filters.type || filters.type === 'all' || stay.type === filters.type;
    const maxNightlyFilterOk =
      !filters.maxNightlyINR || stay.illustrativeNightlyRate <= Number(filters.maxNightlyINR);
    const amenityFilterOk =
      !filters.amenity ||
      filters.amenity === 'all' ||
      stay.amenities.some((a) => a.toLowerCase().includes(filters.amenity.toLowerCase()));
    const accessFilterOk =
      !filters.accessibility ||
      filters.accessibility === 'all' ||
      stay.accessibilityFeatures.includes(filters.accessibility);
    const guestCapFilterOk =
      !filters.minCapacity ||
      stay.pricingUnit === 'per_bed_night' ||
      stay.maxGuestsPerUnit >= Number(filters.minCapacity);
    const budgetFilterOk = !filters.withinBudgetOnly || stay.withinTripBudget;

    return {
      ...stay,
      passesUIFilters:
        typeFilterOk &&
        maxNightlyFilterOk &&
        amenityFilterOk &&
        accessFilterOk &&
        guestCapFilterOk &&
        budgetFilterOk
    };
  });
}

/**
 * Summarize the lowest-cost illustrative option per accommodation category
 * so travellers can compare cheaper categories side by side.
 */
export function summarizeStayCategories(evaluatedStays) {
  const byType = new Map();

  for (const stay of evaluatedStays) {
    const existing = byType.get(stay.type);
    if (!existing || stay.stayCost.totalStayCostINR < existing.stayCost.totalStayCostINR) {
      byType.set(stay.type, stay);
    }
  }

  return Array.from(byType.entries())
    .map(([type, stay]) => ({
      type,
      typeLabel: ACCOMMODATION_TYPE_LABELS[type] || type,
      cheapestStay: stay
    }))
    .sort((a, b) => a.cheapestStay.stayCost.totalStayCostINR - b.cheapestStay.stayCost.totalStayCostINR);
}
