/**
 * Listing Management & Verification Workflow Module.
 *
 * Enforces strict verification boundaries:
 * - Newly submitted partner properties ALWAYS enter with `listingStatus: 'pending'`.
 * - Sample listings are NEVER elevated to verified hotel partners.
 * - Supports editing, admin review status transitions (pending/approved/rejected/suspended),
 *   ownership authorization checklists, and inaccuracy reporting.
 */

export const VALID_REVIEW_STATUSES = ['pending', 'approved', 'rejected', 'suspended'];

export function validatePartnerSubmission(input) {
  const errors = [];
  if (!input.name || input.name.trim().length < 3) {
    errors.push('Property name must be at least 3 characters.');
  }
  if (!input.contactName || input.contactName.trim().length < 2) {
    errors.push('Contact person name is required.');
  }
  if (!input.contactDetails || input.contactDetails.trim().length < 5) {
    errors.push('Business contact email or phone is required.');
  }
  if (!input.destinationId) {
    errors.push('Please select a destination.');
  }
  if (!input.locationArea || input.locationArea.trim().length < 2) {
    errors.push('Neighborhood / general location is required.');
  }
  const nightly = Number(input.illustrativeNightlyRate);
  if (!Number.isFinite(nightly) || nightly < 250) {
    errors.push('Indicative nightly price must be at least ₹250.');
  }
  const capacity = Number(input.maxGuestsPerUnit);
  if (!Number.isFinite(capacity) || capacity < 1 || capacity > 12) {
    errors.push('Guest capacity per unit must be between 1 and 12.');
  }
  return errors;
}

export function createPartnerListingDraft(input) {
  const id = `partner_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const amenities = Array.isArray(input.amenities) && input.amenities.length > 0
    ? input.amenities
    : ['Wi-Fi'];
  const accessibilityFeatures = Array.isArray(input.accessibilityFeatures)
    ? input.accessibilityFeatures
    : [];

  return {
    id,
    destinationId: input.destinationId,
    name: input.name.trim(),
    type: input.type || 'homestay',
    locationArea: input.locationArea.trim(),
    illustrativeNightlyRate: Math.round(Number(input.illustrativeNightlyRate)),
    pricingUnit: input.type === 'hostel' && input.pricingUnit === 'per_bed_night'
      ? 'per_bed_night'
      : (input.pricingUnit || 'per_room_night'),
    roomTypeLabel: (input.roomTypeLabel || 'Standard Guest Room').trim(),
    maxGuestsPerUnit: Math.round(Number(input.maxGuestsPerUnit) || 2),
    amenities,
    suitableFor: Array.isArray(input.suitableFor) && input.suitableFor.length > 0
      ? input.suitableFor
      : ['solo', 'friends'],
    accessibilityFeatures,
    distanceToAttractions: input.distanceToAttractions
      ? `${input.distanceToAttractions.trim()} (partner-reported, unverified)`
      : null,
    policies: (input.policies || 'Standard check-in & cancellation policy to be verified').trim(),
    partnerSummary: (input.description || 'Partner-submitted property draft awaiting verification.').trim(),
    photoPlaceholders: input.photoNotes
      ? input.photoNotes.split(',').map((s) => s.trim()).filter(Boolean)
      : ['Exterior & Guest Room Photo Placeholder (Pending Upload)'],
    contactPerson: input.contactName.trim(),
    contactDetailsNotice: 'Stored locally in browser session only; production backend required for secure contact & KYC storage.',
    verificationDocPlan: (input.verificationDocNote || 'Business registration / property authorization document pending secure backend upload').trim(),
    // CRITICAL RULE: Never auto-verify on submission
    listingStatus: 'pending',
    ownershipVerified: false,
    ownershipStatus: 'pending_review',
    reviewNote: 'Awaiting administrative ownership & safety review.',
    demoAvailability: input.demoAvailability || 'Indicative seasonal availability (unverified)',
    hostNote: `Submitted by ${input.contactName.trim()} (Prototype draft)`
  };
}

export function updatePartnerListing(listings, listingId, patch) {
  return listings.map((item) => {
    if (item.id !== listingId) return item;
    return {
      ...item,
      ...patch,
      illustrativeNightlyRate:
        patch.illustrativeNightlyRate !== undefined
          ? Math.max(250, Math.round(Number(patch.illustrativeNightlyRate) || item.illustrativeNightlyRate))
          : item.illustrativeNightlyRate,
      maxGuestsPerUnit:
        patch.maxGuestsPerUnit !== undefined
          ? Math.max(1, Math.min(12, Math.round(Number(patch.maxGuestsPerUnit) || item.maxGuestsPerUnit)))
          : item.maxGuestsPerUnit
    };
  });
}

export function transitionListingStatus(listings, listingId, nextStatus, reviewNote = '', ownershipVerified = null) {
  if (!VALID_REVIEW_STATUSES.includes(nextStatus)) {
    return listings;
  }
  return listings.map((item) => {
    if (item.id !== listingId) return item;
    return {
      ...item,
      listingStatus: nextStatus,
      ownershipVerified: ownershipVerified !== null ? Boolean(ownershipVerified) : item.ownershipVerified,
      ownershipStatus:
        nextStatus === 'approved' && (ownershipVerified ?? item.ownershipVerified)
          ? 'demo_ownership_checked'
          : nextStatus === 'rejected'
            ? 'rejected'
            : 'pending_review',
      reviewNote: reviewNote || `Status updated to ${nextStatus} in prototype review workflow.`
    };
  });
}

export function createInaccuracyReport(stayId, stayName, reason) {
  return {
    id: `report_${Date.now()}`,
    stayId,
    stayName,
    reason: (reason || 'Price, accessibility, or location detail flagged for review').trim(),
    createdAt: new Date().toISOString().slice(0, 10),
    status: 'logged_for_review_prototype'
  };
}
