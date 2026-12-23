import { renderPartnerPortalSection } from '../modules/partnerPortal.js';

/**
 * Architectural boundary & interactive conceptual previews for future Mystery Miles modules.
 * Intentionally avoids premature auth, payments, real-time messaging, or live databases.
 */

export function renderPartnersPortalView(state) {
  return `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow">Accommodation Partner Prototype</div>
          <h1 class="section-title">Hotel &amp; Stay Partner Portal</h1>
          <p class="section-subtitle">
            Register sample properties, manage demo review statuses (<code>pending</code>, <code>approved</code>,
            <code>rejected</code>, <code>suspended</code>), and preview availability &amp; business-model boundaries.
            Approved demo stays feed directly into traveller Destination Reveal &amp; Journey recommendations.
          </p>
        </div>

        ${renderPartnerPortalSection(state)}
      </div>
    </section>
  `;
}

export function renderFutureEcosystemView(state) {
  const profile = state.profile;

  return `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow">Modular Architecture Roadmap</div>
          <h1 class="section-title">Travel Community &amp; Partner Ecosystem</h1>
          <p class="section-subtitle">
            Upcoming community features plus the modular Hotel Partner Registration, Listing Management,
            and Revenue Architecture prototypes—connected without rewriting core discovery logic.
          </p>
        </div>

        <div class="grid-2 mb-3">
          <article class="card card-elevated">
            <div class="flex-between mb-1">
              <span class="pill pill-info">Upcoming Module</span>
              <span class="text-sm text-muted">Module: Travel Tribe</span>
            </div>
            <h2>Travel Tribe — Compatible Companions</h2>
            <p class="text-secondary text-sm">
              Recommends potential travel companions using explicit, user-editable signals—shared interests, preferred pace,
              compatible budgets, and comfort levels—never opaque personality labels.
            </p>
            <div style="padding:0.85rem; border-radius:12px; background:rgba(6,13,31,0.75); border:1px solid var(--border-subtle);">
              <div class="text-sm text-muted mb-1">Your current editable matching signals:</div>
              <div class="flex-wrap">
                <span class="pill">Pace: ${profile.pace}</span>
                <span class="pill">Crowd: ${profile.crowdPreference}</span>
                <span class="pill">Mode: ${profile.companions.replace('_', ' ')}</span>
                <span class="pill">Interests: ${profile.interests.length || 'Any'}</span>
              </div>
            </div>
          </article>

          <article class="card card-elevated">
            <div class="flex-between mb-1">
              <span class="pill pill-info">Upcoming Module</span>
              <span class="text-sm text-muted">Module: Local Connect</span>
            </div>
            <h2>Local Connect — Families, Hosts &amp; Homestays</h2>
            <p class="text-secondary text-sm">
              Enables vetted local families, homestays, and community hosts to list cultural meals or stays, subject to
              verification checks, seasonal availability, and safety guidelines.
            </p>
            <ul class="text-sm text-muted" style="padding-left:1.15rem; margin-bottom:0;">
              <li>Identity &amp; property safety verification gate before public listing</li>
              <li>Clear distinction between Sample, Pending, and Approved Demo badges</li>
              <li>Direct dietary &amp; accessibility capability declarations</li>
            </ul>
          </article>

          <article class="card">
            <div class="flex-between mb-1">
              <span class="pill pill-warn">Upcoming Module</span>
              <span class="text-sm text-muted">Module: Guide Selection &amp; Reviews</span>
            </div>
            <h2>Guide Selection &amp; Transparent Reviews</h2>
            <p class="text-secondary text-sm">
              Traveller-selectable local guides with upfront hourly/daily rates, language &amp; terrain specialties, and
              post-trip verified reviews tied to completed itineraries.
            </p>
            <div class="notice-banner text-sm">
              Architecture status: Schema prepared for guide specialties, accessibility training, and verified-trip review flags.
            </div>
          </article>

          <article class="card">
            <div class="flex-between mb-1">
              <span class="pill pill-info">Upcoming Module</span>
              <span class="text-sm text-muted">Module: Group Sync</span>
            </div>
            <h2>Group Preference Synchronization</h2>
            <p class="text-secondary text-sm">
              Allows friends or families to submit individual constraints independently; the engine intersects strict budget
              and accessibility minimums while balancing shared interest weights.
            </p>
            <div class="notice-banner text-sm">
              Constraint rule preview: Group Cap = min(Strict Member Budgets), Accessibility = union(Required Member Needs).
            </div>
          </article>
        </div>

        ${renderPartnerPortalSection(state)}
      </div>
    </section>
  `;
}
