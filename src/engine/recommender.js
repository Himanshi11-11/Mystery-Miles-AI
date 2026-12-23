import { DESTINATIONS, MONTH_OPTIONS } from '../data/destinations.js';
import {
  calculateTripCostBreakdown,
  evaluateDestinationAccommodations
} from './budgetCalculator.js';

/**
 * Configurable weights for preference scoring.
 * Hard constraints (budget strictness, critical accessibility, transit sanity)
 * are evaluated BEFORE weighted scoring and cannot be overridden by high preference scores.
 */
export const DEFAULT_RANKING_WEIGHTS = {
  interestMatch: 0.34,
  budgetFit: 0.22,
  seasonSuitability: 0.16,
  paceAndCrowdFit: 0.14,
  accommodationFit: 0.14
};

function resolveMonthsFromTiming(profile) {
  if (profile.preferredMonth && profile.preferredMonth !== 'any') {
    return [profile.preferredMonth];
  }
  if (profile.preferredSeason && profile.preferredSeason !== 'any') {
    return MONTH_OPTIONS.filter((m) => m.season === profile.preferredSeason).map((m) => m.id);
  }
  return [];
}

function evaluateSeasonSuitability(destination, profile) {
  const months = resolveMonthsFromTiming(profile);
  if (months.length === 0) {
    return {
      score: 75,
      tier: 'flexible_timing',
      label: `Best Window: ${destination.seasonProfile.bestWindowLabel}`,
      uncertaintyNote: destination.seasonProfile.uncertaintyNote
    };
  }

  const scores = months.map((m) => {
    if (destination.seasonProfile.peakMonths.includes(m)) return 100;
    if (destination.seasonProfile.shoulderMonths.includes(m)) return 70;
    return 32;
  });
  const avg = Math.round(scores.reduce((acc, s) => acc + s, 0) / scores.length);

  let tier = 'off_peak';
  let label = `Off-peak for selected timing (best: ${destination.seasonProfile.bestWindowLabel})`;
  if (avg >= 85) {
    tier = 'peak';
    label = `Peak suitability (${destination.seasonProfile.bestWindowLabel})`;
  } else if (avg >= 60) {
    tier = 'shoulder';
    label = `Shoulder season match (best: ${destination.seasonProfile.bestWindowLabel})`;
  }

  return {
    score: avg,
    tier,
    label,
    uncertaintyNote: destination.seasonProfile.uncertaintyNote
  };
}

function evaluateHardConstraints(destination, profile, evaluatedStays, costBreakdown) {
  const failures = [];
  const budgetINR = Number(profile.budgetINR) || 0;
  const strict = profile.budgetStrictness !== 'flexible';

  // 1. Strict vs Flexible budget cap (hard constraint)
  if (strict && costBreakdown.totalINR > budgetINR) {
    const gap = costBreakdown.totalINR - budgetINR;
    failures.push({
      type: 'budget_exceeded',
      message: `Estimated total (₹${costBreakdown.totalINR.toLocaleString('en-IN')}) exceeds your strict cap by ₹${gap.toLocaleString('en-IN')}.`
    });
  } else if (!strict && costBreakdown.totalINR > budgetINR * 1.15) {
    const gap = costBreakdown.totalINR - Math.round(budgetINR * 1.15);
    failures.push({
      type: 'budget_stretch_exceeded',
      message: `Even with a 15% flexible buffer, estimated cost is ₹${gap.toLocaleString('en-IN')} above limit.`
    });
  }

  // 2. Accessibility hard constraints
  const requiredAccess = profile.accessibility || [];
  if (requiredAccess.includes('step_free') && !destination.accessibility.stepFreeFriendly) {
    failures.push({
      type: 'accessibility',
      message: 'Terrain and local infrastructure are not step-free / wheelchair friendly.'
    });
  }
  if (requiredAccess.includes('minimal_trekking') && !destination.accessibility.minimalTrekkingOption) {
    failures.push({
      type: 'accessibility',
      message: 'Primary experiences involve steep trails or uneven trekking routes.'
    });
  }
  if (requiredAccess.includes('medical_nearby') && !destination.accessibility.medicalNearby) {
    failures.push({
      type: 'accessibility',
      message: 'Limited nearby tertiary medical facilities.'
    });
  }
  if (requiredAccess.length > 0 && evaluatedStays.every((s) => !s.accessibilityOk)) {
    failures.push({
      type: 'accommodation_accessibility',
      message: 'No sample accommodation listing here satisfies all selected accessibility filters.'
    });
  }

  // 3. Practical duration vs transit hours check
  const durationDays = Number(profile.durationDays) || 4;
  const oneWayHours = costBreakdown.transportInfo.primary.oneWayHours;
  if (durationDays <= 2 && oneWayHours > 11) {
    failures.push({
      type: 'transit_impractical',
      message: `~${oneWayHours}h one-way transit is impractical for a ${durationDays}-day trip.`
    });
  }

  return failures;
}

