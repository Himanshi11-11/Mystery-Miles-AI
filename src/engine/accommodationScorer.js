/**
 * Hotel / accommodation preference & budget-fit scoring module.
 */

import { ACCOMMODATION_TYPE_LABELS } from '../data/accommodations.js';

export function scoreAccommodationOption(stay, stayCost, projectedTripCostINR, profile) {
  const travellers = Math.max(1, profile.travellers || 1);
  const requiredAccess = profile.accessibility || [];
  const preferredType = profile.accommodationPreference || 'any';
  const companion = profile.companions || 'solo';
  const budgetINR = Number(profile.budgetINR) || 0;
  const strict = profile.budgetStrictness !== 'flexible';
  const budgetCapINR = strict ? budgetINR : Math.round(budgetINR * 1.15);

  const maxGroupCapacity =
    stay.pricingUnit === 'per_bed_night' ? 12 : (stay.maxGuestsPerUnit || 2) * 4;
  const capacityOk = travellers <= maxGroupCapacity;

  const missingAccess = requiredAccess.filter(
    (req) => !stay.accessibilityFeatures.includes(req)
  );
  const accessibilityOk = missingAccess.length === 0;

  const withinTripBudget = projectedTripCostINR <= budgetCapINR;
  const budgetGapINR = Math.max(0, projectedTripCostINR - budgetCapINR);

  let fitScore = 55;
  const reasons = [];

  if (preferredType === 'any' || stay.type === preferredType) {
    fitScore += preferredType === 'any' ? 10 : 22;
    if (preferredType !== 'any') {
      reasons.push(`Matches your ${ACCOMMODATION_TYPE_LABELS[stay.type]} preference`);
    }
  }

  if (stay.suitableFor.includes(companion)) {
    fitScore += 12;
    reasons.push(`Well-suited for ${companion.replace('_', ' ')} travellers`);
  }

  if (stay.listingStatus === 'approved') {
    fitScore += 3;
  }

  if (accessibilityOk && requiredAccess.length > 0) {
    fitScore += 8;
    reasons.push('Supports your selected accessibility needs');
  } else if (!accessibilityOk) {
    fitScore -= 30;
    reasons.push(`Missing requested accessibility: ${missingAccess.join(', ').replaceAll('_', ' ')}`);
  }

  let budgetNote = `Fits within your ${strict ? 'strict' : 'flexible (+15%)'} trip budget`;
  if (!withinTripBudget) {
    budgetNote = `Exceeds ${strict ? 'strict' : 'flexible (+15%)'} trip budget by ₹${budgetGapINR.toLocaleString('en-IN')}`;
  } else if (projectedTripCostINR > budgetINR) {
    budgetNote = 'Fits only within your +15% flexible stretch allowance';
  }

  if (reasons.length === 0) {
    reasons.push(`Balanced ${ACCOMMODATION_TYPE_LABELS[stay.type].toLowerCase()} option in ${stay.locationArea}`);
  }

  return {
    capacityOk,
    accessibilityOk,
    missingAccess,
    withinTripBudget,
    budgetGapINR,
    budgetNote,
    projectedTripCostINR,
    fitScore: Math.max(0, Math.min(100, fitScore)),
    matchReasons: reasons
  };
}
