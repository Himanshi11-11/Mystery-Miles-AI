import { renderDestinationArtworkSVG } from './illustrations.js';
import { renderAccommodationSection } from './accommodations.js';
import { evaluateDestinationAccommodations, formatMoney } from '../engine/budgetCalculator.js';

function renderCostBreakdownCard(costBreakdown, currency, includeTransport) {
  const total = Math.max(1, costBreakdown.totalINR);
  const segments = [
    { label: 'Transport', value: costBreakdown.transportINR, color: '#38bdf8' },
    { label: 'Accommodation', value: costBreakdown.accommodationINR, color: '#818cf8' },
    { label: 'Food', value: costBreakdown.foodINR, color: '#34d399' },
    { label: 'Activities', value: costBreakdown.activitiesINR, color: '#fbbf24' },
    { label: 'Miscellaneous', value: costBreakdown.miscellaneousINR, color: '#94a3b8' }
  ];

  const statusPill =
    costBreakdown.budgetStatus === 'within_budget'
      ? `<span class="pill pill-success">Within Budget (${formatMoney(costBreakdown.differenceINR, currency)} buffer)</span>`
      : costBreakdown.budgetStatus === 'within_flexible_stretch'
        ? `<span class="pill pill-warn">Flexible +15% Stretch (${formatMoney(Math.abs(costBreakdown.differenceINR), currency)} above base)</span>`
        : `<span class="pill pill-danger">Over Budget by ${formatMoney(Math.abs(costBreakdown.differenceINR), currency)}</span>`;

  return `
    <div class="card">
      <div class="flex-between mb-1">
        <div>
          <div class="eyebrow">Budget Integration</div>
          <h3 style="margin-bottom:0.2rem;">Estimated Total Trip Cost: ${formatMoney(costBreakdown.totalINR, currency)}</h3>
          <p class="text-muted text-sm" style="margin-bottom:0;">
            Approx. ${formatMoney(costBreakdown.perPersonINR, currency)} per traveller • Illustrative estimate (not a live quote)
          </p>
        </div>
        ${statusPill}
      </div>

      ${
        !includeTransport
          ? `<p class="text-sm text-muted mt-1">Intercity transport excluded from cap (estimated separately at ~${formatMoney(costBreakdown.excludedTransportReferenceINR, currency)} round-trip).</p>`
          : ''
      }

      <div class="cost-bar" aria-label="Visual cost breakdown">
        ${segments
          .map(
            (s) =>
              `<div class="cost-seg" style="width:${Math.round((s.value / total) * 100)}%; background:${s.color};" title="${s.label}: ${formatMoney(s.value, currency)}"></div>`
          )
          .join('')}
      </div>

      <div class="cost-legend">
        ${segments
          .map(
            (s) => `
              <div class="cost-legend-item">
                <span><span class="dot" style="background:${s.color};"></span>${s.label}</span>
                <strong>${formatMoney(s.value, currency)}</strong>
              </div>
            `
          )
          .join('')}
      </div>
    </div>
  `;
}