function scoreDestination(destination, profile, evaluatedStays, costBreakdown, seasonEval, weights) {
  const userInterests = profile.interests || [];

  // 1. Interest match (0 - 100)
  let interestScore = 72;
  const matchedInterests = [];
  if (userInterests.length > 0) {
    userInterests.forEach((interest) => {
      if (destination.interests.includes(interest)) {
        matchedInterests.push(interest);
      }
    });
    const ratio = matchedInterests.length / userInterests.length;
    interestScore = Math.round(25 + ratio * 75);
  }

  // 2. Budget fit (0 - 100): rewards healthy headroom without leaving budget massively underused
  const budgetINR = Math.max(1, profile.budgetINR || 1);
  const ratioToBudget = costBreakdown.totalINR / budgetINR;
  let budgetScore = 80;
  if (ratioToBudget <= 0.85) {
    budgetScore = 96;
  } else if (ratioToBudget <= 1.0) {
    budgetScore = 88;
  } else {
    budgetScore = 62; // flexible +15% stretch zone
  }

  // 3. Season suitability (0 - 100)
  const seasonScore = seasonEval.score;

  // 4. Pace, Crowd & Companion fit (0 - 100)
  let paceCrowdScore = 50;
  const paceMatch = destination.idealPace.includes(profile.pace || 'balanced');
  if (paceMatch) paceCrowdScore += 25;

  const userCrowd = profile.crowdPreference || 'moderate';
  if (destination.crowdLevel === userCrowd) {
    paceCrowdScore += 18;
  } else if (
    (destination.crowdLevel === 'moderate' && (userCrowd === 'quiet' || userCrowd === 'lively')) ||
    (userCrowd === 'moderate')
  ) {
    paceCrowdScore += 9;
  }

  if (destination.companions.includes(profile.companions || 'solo')) {
    paceCrowdScore += 7;
  }
  paceCrowdScore = Math.min(100, paceCrowdScore);

  // 5. Accommodation fit (0 - 100)
  const topStay = evaluatedStays[0];
  const accommodationScore = topStay ? topStay.fitScore : 50;

  const weightedTotal = Math.round(
    interestScore * weights.interestMatch +
      budgetScore * weights.budgetFit +
      seasonScore * weights.seasonSuitability +
      paceCrowdScore * weights.paceAndCrowdFit +
      accommodationScore * weights.accommodationFit
  );

  // Human-readable match explanations
  const matchReasons = [];
  if (matchedInterests.length > 0) {
    matchReasons.push(
      `Aligned with ${matchedInterests.length} of your interests (${matchedInterests.map((i) => i.replace('_', ' ')).join(', ')})`
    );
  } else {
    matchReasons.push(`Balanced scenic & cultural profile for a ${profile.durationDays || 4}-day trip`);
  }

  if (costBreakdown.budgetStatus === 'within_budget') {
    matchReasons.push(
      `Fits comfortably inside your budget with ₹${Math.abs(costBreakdown.differenceINR).toLocaleString('en-IN')} headroom`
    );
  } else {
    matchReasons.push('Fits within your flexible +15% budget stretch allowance');
  }

  if (paceMatch) {
    matchReasons.push(`Naturally supports a ${profile.pace || 'balanced'} pace and ${destination.crowdLevel} atmosphere`);
  }

  if (topStay) {
    matchReasons.push(`Pairs well with ${topStay.name} (${topStay.type.replace('_', ' ')})`);
  }

  return {
    totalScore: weightedTotal,
    factorScores: {
      interestMatch: interestScore,
      budgetFit: budgetScore,
      seasonSuitability: seasonScore,
      paceAndCrowdFit: paceCrowdScore,
      accommodationFit: accommodationScore
    },
    matchedInterests,
    matchReasons
  };
}

