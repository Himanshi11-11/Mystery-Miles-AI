/**
 * Verification & Availability Provider Interface.
 *
 * In the initial prototype, `LocalSampleAvailabilityProvider` serves illustrative
 * local responses without external API calls, credentials, or live room reservations.
 * Future phases can plug in authorized channel managers / partner APIs behind this boundary.
 */

export class AvailabilityProvider {
  // eslint-disable-next-line no-unused-vars
  checkIllustrativeAvailability(stay, timing = {}) {
    throw new Error('AvailabilityProvider.checkIllustrativeAvailability() must be implemented');
  }

  // eslint-disable-next-line no-unused-vars
  createDemoEnquiryPreview(stay, profile) {
    throw new Error('AvailabilityProvider.createDemoEnquiryPreview() must be implemented');
  }
}

export class LocalSampleAvailabilityProvider extends AvailabilityProvider {
  constructor() {
    super();
    this.providerName = 'LocalSampleAvailabilityProvider';
    this.isLiveConnected = false;
  }

  checkIllustrativeAvailability(stay, timing = {}) {
    return {
      provider: this.providerName,
      stayId: stay.id,
      stayName: stay.name,
      isLiveInventory: false,
      verifiedPrice: false,
      illustrativeRateINR: stay.illustrativeNightlyRate,
      availabilityStatus: stay.demoAvailability || 'Illustrative sample — live room status unavailable',
      requestedWindow: timing.startDate || timing.preferredMonth || 'Flexible dates',
      disclaimer:
        'No external inventory API is connected. Real-time room availability and confirmed tariffs require a live authorized partner integration.'
    };
  }

  createDemoEnquiryPreview(stay, profile) {
    return {
      mode: 'demonstration_only',
      isLiveBooking: false,
      reservationCreated: false,
      stayId: stay.id,
      stayName: stay.name,
      travellers: profile.travellers,
      nights: Math.max(1, (profile.durationDays || 4) - 1),
      illustrativeNightlyINR: stay.illustrativeNightlyRate,
      summary:
        'Demonstration Enquiry Preview only — no message was sent, no reservation was created, and no payment or live availability check occurred.'
    };
  }
}

export const defaultAvailabilityProvider = new LocalSampleAvailabilityProvider();
