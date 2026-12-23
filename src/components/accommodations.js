import {
  ACCOMMODATION_TYPE_LABELS,
  LISTING_STATUS_META
} from '../data/accommodations.js';
import { ACCESSIBILITY_OPTIONS } from '../data/destinations.js';
import { formatMoney } from '../engine/budgetCalculator.js';
import { summarizeStayCategories } from '../engine/accommodationSearch.js';

export function renderAccommodationSection({
  destination,
  stays,
  selectedStayId,
  filters,
  currency,
  travellers,
  budgetStrictness,
  contextId = 'reveal'
}) {
  const filteredStays = stays.filter((s) => s.passesUIFilters);
  const hiddenByBudgetCount = stays.filter((s) => !s.withinTripBudget).length;
  const categories = summarizeStayCategories(stays);
  const amenityChoices = ['Wi-Fi', 'Breakfast Included', 'AC', 'Workspace', 'Parking', 'View'];

  return `
    <section class="card mt-3" id="accommodation-section-${contextId}" aria-labelledby="stay-heading-${contextId}">
      <div class="flex-between mb-2">
        <div>
          <div class="eyebrow">Hotel &amp; Stay Integration</div>
          <h2 id="stay-heading-${contextId}" style="margin-bottom:0.25rem;">
            Recommended Stays in ${destination.name}
          </h2>
          <p class="text-secondary text-sm" style="margin-bottom:0;">
            Per-night rates are clearly separated from total-stay estimates (${travellers} ${travellers === 1 ? 'traveller' : 'travellers'}).
            All prices are <strong>illustrative estimates</strong>, not verified market prices.
          </p>
        </div>
        <span class="pill pill-info">${filteredStays.length} of ${stays.length} stays shown</span>
      </div>

      ${
        categories.length > 1
          ? `
            <div class="mb-2" style="padding:0.85rem 1rem; border-radius:12px; background:rgba(7,15,36,0.75); border:1px solid var(--border-subtle);">
              <div class="text-sm text-muted mb-1">
                <strong>Compare Categories &amp; Lower-Cost Options (Illustrative Stay Total):</strong>
              </div>
              <div class="flex-wrap">
                ${categories
                  .map(
                    (cat) => `
                      <button
                        type="button"
                        class="choice-chip ${filters.type === cat.type ? 'is-selected' : ''}"
                        data-action="quick-filter-stay-type"
                        data-stay-type="${filters.type === cat.type ? 'all' : cat.type}"
                      >
                        ${cat.typeLabel}: from ${formatMoney(cat.cheapestStay.stayCost.totalStayCostINR, currency)}
                        (${formatMoney(cat.cheapestStay.illustrativeNightlyRate, currency)}/night)
                      </button>
                    `
                  )
                  .join('')}
              </div>
            </div>
          `
          : ''
      }

      <div class="filter-bar" aria-label="Filter accommodations">
        <div>
          <label class="text-sm text-muted" for="filter-type-${contextId}">Stay Type</label>
          <select id="filter-type-${contextId}" class="select-control mt-1" data-stay-filter="type">
            <option value="all" ${filters.type === 'all' ? 'selected' : ''}>All Types</option>
            ${Object.entries(ACCOMMODATION_TYPE_LABELS)
              .map(
                ([val, label]) =>
                  `<option value="${val}" ${filters.type === val ? 'selected' : ''}>${label}</option>`
              )
              .join('')}
          </select>
        </div>

        <div>
          <label class="text-sm text-muted" for="filter-price-${contextId}">Max Nightly Rate</label>
          <select id="filter-price-${contextId}" class="select-control mt-1" data-stay-filter="maxNightlyINR">
            <option value="" ${!filters.maxNightlyINR ? 'selected' : ''}>Any Price</option>
            <option value="1000" ${filters.maxNightlyINR === '1000' ? 'selected' : ''}>Up to ${formatMoney(1000, currency)}/night</option>
            <option value="2000" ${filters.maxNightlyINR === '2000' ? 'selected' : ''}>Up to ${formatMoney(2000, currency)}/night</option>
            <option value="3000" ${filters.maxNightlyINR === '3000' ? 'selected' : ''}>Up to ${formatMoney(3000, currency)}/night</option>
          </select>
        </div>

        <div>
          <label class="text-sm text-muted" for="filter-amenity-${contextId}">Amenity</label>
          <select id="filter-amenity-${contextId}" class="select-control mt-1" data-stay-filter="amenity">
            <option value="all" ${filters.amenity === 'all' ? 'selected' : ''}>Any Amenity</option>
            ${amenityChoices
              .map(
                (am) =>
                  `<option value="${am}" ${filters.amenity === am ? 'selected' : ''}>${am}</option>`
              )
              .join('')}
          </select>
        </div>

        <div>
          <label class="text-sm text-muted" for="filter-cap-${contextId}">Min Capacity / Unit</label>
          <select id="filter-cap-${contextId}" class="select-control mt-1" data-stay-filter="minCapacity">
            <option value="" ${!filters.minCapacity ? 'selected' : ''}>Any Capacity</option>
            <option value="1" ${filters.minCapacity === '1' ? 'selected' : ''}>1+ guest</option>
            <option value="2" ${filters.minCapacity === '2' ? 'selected' : ''}>2+ guests/room</option>
            <option value="3" ${filters.minCapacity === '3' ? 'selected' : ''}>3+ guests/room</option>
          </select>
        </div>

        <div>
          <label class="text-sm text-muted" for="filter-access-${contextId}">Accessibility</label>
          <select id="filter-access-${contextId}" class="select-control mt-1" data-stay-filter="accessibility">
            <option value="all" ${filters.accessibility === 'all' ? 'selected' : ''}>All Stays</option>
            ${ACCESSIBILITY_OPTIONS.map(
              (acc) =>
                `<option value="${acc.id}" ${filters.accessibility === acc.id ? 'selected' : ''}>${acc.label}</option>`
            ).join('')}
          </select>
        </div>
      </div>

      <div class="flex-between mb-2">
        <label class="text-sm text-secondary" style="display:inline-flex; align-items:center; gap:0.5rem; cursor:pointer;">
          <input
            type="checkbox"
            data-action="toggle-within-budget-stays"
            ${filters.withinBudgetOnly ? 'checked' : ''}
          />
          Only show stays fitting within my ${budgetStrictness === 'strict' ? 'strict' : 'flexible (+15%)'} trip budget
        </label>
        ${
          hiddenByBudgetCount > 0
            ? `<span class="text-sm text-muted">${hiddenByBudgetCount} stay(s) exceed your total trip budget cap</span>`
            : ''
        }
      </div>

      ${
        filteredStays.length === 0
          ? `
            <div class="notice-banner notice-banner--warn">
              No stays match all active filters in ${destination.name}.
              <button type="button" class="link-btn" data-action="reset-stay-filters" style="margin-left:0.5rem;">
                Reset Stay Filters
              </button>
            </div>
          `
          : `
            <div class="grid-3">
              ${filteredStays
                .map((stay) => {
                  const isSelected = stay.id === selectedStayId;
                  const statusMeta = LISTING_STATUS_META[stay.listingStatus] || LISTING_STATUS_META.sample;
                  const typeLabel = ACCOMMODATION_TYPE_LABELS[stay.type] || stay.type;

                  return `
                    <article class="stay-card ${isSelected ? 'is-selected-stay' : ''}">
                      <div>
                        <div class="flex-between mb-1">
                          <span class="pill">${typeLabel}</span>
                          <span class="pill ${statusMeta.badgeClass}">${statusMeta.label}</span>
                        </div>

                        <h3 style="margin-bottom:0.2rem; font-size:1.08rem;">${stay.name}</h3>
                        <p class="text-muted text-sm mb-1">${destination.name} • ${stay.locationArea}</p>

                        <div style="margin: 0.75rem 0; padding: 0.65rem 0.8rem; border-radius: 10px; background: rgba(6,13,31,0.72); border: 1px solid var(--border-subtle);">
                          <div class="flex-between">
                            <span class="text-sm text-muted">Per-Night Illustrative</span>
                            <strong>${formatMoney(stay.illustrativeNightlyRate, currency)} / ${stay.pricingUnit === 'per_bed_night' ? 'bed' : 'room'}</strong>
                          </div>
                          <div class="flex-between mt-1">
                            <span class="text-sm text-muted">Est. Total Stay (${stay.stayCost.nights}n × ${stay.stayCost.unitsNeeded} ${stay.stayCost.unitLabel})</span>
                            <strong style="color: var(--accent-cyan);">${formatMoney(stay.stayCost.totalStayCostINR, currency)}</strong>
                          </div>
                        </div>

                        <p class="text-sm ${stay.withinTripBudget ? 'text-secondary' : 'pill-danger'} mb-1" style="${stay.withinTripBudget ? '' : 'padding:0.3rem 0.55rem; border-radius:8px;'}">
                          <strong>Budget Fit:</strong> ${stay.budgetNote}
                        </p>

                        <p class="text-sm text-secondary mb-1">
                          <strong>Preference Fit:</strong> ${stay.matchReasons[0]}
                        </p>

                        <p class="text-sm text-muted mb-1">
                          <strong>Distance:</strong> ${stay.distanceToAttractions || 'Not yet verified in sample data'}
                        </p>

                        <div class="stay-meta-list mt-1">
                          ${stay.amenities
                            .slice(0, 4)
                            .map((am) => `<span class="pill" style="font-size:0.72rem;">${am}</span>`)
                            .join('')}
                        </div>

                        <p class="text-sm text-muted mt-1" style="margin-bottom:0;">
                          Suitable for: ${stay.suitableFor.map((c) => c.replace('_', ' ')).join(', ')}
                        </p>
                      </div>

                      <div class="flex-between mt-2" style="padding-top:0.75rem; border-top:1px solid var(--border-subtle);">
                        <button
                          type="button"
                          class="btn btn-ghost btn-sm"
                          data-action="view-stay-details"
                          data-stay-id="${stay.id}"
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          class="btn ${isSelected ? 'btn-secondary' : 'btn-primary'} btn-sm"
                          data-action="select-stay"
                          data-stay-id="${stay.id}"
                          ${!stay.withinTripBudget && budgetStrictness === 'strict' ? 'disabled title="Exceeds your strict trip budget"' : ''}
                        >
                          ${isSelected ? '✓ Selected' : !stay.withinTripBudget && budgetStrictness === 'strict' ? 'Over Strict Cap' : 'Select Stay'}
                        </button>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>
          `
      }
    </section>
  `;
}

export function renderStayDetailModal(stay, destination, currency, isSelected, modalFeedback = null) {
  const statusMeta = LISTING_STATUS_META[stay.listingStatus] || LISTING_STATUS_META.sample;
  const typeLabel = ACCOMMODATION_TYPE_LABELS[stay.type] || stay.type;

  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="stay-modal-title" data-action="close-modal-backdrop">
      <div class="modal-panel">
        <div class="modal-header">
          <div>
            <div class="flex-wrap mb-1">
              <span class="pill">${typeLabel}</span>
              <span class="pill ${statusMeta.badgeClass}">${statusMeta.label}</span>
            </div>
            <h2 id="stay-modal-title" style="margin-bottom:0.2rem;">${stay.name}</h2>
            <p class="text-muted text-sm" style="margin-bottom:0;">${destination.name} • ${stay.locationArea}</p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal" aria-label="Close stay details">✕</button>
        </div>

        <p class="text-secondary">${stay.partnerSummary}</p>

        <div class="notice-banner mb-2">
          <strong>Illustrative Pricing (Not Verified Market Quote):</strong><br />
          Per-night: <strong>${formatMoney(stay.illustrativeNightlyRate, currency)}</strong> / ${stay.pricingUnit === 'per_bed_night' ? 'bed' : 'room'}
          • Total Stay (${stay.stayCost.nights} nights × ${stay.stayCost.unitsNeeded} ${stay.stayCost.unitLabel}):
          <strong>${formatMoney(stay.stayCost.totalStayCostINR, currency)}</strong>.<br />
          Projected Trip Total with this stay: <strong>${formatMoney(stay.projectedTripCostINR, currency)}</strong> (${stay.budgetNote}).
        </div>

        <div class="grid-2 mb-2">
          <div class="card" style="padding:1rem;">
            <h3 style="font-size:0.95rem;">Room, Amenities &amp; Capacity</h3>
            <p class="text-sm text-secondary mb-1">${stay.roomTypeLabel || 'Standard Guest Unit'}</p>
            <p class="text-sm text-muted">Max ${stay.maxGuestsPerUnit} ${stay.pricingUnit === 'per_bed_night' ? 'guest per dorm bed' : 'guests per room'}</p>
            <div class="stay-meta-list">
              ${stay.amenities.map((a) => `<span class="pill" style="font-size:0.75rem;">${a}</span>`).join('')}
            </div>
          </div>

          <div class="card" style="padding:1rem;">
            <h3 style="font-size:0.95rem;">Suitability, Access &amp; Policies</h3>
            <p class="text-sm text-secondary mb-1">
              <strong>Travellers:</strong> ${stay.suitableFor.map((c) => c.replace('_', ' ')).join(', ')}
            </p>
            <p class="text-sm text-secondary mb-1">
              <strong>Accessibility:</strong>
              ${stay.accessibilityFeatures.length > 0 ? stay.accessibilityFeatures.map((f) => f.replaceAll('_', ' ')).join(', ') : 'None listed'}
            </p>
            <p class="text-sm text-muted mb-1">
              <strong>Distance:</strong> ${stay.distanceToAttractions || 'Distance not yet verified for this listing'}
            </p>
            <p class="text-sm text-muted" style="margin-bottom:0;">
              <strong>Policies:</strong> ${stay.policies || 'Illustrative sample policies'}
            </p>
          </div>
        </div>

        <p class="text-sm text-secondary"><strong>Host / Partner Note:</strong> ${stay.hostNote}</p>

        <div class="flex-wrap mb-2">
          <button type="button" class="btn btn-secondary btn-sm" data-action="check-sample-availability" data-stay-id="${stay.id}">
            Check Sample Availability
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="demo-enquiry-preview" data-stay-id="${stay.id}">
            Demo Enquiry Preview (No Booking)
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="report-stay-inaccuracy" data-stay-id="${stay.id}">
            Report Inaccurate Listing
          </button>
        </div>

        ${
          modalFeedback
            ? `<div class="notice-banner notice-banner--warn mb-2 text-sm" role="status">${modalFeedback}</div>`
            : ''
        }

        <div class="flex-between mt-3">
          <button type="button" class="btn btn-ghost" data-action="close-modal">Close</button>
          <button
            type="button"
            class="btn btn-primary"
            data-action="select-stay-and-close"
            data-stay-id="${stay.id}"
            ${!stay.withinTripBudget ? 'disabled title="Exceeds your trip budget cap"' : ''}
          >
            ${isSelected ? '✓ Currently Selected' : stay.withinTripBudget ? 'Use This Stay in My Plan' : 'Exceeds Budget Cap'}
          </button>
        </div>
      </div>
    </div>
  `;
}
