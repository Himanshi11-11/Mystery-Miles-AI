import { evaluateDestinationAccommodations, formatMoney } from '../engine/budgetCalculator.js';
import { buildPersonalizedItinerary } from '../engine/itineraryBuilder.js';
import { renderAccommodationSection } from './accommodations.js';
import { ACCOMMODATION_TYPE_LABELS } from '../data/accommodations.js';

export function renderJourneyView(state) {
  const results = state.recommendations;
  if (!results || !results.primaryMatch) {
    return `
      <section class="section">
        <div class="container">
          <div class="card empty-state">
            <h2>No Active Destination Yet</h2>
            <p class="text-secondary">
              Complete the budget-first discovery flow to reveal a destination and unlock your personalized journey planner.
            </p>
            <button type="button" class="btn btn-primary" data-action="start-exploring">
              Start Exploring
            </button>
          </div>
        </div>
      </section>
    `;
  }

  const activeMatch =
    results.allFeasible.find((r) => r.destination.id === state.selectedDestinationId) ||
    results.primaryMatch;

  const { destination, seasonEval } = activeMatch;
  const profile = state.profile;
  const currency = profile.currency || 'INR';
  const approvedPartnerListings = (state.partnerListings || []).filter(
    (l) => l.listingStatus === 'approved'
  );
  const accommodations = evaluateDestinationAccommodations(
    destination.id,
    profile,
    state.stayFilters,
    approvedPartnerListings
  );
  const selectedStay =
    accommodations.find((s) => s.id === state.selectedStayId) || activeMatch.recommendedStay;
  const costBreakdown = state.activeCostBreakdown || activeMatch.costBreakdown;

  const itinerary = buildPersonalizedItinerary(activeMatch, profile, selectedStay);

  const dietaryKey = profile.dietary && profile.dietary !== 'no_restrictions' && profile.dietary !== 'street_food'
    ? profile.dietary
    : 'vegetarian';
  const dietaryNote =
    destination.dietarySupport[dietaryKey] ||
    'Local vegetarian and regional dining options widely available.';

  const suggestedWindow = profile.startDate
    ? `Target start: ${profile.startDate} (${profile.dateFlexibility} dates)`
    : `${seasonEval.label}`;

  return `
    <section class="section">
      <div class="container">
        <div class="flex-between mb-2">
          <div>
            <div class="eyebrow">Personalized Journey Planner</div>
            <h1 class="section-title" style="margin-bottom:0.2rem;">
              ${destination.name}, ${destination.state} — ${profile.durationDays} Days / ${costBreakdown.nights} Nights
            </h1>
            <p class="text-muted" style="margin-bottom:0;">
              ${suggestedWindow} • ${profile.travellers} ${profile.travellers === 1 ? 'traveller' : 'travellers'} • From ${costBreakdown.transportInfo.originLabel}
            </p>
          </div>

          <div class="flex-wrap">
            <button type="button" class="btn btn-ghost btn-sm" data-nav="reveal">← Back to Reveal</button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="edit-preferences">Edit Preferences</button>
          </div>
        </div>

        <div class="notice-banner notice-banner--warn mb-3">
          <strong>Planning Estimates Only:</strong> All transport, accommodation, food, and activity figures below are
          <strong>illustrative sample estimates</strong>—not verified live prices. Mystery Miles does not process bookings or guarantee seat/room availability.
        </div>

        <div class="grid-3 mb-3">
          <article class="card card-elevated">
            <div class="eyebrow">Total Estimated Expenditure</div>
            <h2 style="font-size:1.85rem; margin-bottom:0.35rem;">${formatMoney(costBreakdown.totalINR, currency)}</h2>
            <p class="text-sm text-secondary mb-2">
              Budget target: <strong>${formatMoney(profile.budgetINR, currency)}</strong> (${profile.budgetStrictness})
            </p>
            <div class="text-sm" style="display:grid; gap:0.35rem;">
              <div class="flex-between">
                <span class="text-muted">Transport ${profile.includeTransport ? '' : '(excluded from cap)'}</span>
                <strong>${formatMoney(costBreakdown.transportINR, currency)}</strong>
              </div>
              <div class="flex-between">
                <span class="text-muted">Accommodation (${costBreakdown.nights} nights)</span>
                <strong>${formatMoney(costBreakdown.accommodationINR, currency)}</strong>
              </div>
              <div class="flex-between">
                <span class="text-muted">Food &amp; Dining</span>
                <strong>${formatMoney(costBreakdown.foodINR, currency)}</strong>
              </div>
              <div class="flex-between">
                <span class="text-muted">Activities &amp; Local Transit</span>
                <strong>${formatMoney(costBreakdown.activitiesINR, currency)}</strong>
              </div>
              <div class="flex-between">
                <span class="text-muted">Miscellaneous Buffer</span>
                <strong>${formatMoney(costBreakdown.miscellaneousINR, currency)}</strong>
              </div>
            </div>
          </article>

          <article class="card">
            <div class="eyebrow">Transport Options</div>
            <h3>Getting from ${costBreakdown.transportInfo.originLabel}</h3>
            ${costBreakdown.transportInfo.options
              .map(
                (opt) => `
                  <div style="padding:0.7rem; border-radius:10px; background:rgba(7,15,36,0.75); border:1px solid var(--border-subtle); margin-bottom:0.65rem;">
                    <div class="flex-between">
                      <strong class="text-sm">${opt.label}</strong>
                      ${opt.isPrimaryBudgetOption ? '<span class="pill pill-info" style="font-size:0.7rem;">Used in Estimate</span>' : ''}
                    </div>
                    <div class="text-sm text-muted mt-1">
                      ~${opt.oneWayHours}h one-way • ~${formatMoney(opt.perPersonINR, currency)}/person (~${formatMoney(opt.totalGroupINR, currency)} total)
                    </div>
                  </div>
                `
              )
              .join('')}
          </article>

          <article class="card">
            <div class="eyebrow">Stay &amp; Dietary Fit</div>
            <h3>Selected Stay &amp; Food Guide</h3>
            <p class="text-sm text-secondary mb-1">
              <strong>Selected Stay:</strong> ${selectedStay ? `${selectedStay.name} (${ACCOMMODATION_TYPE_LABELS[selectedStay.type]})` : 'Default stay'}
            </p>
            <p class="text-sm text-muted mb-2">
              Budget-friendly categories here include hostels, family homestays, and mid-budget inns.
            </p>
            <p class="text-sm text-secondary mb-1">
              <strong>Dietary Profile (${profile.dietary.replace('_', ' ')}):</strong> ${dietaryNote}
            </p>
            <p class="text-sm text-muted" style="margin-bottom:0;">
              <strong>Accessibility Notes:</strong> ${destination.accessibility.notes}
            </p>
          </article>
        </div>

        <section class="card mb-3">
          <div class="flex-between mb-2">
            <div>
              <div class="eyebrow">Tailored to Your ${profile.pace} Pace</div>
              <h2 style="margin-bottom:0;">Day-by-Day Itinerary</h2>
            </div>
            <span class="pill">${profile.durationDays} Days Planned</span>
          </div>

          <div class="timeline">
            ${itinerary
              .map(
                (day) => `
                  <article class="timeline-day">
                    <div class="timeline-day-header">
                      <h3 style="margin-bottom:0; font-size:1.08rem;">${day.theme}</h3>
                      <span class="pill">Day ${day.day}</span>
                    </div>
                    <div class="timeline-slots">
                      ${day.slots
                        .map(
                          (slot) => `
                            <div class="timeline-slot">
                              <div class="slot-time">${slot.time}</div>
                              <div style="font-weight:600; font-size:0.95rem; margin-bottom:0.25rem;">${slot.title}</div>
                              <p class="text-sm text-muted" style="margin-bottom:0;">${slot.detail}</p>
                            </div>
                          `
                        )
                        .join('')}
                    </div>
                  </article>
                `
              )
              .join('')}
          </div>
        </section>

        ${renderAccommodationSection({
          destination,
          stays: accommodations,
          selectedStayId: selectedStay ? selectedStay.id : null,
          filters: state.stayFilters,
          currency,
          travellers: profile.travellers,
          budgetINR: profile.budgetINR,
          budgetStrictness: profile.budgetStrictness,
          contextId: 'journey'
        })}

        <div class="grid-2 mt-3">
          <article class="card">
            <div class="eyebrow">Stretch Your Budget Further</div>
            <h3>Cost-Saving Alternatives</h3>
            <ul class="text-secondary text-sm" style="padding-left:1.2rem; margin-bottom:0;">
              ${destination.costSavingTips.map((tip) => `<li style="margin-bottom:0.45rem;">${tip}</li>`).join('')}
            </ul>
          </article>

          <article class="card">
            <div class="eyebrow">Map Architecture Ready</div>
            <h3>Interactive Map Integration Slot</h3>
            <p class="text-sm text-secondary mb-1">
              Designed for future <strong>Leaflet + OpenStreetMap</strong> rendering without paid map APIs.
            </p>
            <div style="padding:0.9rem; border-radius:12px; background:rgba(6,13,31,0.8); border:1px dashed rgba(125,211,252,0.35);">
              <div class="text-sm"><strong>Target Coordinates:</strong> ${destination.coordinates.lat}° N, ${destination.coordinates.lng}° E</div>
              <div class="text-sm text-muted mt-1">
                External map tiles are intentionally disabled in this offline-safe prototype build.
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  `;
}