export function renderRevealView(state) {
  if (state.isRevealing) {
    return `
      <div class="container loading-shell" role="status" aria-live="polite">
        <div class="pulse-orb" aria-hidden="true"></div>
        <h2>Analyzing Budget Guardrails &amp; Personal Preferences...</h2>
        <p class="text-secondary">Filtering hard constraints first, then ranking feasible destinations and stays.</p>
      </div>
    `;
  }

  const results = state.recommendations;
  if (!results) {
    return `
      <section class="section">
        <div class="container">
          <div class="card empty-state">
            <h2>Complete Your Discovery Profile First</h2>
            <p class="text-secondary">Mystery Miles reveals destinations only after collecting your budget and preferences.</p>
            <button type="button" class="btn btn-primary" data-action="start-exploring">Start Onboarding</button>
          </div>
        </div>
      </section>
    `;
  }

  const currency = state.profile.currency || 'INR';

  // Empty / No Feasible Match State
  if (!results.primaryMatch) {
    return `
      <section class="section">
        <div class="container">
          <div class="card card-elevated empty-state">
            <span class="pill pill-warn mb-2">Hard Constraint Guardrail Active</span>
            <h2>No Sample Destinations Fit All Current Constraints</h2>
            <p class="text-secondary">
              Rather than hiding costs or overriding your strict budget with a flashy match, Mystery Miles kept your guardrails intact.
              Try relaxing one constraint below:
            </p>

            <div class="flex-wrap mt-2 mb-3" style="justify-content:center;">
              <button type="button" class="btn btn-primary" data-action="relax-flexible-budget">
                Allow +15% Flexible Budget
              </button>
              <button type="button" class="btn btn-secondary" data-action="relax-exclude-transport">
                Exclude Intercity Transport
              </button>
              <button type="button" class="btn btn-ghost" data-action="edit-preferences">
                Adjust Preferences Manually
              </button>
            </div>

            <div style="text-align:left; border-top:1px solid var(--border-subtle); padding-top:1.25rem;">
              <h3 style="font-size:1rem;">Why Destinations Were Filtered Out</h3>
              <div class="grid-2 mt-1">
                ${results.excluded
                  .slice(0, 6)
                  .map(
                    (ex) => `
                      <div class="card" style="padding:0.9rem;">
                        <strong>${ex.destination.name}, ${ex.destination.state}</strong>
                        <ul class="text-sm text-muted" style="padding-left:1.1rem; margin:0.4rem 0 0;">
                          ${ex.failures.map((f) => `<li>${f.message}</li>`).join('')}
                        </ul>
                      </div>
                    `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // Active selection (primary match or swapped alternative)
  const activeMatch =
    results.allFeasible.find((r) => r.destination.id === state.selectedDestinationId) ||
    results.primaryMatch;

  const { destination, scoring, seasonEval } = activeMatch;
  const approvedPartnerListings = (state.partnerListings || []).filter(
    (l) => l.listingStatus === 'approved'
  );
  const accommodations = evaluateDestinationAccommodations(
    destination.id,
    state.profile,
    state.stayFilters,
    approvedPartnerListings
  );
  const selectedStay =
    accommodations.find((s) => s.id === state.selectedStayId) || activeMatch.recommendedStay;

  // Recompute cost breakdown if user switched stay
  const costBreakdown = state.activeCostBreakdown || activeMatch.costBreakdown;

  const factorRows = [
    { label: 'Interest Match', score: scoring.factorScores.interestMatch },
    { label: 'Budget Fit', score: scoring.factorScores.budgetFit },
    { label: 'Season Suitability', score: scoring.factorScores.seasonSuitability },
    { label: 'Pace & Crowd Atmosphere', score: scoring.factorScores.paceAndCrowdFit },
    { label: 'Accommodation Compatibility', score: scoring.factorScores.accommodationFit }
  ];

  const isPrimary = activeMatch.destination.id === results.primaryMatch.destination.id;

  return `
    <section class="section">
      <div class="container">
        <div class="flex-between mb-2">
          <div>
            <div class="eyebrow">${isPrimary ? 'Primary Mystery Reveal' : 'Selected Alternative Match'}</div>
            <h1 class="section-title" style="margin-bottom:0.2rem;">
              ${destination.name}, <span class="text-secondary">${destination.state}</span>
            </h1>
            <p class="text-muted" style="margin-bottom:0;">${destination.regionTag}</p>
          </div>

          <div class="match-score-ring">
            <span>★ ${scoring.totalScore}% Personal Match</span>
          </div>
        </div>

        <div class="reveal-hero">
          <div class="destination-artwork">
            ${renderDestinationArtworkSVG(destination.artworkTheme, destination.name)}
            <div style="padding:1rem 1.25rem; border-top:1px solid var(--border-subtle);">
              <p class="text-secondary" style="margin-bottom:0.75rem;">${destination.summary}</p>
              <div class="flex-wrap">
                ${destination.interests
                  .slice(0, 6)
                  .map((tag) => `<span class="pill">${tag.replace('_', ' ')}</span>`)
                  .join('')}
              </div>
            </div>
          </div>

          <div class="card card-elevated" style="display:flex; flex-direction:column; justify-content:space-between; gap:1rem;">
            <div>
              <h2 style="font-size:1.25rem; margin-bottom:0.6rem;">Why ${destination.name} Matches You</h2>
              <ul class="text-secondary" style="padding-left:1.2rem; margin-bottom:1rem;">
                ${scoring.matchReasons.map((r) => `<li style="margin-bottom:0.35rem;">${r}</li>`).join('')}
              </ul>

              <div class="notice-banner mb-2">
                <strong>Seasonality &amp; Uncertainty:</strong> ${seasonEval.label}.<br />
                <span class="text-sm">${seasonEval.uncertaintyNote}</span>
              </div>

              <div class="text-sm text-secondary">
                <strong>Top Food &amp; Activity Highlights:</strong>
                ${destination.activitiesPool.slice(0, 3).map((a) => a.title).join(' • ')}
              </div>
            </div>

            <div class="flex-wrap" style="padding-top:0.75rem; border-top:1px solid var(--border-subtle);">
              <button type="button" class="btn btn-primary" data-action="explore-journey" id="explore-journey-btn">
                Explore My Journey →
              </button>
              <button type="button" class="btn btn-secondary" data-action="scroll-to-alternatives">
                Show Alternatives (${results.alternatives.length})
              </button>
              <button type="button" class="btn btn-ghost" data-action="edit-preferences">
                Adjust My Preferences
              </button>
            </div>
          </div>
        </div>

        <div class="mt-3">
          ${renderCostBreakdownCard(costBreakdown, currency, state.profile.includeTransport)}
        </div>

        ${renderAccommodationSection({
          destination,
          stays: accommodations,
          selectedStayId: selectedStay ? selectedStay.id : null,
          filters: state.stayFilters,
          currency,
          travellers: state.profile.travellers,
          budgetINR: state.profile.budgetINR,
          budgetStrictness: state.profile.budgetStrictness,
          contextId: 'reveal'
        })}

        <div class="grid-2 mt-3">
          <div class="card">
            <div class="eyebrow">Transparent Ranking</div>
            <h3>How This Match Was Scored</h3>
            <p class="text-sm text-muted">
              Hard budget and accessibility constraints ran first. Remaining destinations were scored on weighted preferences:
            </p>
            ${factorRows
              .map(
                (f) => `
                  <div style="margin-bottom:0.75rem;">
                    <div class="flex-between text-sm">
                      <span>${f.label}</span>
                      <strong>${f.score}/100</strong>
                    </div>
                    <div class="factor-bar-track">
                      <div class="factor-bar-fill" style="width:${f.score}%;"></div>
                    </div>
                  </div>
                `
              )
              .join('')}
          </div>

          <div class="card">
            <div class="eyebrow">Honest Planning Boundaries</div>
            <h3>Assumptions &amp; Unavailable Data</h3>
            <p class="text-sm text-secondary"><strong>Assumptions used in estimates:</strong></p>
            <ul class="text-sm text-muted" style="padding-left:1.15rem;">
              ${destination.assumptions.map((a) => `<li>${a}</li>`).join('')}
            </ul>
            <p class="text-sm text-secondary mt-2"><strong>Not available in this prototype:</strong></p>
            <ul class="text-sm text-muted" style="padding-left:1.15rem; margin-bottom:0;">
              ${destination.unavailableData.map((u) => `<li>${u}</li>`).join('')}
            </ul>
          </div>
        </div>

        <section class="card mt-3" id="alternatives-section">
          <div class="flex-between mb-2">
            <div>
              <div class="eyebrow">Compare Other Feasible Matches</div>
              <h2 style="margin-bottom:0.2rem;">Alternative Destinations</h2>
              <p class="text-sm text-muted" style="margin-bottom:0;">
                Every option below satisfied your hard budget and accessibility guardrails.
              </p>
            </div>
          </div>

          ${
            results.alternatives.length === 0 && results.allFeasible.length <= 1
              ? `<p class="text-secondary text-sm">Only one sample destination met your current hard constraints. Relaxing budget or timing may surface additional alternatives.</p>`
              : `
                <div class="grid-2">
                  ${results.allFeasible
                    .filter((item) => item.destination.id !== destination.id)
                    .slice(0, 4)
                    .map(
                      (alt) => `
                        <article class="card" style="background:rgba(8,17,40,0.82);">
                          <div class="flex-between mb-1">
                            <h3 style="margin-bottom:0;">${alt.destination.name}, ${alt.destination.state}</h3>
                            <span class="pill pill-info">${alt.scoring.totalScore}% Match</span>
                          </div>
                          <p class="text-sm text-secondary mb-1">${alt.destination.summary}</p>
                          <p class="text-sm text-muted mb-2">
                            Est. Total: <strong>${formatMoney(alt.costBreakdown.totalINR, currency)}</strong>
                            • Best stay fit: ${alt.recommendedStay ? alt.recommendedStay.name : 'Sample stay'}
                          </p>
                          <button
                            type="button"
                            class="btn btn-secondary btn-sm"
                            data-action="select-destination"
                            data-destination-id="${alt.destination.id}"
                          >
                            Switch Reveal to ${alt.destination.name}
                          </button>
                        </article>
                      `
                    )
                    .join('')}
                </div>
              `
          }

          ${
            results.excluded.length > 0
              ? `
                <details class="mt-3">
                  <summary class="link-btn">View ${results.excluded.length} destinations filtered out by hard constraints</summary>
                  <div class="grid-2 mt-2">
                    ${results.excluded
                      .map(
                        (ex) => `
                          <div class="card" style="padding:0.9rem;">
                            <strong>${ex.destination.name}, ${ex.destination.state}</strong>
                            <ul class="text-sm text-muted" style="padding-left:1.1rem; margin:0.35rem 0 0;">
                              ${ex.failures.map((f) => `<li>${f.message}</li>`).join('')}
                            </ul>
                          </div>
                        `
                      )
                      .join('')}
                  </div>
                </details>
              `
              : ''
          }
        </section>
      </div>
    </section>
  `;
}