/**
 * Main recommendation entry point.
 * `extraListings` may include partner listings whose status is `approved` in the local demo workflow;
 * `pending`, `rejected`, and `suspended` listings are automatically excluded from traveller discovery.
 */
export function recommendDestinations(
  profile,
  weights = DEFAULT_RANKING_WEIGHTS,
  extraListings = []
) {
  const feasible = [];
  const excluded = [];
  const eligiblePartnerListings = extraListings.filter((l) => l.listingStatus === 'approved');

  for (const destination of DESTINATIONS) {
    const evaluatedStays = evaluateDestinationAccommodations(
      destination.id,
      profile,
      {},
      eligiblePartnerListings
    );

    // Pick lowest-cost accessible stay when strict budget needs maximum feasibility,
    // or best-fitting accessible stay if it stays within budget.
    const accessibleStays = evaluatedStays.filter((s) => s.accessibilityOk && s.capacityOk);
    const candidateStays = accessibleStays.length > 0 ? accessibleStays : evaluatedStays;

    let chosenStay = candidateStays[0];
    let costBreakdown = calculateTripCostBreakdown(
      destination,
      profile,
      chosenStay,
      eligiblePartnerListings
    );

    // If top-scoring stay exceeds strict budget, try cheapest accessible stay in this destination
    const budgetCap =
      profile.budgetStrictness === 'flexible'
        ? (profile.budgetINR || 0) * 1.15
        : (profile.budgetINR || 0);

    if (costBreakdown.totalINR > budgetCap && candidateStays.length > 1) {
      const cheaperStays = [...candidateStays].sort(
        (a, b) => a.stayCost.totalStayCostINR - b.stayCost.totalStayCostINR
      );
      for (const stay of cheaperStays) {
        const altBreakdown = calculateTripCostBreakdown(
          destination,
          profile,
          stay,
          eligiblePartnerListings
        );
        if (altBreakdown.totalINR <= budgetCap) {
          chosenStay = stay;
          costBreakdown = altBreakdown;
          break;
        }
      }
    }

    const hardFailures = evaluateHardConstraints(destination, profile, evaluatedStays, costBreakdown);
    const seasonEval = evaluateSeasonSuitability(destination, profile);

    if (hardFailures.length > 0) {
      excluded.push({
        destination,
        costBreakdown,
        failures: hardFailures
      });
      continue;
    }

    const scoring = scoreDestination(
      destination,
      profile,
      evaluatedStays,
      costBreakdown,
      seasonEval,
      weights
    );

    feasible.push({
      destination,
      scoring,
      seasonEval,
      costBreakdown,
      accommodations: evaluatedStays,
      recommendedStay: chosenStay
    });
  }

  feasible.sort((a, b) => {
    if (b.scoring.totalScore !== a.scoring.totalScore) {
      return b.scoring.totalScore - a.scoring.totalScore;
    }
    return a.costBreakdown.totalINR - b.costBreakdown.totalINR;
  });

  return {
    primaryMatch: feasible[0] || null,
    alternatives: feasible.slice(1, 5),
    allFeasible: feasible,
    excluded,
    weightsUsed: weights,
    generatedAtNote: 'Deterministic ranking using curated sample dataset & transparent illustrative pricing.'
  };
}
