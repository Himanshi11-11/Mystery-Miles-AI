import { DESTINATIONS, ACCESSIBILITY_OPTIONS } from '../data/destinations.js';
import { ACCOMMODATION_TYPE_LABELS, LISTING_STATUS_META } from '../data/accommodations.js';
import { REVENUE_MODEL_BLUEPRINT } from './revenueModel.js';
import { defaultAvailabilityProvider } from './availabilityProvider.js';

const PARTNER_AMENITY_OPTIONS = [
  'Wi-Fi',
  'Breakfast Included',
  'AC',
  'Parking',
  'Workspace',
  'Kitchen Access',
  'Ground-Floor Room',
  '24x7 Front Desk'
];

export function renderPartnerPortalSection(state) {
  const form = state.partnerForm;
  const listings = state.partnerListings || [];
  const reports = state.inaccuracyReports || [];
  const editingListing = listings.find((l) => l.id === state.editingListingId) || null;

  return `
    <section class="card card-elevated mt-3" id="partner-portal-section">
      <div class="flex-between mb-2">
        <div>
          <div class="eyebrow">Module D — Hotel &amp; Stay Partner Portal (Prototype)</div>
          <h2 style="margin-bottom:0.25rem;">Partner Property Registration</h2>
          <p class="text-secondary text-sm" style="margin-bottom:0;">
            Demonstration frontend flow for hotels, hostels, homestays, and eco-stays. Submissions enter as
            <strong>Pending Verification</strong> in your local session—never automatically verified.
          </p>
        </div>
        <div class="flex-wrap">
          <span class="pill ${state.backendConnected ? 'pill-success' : 'pill'}">
            ${state.backendConnected ? 'SQLite Backend Connected' : 'Local Session Mode (Static)'}
          </span>
          <span class="pill pill-warn">No Auth / No File Upload Active</span>
        </div>
      </div>

      <form id="partner-registration-form" onsubmit="return false;">
        <div class="input-row form-section">
          <div>
            <label class="field-label" for="pr-name">Property Name *</label>
            <input id="pr-name" class="input-control" type="text" value="${form.name}" data-pr-field="name" placeholder="e.g. Pine Terrace Homestay" />
          </div>
          <div>
            <label class="field-label" for="pr-type">Property Type *</label>
            <select id="pr-type" class="select-control" data-pr-field="type">
              ${Object.entries(ACCOMMODATION_TYPE_LABELS)
                .map(([val, label]) => `<option value="${val}" ${form.type === val ? 'selected' : ''}>${label}</option>`)
                .join('')}
            </select>
          </div>
        </div>

        <div class="input-row form-section">
          <div>
            <label class="field-label" for="pr-contact-name">Contact Person Name *</label>
            <input id="pr-contact-name" class="input-control" type="text" value="${form.contactName}" data-pr-field="contactName" placeholder="e.g. Ananya Verma" />
          </div>
          <div>
            <label class="field-label" for="pr-contact-details">Business Contact (Email / Phone) *</label>
            <input id="pr-contact-details" class="input-control" type="text" value="${form.contactDetails}" data-pr-field="contactDetails" placeholder="e.g. host@example.in / +91-98..." />
          </div>
        </div>

        <div class="input-row form-section">
          <div>
            <label class="field-label" for="pr-dest">Destination *</label>
            <select id="pr-dest" class="select-control" data-pr-field="destinationId">
              ${DESTINATIONS.map(
                (d) => `<option value="${d.id}" ${form.destinationId === d.id ? 'selected' : ''}>${d.name}, ${d.state}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label class="field-label" for="pr-location">Neighborhood / Location *</label>
            <input id="pr-location" class="input-control" type="text" value="${form.locationArea}" data-pr-field="locationArea" placeholder="e.g. White Town, Puducherry" />
          </div>
        </div>

        <div class="input-row form-section">
          <div>
            <label class="field-label" for="pr-room-type">Room Type &amp; Pricing Unit</label>
            <div class="input-row" style="gap:0.5rem;">
              <input id="pr-room-type" class="input-control" type="text" value="${form.roomTypeLabel}" data-pr-field="roomTypeLabel" placeholder="Deluxe Double / 6-Bed Dorm" />
              <select class="select-control" data-pr-field="pricingUnit" aria-label="Pricing unit">
                <option value="per_room_night" ${form.pricingUnit === 'per_room_night' ? 'selected' : ''}>Per Room / Night</option>
                <option value="per_bed_night" ${form.pricingUnit === 'per_bed_night' ? 'selected' : ''}>Per Bed / Night</option>
              </select>
            </div>
          </div>

          <div class="input-row" style="gap:0.5rem;">
            <div>
              <label class="field-label" for="pr-capacity">Guest Capacity / Unit *</label>
              <input id="pr-capacity" class="input-control" type="number" min="1" max="12" value="${form.maxGuestsPerUnit}" data-pr-field="maxGuestsPerUnit" />
            </div>
            <div>
              <label class="field-label" for="pr-rate">Indicative Rate (INR/night) *</label>
              <input id="pr-rate" class="input-control" type="number" min="250" step="50" value="${form.illustrativeNightlyRate}" data-pr-field="illustrativeNightlyRate" />
            </div>
          </div>
        </div>

        <div class="form-section">
          <div class="field-label"><span>Amenities &amp; Facilities</span></div>
          <div class="chip-grid">
            ${PARTNER_AMENITY_OPTIONS.map((am) => {
              const selected = form.amenities.includes(am);
              return `
                <button
                  type="button"
                  class="choice-chip ${selected ? 'is-selected' : ''}"
                  data-action="toggle-pr-array"
                  data-pr-field="amenities"
                  data-value="${am}"
                >
                  ${selected ? '✓ ' : ''}${am}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="form-section">
          <div class="field-label"><span>Accessibility Information</span></div>
          <div class="chip-grid">
            ${ACCESSIBILITY_OPTIONS.map((acc) => {
              const selected = form.accessibilityFeatures.includes(acc.id);
              return `
                <button
                  type="button"
                  class="choice-chip ${selected ? 'is-selected' : ''}"
                  data-action="toggle-pr-array"
                  data-pr-field="accessibilityFeatures"
                  data-value="${acc.id}"
                >
                  ${selected ? '✓ ' : ''}${acc.label}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="input-row form-section">
          <div>
            <label class="field-label" for="pr-desc">Property Description</label>
            <textarea id="pr-desc" class="input-control" rows="2" data-pr-field="description" placeholder="Brief summary of property atmosphere and proximity...">${form.description}</textarea>
          </div>
          <div>
            <label class="field-label" for="pr-policies">Applicable Policies &amp; Photo Notes</label>
            <textarea id="pr-policies" class="input-control" rows="2" data-pr-field="policies" placeholder="Check-in, quiet hours, cancellation rules...">${form.policies}</textarea>
          </div>
        </div>

        <div class="input-row form-section">
          <div>
            <label class="field-label" for="pr-photos">Photograph Placeholders (Labels Only)</label>
            <input id="pr-photos" class="input-control" type="text" value="${form.photoNotes}" data-pr-field="photoNotes" placeholder="e.g. Courtyard view, Standard room, Accessible ramp" />
          </div>
          <div>
            <label class="field-label" for="pr-docs">Business Verification Documents (Future Backend Plan)</label>
            <input id="pr-docs" class="input-control" type="text" value="${form.verificationDocNote}" data-pr-field="verificationDocNote" placeholder="e.g. Trade license / homestay registration (handled securely later)" />
          </div>
        </div>

        <div class="notice-banner mb-2 text-sm">
          <strong>Security &amp; Verification Boundary:</strong> Business verification documents and partner credentials are
          <strong>not</strong> uploaded or persisted in client-side code. Future production onboarding will process KYC &amp; property ownership documents server-side.
        </div>

        ${state.partnerFormError ? `<div class="form-error mb-2" role="alert">${state.partnerFormError}</div>` : ''}
        ${state.partnerFormSuccess ? `<div class="notice-banner mb-2" style="border-color:rgba(52,211,153,0.4); background:rgba(16,185,129,0.12); color:#a7f3d0;">${state.partnerFormSuccess}</div>` : ''}

        <div class="flex-between">
          <span class="text-sm text-muted">Submitted drafts appear in the Listing Management workflow below.</span>
          <button type="button" class="btn btn-primary" data-action="submit-partner-listing" id="submit-partner-btn">
            Submit Partner Draft (Pending Review)
          </button>
        </div>
      </form>
    </section>

    <section class="card mt-3" id="listing-management-section">
      <div class="flex-between mb-2">
        <div>
          <div class="eyebrow">Module E — Listing Management &amp; Verification Workflow</div>
          <h2 style="margin-bottom:0.2rem;">Partner Drafts &amp; Admin Review Console (Demo)</h2>
          <p class="text-secondary text-sm" style="margin-bottom:0;">
            Test editing rates/rooms/availability, checking ownership authorization, and transitioning statuses
            (<code>pending</code>, <code>approved</code>, <code>rejected</code>, <code>suspended</code>). Only <code>approved</code> demo listings enter traveller discovery—still clearly marked as non-live prototype entries.
          </p>
        </div>
        <span class="pill">${listings.length} Partner Draft${listings.length === 1 ? '' : 's'}</span>
      </div>

      ${
        listings.length === 0
          ? `<div class="notice-banner text-sm">No partner drafts submitted yet in this session. Submit the form above to test listing management and review transitions.</div>`
          : `
            <div class="grid-2">
              ${listings
                .map((item) => {
                  const statusMeta = LISTING_STATUS_META[item.listingStatus] || LISTING_STATUS_META.pending;
                  const destObj = DESTINATIONS.find((d) => d.id === item.destinationId);
                  return `
                    <article class="card" style="background:rgba(8,17,40,0.85);">
                      <div class="flex-between mb-1">
                        <span class="pill">${ACCOMMODATION_TYPE_LABELS[item.type] || item.type}</span>
                        <span class="pill ${statusMeta.badgeClass}">${statusMeta.label}</span>
                      </div>
                      <h3 style="margin-bottom:0.2rem;">${item.name}</h3>
                      <p class="text-sm text-muted mb-1">${destObj ? destObj.name : item.destinationId} • ${item.locationArea}</p>
                      <p class="text-sm text-secondary mb-1">
                        Rate: <strong>₹${item.illustrativeNightlyRate.toLocaleString('en-IN')}</strong>/${item.pricingUnit === 'per_bed_night' ? 'bed' : 'room'}/night
                        • Max ${item.maxGuestsPerUnit} guests/unit • Room: ${item.roomTypeLabel}
                      </p>
                      <p class="text-sm text-muted mb-1">
                        <strong>Ownership Check:</strong> ${item.ownershipVerified ? 'Demo authorization checked' : 'Unverified / Pending backend KYC'}
                      </p>
                      <p class="text-sm text-muted mb-2">
                        <strong>Availability Note:</strong> ${item.demoAvailability}
                      </p>

                      <div class="flex-wrap">
                        <button type="button" class="btn btn-ghost btn-sm" data-action="edit-partner-listing" data-listing-id="${item.id}">
                          Edit Info / Rate
                        </button>
                        <button type="button" class="btn btn-secondary btn-sm" data-action="review-listing" data-listing-id="${item.id}" data-status="approved">
                          Approve (Demo)
                        </button>
                        <button type="button" class="btn btn-ghost btn-sm" data-action="review-listing" data-listing-id="${item.id}" data-status="pending">
                          Set Pending
                        </button>
                        <button type="button" class="btn btn-ghost btn-sm" data-action="review-listing" data-listing-id="${item.id}" data-status="rejected">
                          Reject
                        </button>
                        <button type="button" class="btn btn-ghost btn-sm" data-action="review-listing" data-listing-id="${item.id}" data-status="suspended">
                          Suspend
                        </button>
                      </div>
                    </article>
                  `;
                })
                .join('')}
            </div>
          `
      }

      ${
        editingListing
          ? `
            <div class="card card-elevated mt-2">
              <div class="flex-between mb-1">
                <h3 style="margin-bottom:0;">Edit Listing: ${editingListing.name}</h3>
                <button type="button" class="btn btn-ghost btn-sm" data-action="cancel-edit-listing">Cancel</button>
              </div>
              <div class="input-row">
                <div>
                  <label class="field-label" for="edit-listing-rate">Updated Nightly Rate (INR)</label>
                  <input id="edit-listing-rate" class="input-control" type="number" min="250" value="${editingListing.illustrativeNightlyRate}" />
                </div>
                <div>
                  <label class="field-label" for="edit-listing-room">Room / Unit Label</label>
                  <input id="edit-listing-room" class="input-control" type="text" value="${editingListing.roomTypeLabel}" />
                </div>
              </div>
              <div class="mt-2">
                <label class="field-label" for="edit-listing-avail">Illustrative Availability Note</label>
                <input id="edit-listing-avail" class="input-control" type="text" value="${editingListing.demoAvailability || ''}" />
              </div>
              <div class="mt-2 flex-between">
                <span class="text-sm text-muted">Changes apply locally in session only.</span>
                <button type="button" class="btn btn-primary btn-sm" data-action="save-edited-listing" data-listing-id="${editingListing.id}">
                  Save Listing Updates
                </button>
              </div>
            </div>
          `
          : ''
      }

      ${
        reports.length > 0
          ? `
            <div class="mt-3" style="border-top:1px solid var(--border-subtle); padding-top:1rem;">
              <h3 style="font-size:1rem;">Flagged Inaccuracy Reports (${reports.length})</h3>
              <ul class="text-sm text-muted" style="padding-left:1.15rem; margin-bottom:0;">
                ${reports.map((r) => `<li><strong>${r.stayName}</strong> (${r.createdAt}): ${r.reason} — <em>${r.status}</em></li>`).join('')}
              </ul>
            </div>
          `
          : ''
      }
    </section>

    <section class="grid-2 mt-3">
      <article class="card">
        <div class="eyebrow">Module F — Provider Interface</div>
        <h3>Availability &amp; Booking Boundaries</h3>
        <p class="text-sm text-secondary mb-1">
          Active provider: <code>${defaultAvailabilityProvider.providerName}</code> (Live inventory connected: <strong>${defaultAvailabilityProvider.isLiveConnected ? 'Yes' : 'No'}</strong>).
        </p>
        <p class="text-sm text-muted" style="margin-bottom:0;">
          All future channel-manager or partner API integrations sit behind <code>AvailabilityProvider</code> so server-side credentials and live availability checks can be added without altering UI or budget logic.
        </p>
      </article>

      <article class="card">
        <div class="eyebrow">Module G — Revenue Architecture</div>
        <h3>Future Hotel Business Models (Inactive)</h3>
        <p class="text-sm text-muted mb-1">${REVENUE_MODEL_BLUEPRINT.disclaimer}</p>
        <ul class="text-sm text-secondary" style="padding-left:1.15rem; margin-bottom:0;">
          ${REVENUE_MODEL_BLUEPRINT.models
            .map((m) => `<li><strong>${m.title}:</strong> ${m.guardrail}</li>`)
            .join('')}
        </ul>
      </article>
    </section>
  `;
}
