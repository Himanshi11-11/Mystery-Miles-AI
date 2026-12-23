/**
 * Future Hotel Business & Revenue Model Architecture.
 *
 * Defines transparent, non-transactional architecture metadata for future monetization.
 * No payment processing, billing, or commission earning is active in this prototype.
 */

export const REVENUE_MODEL_BLUEPRINT = {
  prototypeMode: true,
  activeBilling: false,
  disclaimer:
    'Architectural blueprint only. No payments, subscriptions, or booking commissions are processed or earned in this prototype.',
  models: [
    {
      id: 'authorized_commission',
      title: 'Commission on Authorized Bookings',
      description:
        'Future referral or booking commission earned only when a traveller completes a confirmed stay through an authorized channel-manager or partner integration.',
      guardrail: 'Must never hide cheaper budget-compliant stays from travellers.'
    },
    {
      id: 'partner_subscription',
      title: 'Partner Listing Tiers / Subscriptions',
      description:
        'Optional seasonal tools for verified homestays, hostels, and boutique hotels (analytics, multi-room calendars, eco-certification badges).',
      guardrail: 'Verification and safety compliance cannot be bought.'
    },
    {
      id: 'sponsored_placement',
      title: 'Clearly Labelled Sponsored Placements',
      description:
        'Optional promoted visibility for participating properties within a destination.',
      guardrail:
        'Strictly labelled "Sponsored" in UI and NEVER allowed to override a user’s strict budget or accessibility constraints.'
    },
    {
      id: 'qualified_enquiries',
      title: 'Qualified Traveller Enquiries',
      description:
        'Pre-qualified enquiries matched to stays that already satisfy group size, dates, accessibility, and budget guardrails.',
      guardrail: 'User contact details shared only with explicit traveller consent.'
    }
  ]
};
