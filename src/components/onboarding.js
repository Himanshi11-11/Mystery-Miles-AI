import {
  ACCESSIBILITY_OPTIONS,
  ACCOMMODATION_TYPE_OPTIONS,
  BUDGET_PRESETS_INR,
  COMFORT_OPTIONS,
  COMPANION_OPTIONS,
  CROWD_OPTIONS,
  CURRENCY_CONFIG,
  DIETARY_OPTIONS,
  INTEREST_OPTIONS,
  MONTH_OPTIONS,
  ORIGIN_HUBS,
  PACE_OPTIONS,
  SEASON_OPTIONS
} from '../data/destinations.js';
import { convertFromINR, convertToINR, formatMoney } from '../engine/budgetCalculator.js';

function renderStepHeader(currentStep, completedBudget) {
  const steps = [
    { id: 'A', num: 1, title: 'Budget Guardrails', enabled: true },
    { id: 'B', num: 2, title: 'Travel Preferences', enabled: completedBudget },
    { id: 'C', num: 3, title: 'Travel Timing & Origin', enabled: completedBudget }
  ];

  return `
    <div class="progress-header">
      <div class="flex-between">
        <div>
          <div class="eyebrow">Ask Before Revealing</div>
          <h1 class="section-title" style="margin-bottom:0.2rem;">Shape Your Discovery Profile</h1>
        </div>
        <span class="pill pill-info">Step ${currentStep === 'A' ? '1' : currentStep === 'B' ? '2' : '3'} of 3</span>
      </div>

      <div class="stepper" role="tablist" aria-label="Onboarding steps">
        ${steps
          .map((s) => {
            const isActive = currentStep === s.id;
            const isComplete =
              (s.id === 'A' && completedBudget && currentStep !== 'A') ||
              (s.id === 'B' && currentStep === 'C');
            return `
              <button
                type="button"
                class="stepper-item ${isActive ? 'is-active' : ''} ${isComplete ? 'is-complete' : ''}"
                data-action="goto-step"
                data-step="${s.id}"
                ${!s.enabled ? 'disabled' : ''}
              >
                <span class="stepper-dot">${isComplete ? '✓' : s.num}</span>
                <span class="stepper-meta">
                  <span class="stepper-step-label">Step ${s.id}</span>
                  <span class="stepper-title">${s.title}</span>
                </span>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

function renderStepA(profile, errorMsg) {
  const currency = profile.currency || 'INR';
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR;
  const displayAmount = convertFromINR(profile.budgetINR, currency);

  return `
    <div class="card card-elevated">
      <div class="notice-banner mb-3">
        <strong>Budget First:</strong> No destination is revealed until your budget boundaries are set.
        ${currency !== 'INR' ? `<span> (${cfg.illustrativeNote})</span>` : ''}
      </div>

      <div class="form-section input-row">
        <div>
          <label class="field-label" for="currency-select">
            <span>Preferred Currency</span>
          </label>
          <select id="currency-select" class="select-control" data-field="currency">
            ${Object.values(CURRENCY_CONFIG)
              .map(
                (c) =>
                  `<option value="${c.code}" ${currency === c.code ? 'selected' : ''}>${c.code} (${c.symbol}) — ${c.name}</option>`
              )
              .join('')}
          </select>
        </div>

        <div>
          <div class="field-label">
            <span>Number of Travellers</span>
            <span class="field-hint">Used for stay &amp; transit math</span>
          </div>
          <div class="stepper-counter">
            <button type="button" class="counter-btn" data-action="dec-travellers" aria-label="Decrease travellers">−</button>
            <span class="counter-value" id="travellers-value">${profile.travellers}</span>
            <button type="button" class="counter-btn" data-action="inc-travellers" aria-label="Increase travellers">+</button>
            <span class="text-sm text-muted" style="margin-left:0.3rem;">${profile.travellers === 1 ? 'Traveller' : 'Travellers'}</span>
          </div>
        </div>
      </div>

      <div class="form-section">
        <div class="field-label">
          <span>Total Trip Budget (All Travellers Combined)</span>
          <span class="field-hint">Choose a range or enter a custom amount</span>
        </div>

        <div class="preset-cards mb-2">
          ${BUDGET_PRESETS_INR.map((preset) => {
            const isSelected = !profile.isCustomBudget && profile.budgetPresetId === preset.id;
            const displayLabel =
              currency === 'INR'
                ? preset.label
                : `Up to ${formatMoney(preset.amountINR, currency)}`;
            return `
              <button
                type="button"
                class="preset-card ${isSelected ? 'is-selected' : ''}"
                data-action="select-budget-preset"
                data-preset-id="${preset.id}"
                data-amount-inr="${preset.amountINR}"
              >
                <span class="preset-title">${displayLabel}</span>
                <span class="preset-sub">${preset.hint}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="input-row">
          <div>
            <label class="field-label" for="custom-budget-input">
              <span>Or Enter Custom Total Budget (${cfg.symbol} ${currency})</span>
            </label>
            <input
              id="custom-budget-input"
              type="number"
              min="1000"
              step="500"
              class="input-control"
              value="${displayAmount || ''}"
              placeholder="e.g. 25000"
              data-action="custom-budget"
            />
          </div>

          <div>
            <label class="field-label" for="step-a-duration">
              <span>Expected Trip Duration (Days)</span>
              <span class="field-hint">${Math.max(1, profile.durationDays - 1)} nights</span>
            </label>
            <input
              id="step-a-duration"
              type="number"
              min="2"
              max="14"
              class="input-control"
              value="${profile.durationDays}"
              data-field="durationDays"
            />
          </div>
        </div>
      </div>

      <div class="form-section input-row">
        <div>
          <div class="field-label">
            <span>Include Intercity Transport in Budget?</span>
          </div>
          <div class="segmented">
            <button
              type="button"
              class="preset-card ${profile.includeTransport ? 'is-selected' : ''}"
              data-action="set-field"
              data-field="includeTransport"
              data-value="true"
            >
              <span class="preset-title">Yes, Include Transit</span>
              <span class="preset-sub">Round-trip rail/bus/flight included in total</span>
            </button>
            <button
              type="button"
              class="preset-card ${!profile.includeTransport ? 'is-selected' : ''}"
              data-action="set-field"
              data-field="includeTransport"
              data-value="false"
            >
              <span class="preset-title">Destination Only</span>
              <span class="preset-sub">Exclude intercity transit from cap</span>
            </button>
          </div>
        </div>

        <div>
          <div class="field-label">
            <span>Budget Strictness</span>
          </div>
          <div class="segmented">
            <button
              type="button"
              class="preset-card ${profile.budgetStrictness === 'strict' ? 'is-selected' : ''}"
              data-action="set-field"
              data-field="budgetStrictness"
              data-value="strict"
            >
              <span class="preset-title">Strict Hard Cap</span>
              <span class="preset-sub">Never exceed ${formatMoney(profile.budgetINR, currency)}</span>
            </button>
            <button
              type="button"
              class="preset-card ${profile.budgetStrictness === 'flexible' ? 'is-selected' : ''}"
              data-action="set-field"
              data-field="budgetStrictness"
              data-value="flexible"
            >
              <span class="preset-title">Flexible (+15%)</span>
              <span class="preset-sub">Allow up to ${formatMoney(Math.round(profile.budgetINR * 1.15), currency)}</span>
            </button>
          </div>
        </div>
      </div>

      ${errorMsg ? `<div class="form-error" role="alert">${errorMsg}</div>` : ''}

      <div class="onboarding-footer">
        <button type="button" class="btn btn-ghost" data-nav="landing">← Back to Overview</button>
        <button type="button" class="btn btn-primary" data-action="next-step-a" id="step-a-next">
          Continue to Travel Preferences →
        </button>
      </div>
    </div>
  `;
}

function renderStepB(profile, errorMsg) {
  return `
    <div class="card card-elevated">
      <div class="flex-between mb-3">
        <p class="text-secondary text-sm" style="margin-bottom:0;">
          Tell us how you like to experience a place. All optional fields can be skipped or refined anytime.
        </p>
        <button type="button" class="btn btn-ghost btn-sm" data-action="skip-step-b">
          Skip Optional &amp; Continue →
        </button>
      </div>

      <div class="form-section">
        <div class="field-label">
          <span>What Draws You In? (Optional — pick any)</span>
          <span class="field-hint">${profile.interests.length} selected</span>
        </div>
        <div class="chip-grid">
          ${INTEREST_OPTIONS.map((opt) => {
            const selected = profile.interests.includes(opt.id);
            return `
              <button
                type="button"
                class="choice-chip ${selected ? 'is-selected' : ''}"
                aria-pressed="${selected}"
                data-action="toggle-array"
                data-field="interests"
                data-value="${opt.id}"
              >
                ${selected ? '✓ ' : ''}${opt.label}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="form-section">
        <div class="field-label">
          <span>Preferred Travel Pace</span>
        </div>
        <div class="segmented">
          ${PACE_OPTIONS.map((opt) => {
            const selected = profile.pace === opt.id;
            return `
              <button
                type="button"
                class="preset-card ${selected ? 'is-selected' : ''}"
                data-action="set-field"
                data-field="pace"
                data-value="${opt.id}"
              >
                <span class="preset-title">${opt.label}</span>
                <span class="preset-sub">${opt.description}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="form-section input-row">
        <div>
          <label class="field-label" for="accommodation-pref">
            <span>Accommodation Preference</span>
          </label>
          <select id="accommodation-pref" class="select-control" data-field="accommodationPreference">
            ${ACCOMMODATION_TYPE_OPTIONS.map(
              (opt) =>
                `<option value="${opt.id}" ${profile.accommodationPreference === opt.id ? 'selected' : ''}>${opt.label}</option>`
            ).join('')}
          </select>
        </div>

        <div>
          <label class="field-label" for="dietary-pref">
            <span>Food &amp; Dietary Preference</span>
          </label>
          <select id="dietary-pref" class="select-control" data-field="dietary">
            ${DIETARY_OPTIONS.map(
              (opt) => `<option value="${opt.id}" ${profile.dietary === opt.id ? 'selected' : ''}>${opt.label}</option>`
            ).join('')}
          </select>
        </div>
      </div>

      <div class="form-section">
        <div class="field-label">
          <span>Comfort Level</span>
        </div>
        <div class="segmented">
          ${COMFORT_OPTIONS.map((opt) => {
            const selected = profile.comfortLevel === opt.id;
            return `
              <button
                type="button"
                class="preset-card ${selected ? 'is-selected' : ''}"
                data-action="set-field"
                data-field="comfortLevel"
                data-value="${opt.id}"
              >
                <span class="preset-title">${opt.label}</span>
                <span class="preset-sub">${opt.description}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="form-section input-row">
        <div>
          <div class="field-label">
            <span>Crowd Atmosphere</span>
          </div>
          <div class="chip-grid">
            ${CROWD_OPTIONS.map((opt) => {
              const selected = profile.crowdPreference === opt.id;
              return `
                <button
                  type="button"
                  class="choice-chip ${selected ? 'is-selected' : ''}"
                  aria-pressed="${selected}"
                  data-action="set-field"
                  data-field="crowdPreference"
                  data-value="${opt.id}"
                  title="${opt.description}"
                >
                  ${opt.label}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div>
          <div class="field-label">
            <span>Travel Companions</span>
          </div>
          <div class="chip-grid">
            ${COMPANION_OPTIONS.map((opt) => {
              const selected = profile.companions === opt.id;
              return `
                <button
                  type="button"
                  class="choice-chip ${selected ? 'is-selected' : ''}"
                  aria-pressed="${selected}"
                  data-action="set-field"
                  data-field="companions"
                  data-value="${opt.id}"
                >
                  ${opt.label}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="form-section">
        <div class="field-label">
          <span>Accessibility &amp; Essential Needs (Optional)</span>
          <span class="field-hint">Treated as hard filters when selected</span>
        </div>
        <div class="chip-grid">
          ${ACCESSIBILITY_OPTIONS.map((opt) => {
            const selected = profile.accessibility.includes(opt.id);
            return `
              <button
                type="button"
                class="choice-chip ${selected ? 'is-selected' : ''}"
                aria-pressed="${selected}"
                data-action="toggle-array"
                data-field="accessibility"
                data-value="${opt.id}"
              >
                ${selected ? '✓ ' : ''}${opt.label}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      ${errorMsg ? `<div class="form-error" role="alert">${errorMsg}</div>` : ''}

      <div class="onboarding-footer">
        <button type="button" class="btn btn-ghost" data-action="goto-step" data-step="A">← Edit Budget</button>
        <button type="button" class="btn btn-primary" data-action="next-step-b" id="step-b-next">
          Continue to Timing &amp; Origin →
        </button>
      </div>
    </div>
  `;
}

function renderStepC(profile, errorMsg) {
  return `
    <div class="card card-elevated">
      <div class="notice-banner mb-3">
        <strong>Seasonality &amp; Transit Check:</strong> We use your starting city and travel window to estimate transit duration,
        round-trip costs, and seasonal weather trade-offs.
      </div>

      <div class="form-section input-row">
        <div>
          <label class="field-label" for="origin-city">
            <span>Starting City / Region</span>
          </label>
          <select id="origin-city" class="select-control" data-field="originCity">
            ${ORIGIN_HUBS.map(
              (hub) => `<option value="${hub.id}" ${profile.originCity === hub.id ? 'selected' : ''}>${hub.label}</option>`
            ).join('')}
          </select>
        </div>

        <div>
          <label class="field-label" for="step-c-duration">
            <span>Trip Duration (Days)</span>
            <span class="field-hint">${Math.max(1, profile.durationDays - 1)} nights stay</span>
          </label>
          <input
            id="step-c-duration"
            type="number"
            min="2"
            max="14"
            class="input-control"
            value="${profile.durationDays}"
            data-field="durationDays"
          />
        </div>
      </div>

      <div class="form-section input-row">
        <div>
          <label class="field-label" for="preferred-month">
            <span>Preferred Month</span>
          </label>
          <select id="preferred-month" class="select-control" data-field="preferredMonth">
            <option value="any" ${profile.preferredMonth === 'any' ? 'selected' : ''}>Open / Use Season Instead</option>
            ${MONTH_OPTIONS.map(
              (m) => `<option value="${m.id}" ${profile.preferredMonth === m.id ? 'selected' : ''}>${m.label}</option>`
            ).join('')}
          </select>
        </div>

        <div>
          <label class="field-label" for="preferred-season">
            <span>Or Travel Season</span>
          </label>
          <select
            id="preferred-season"
            class="select-control"
            data-field="preferredSeason"
            ${profile.preferredMonth !== 'any' ? 'disabled' : ''}
          >
            <option value="any" ${profile.preferredSeason === 'any' ? 'selected' : ''}>Any Season</option>
            ${SEASON_OPTIONS.map(
              (s) => `<option value="${s.id}" ${profile.preferredSeason === s.id ? 'selected' : ''}>${s.label}</option>`
            ).join('')}
          </select>
        </div>
      </div>

      <div class="form-section input-row">
        <div>
          <div class="field-label">
            <span>Date Flexibility</span>
          </div>
          <div class="segmented">
            <button
              type="button"
              class="preset-card ${profile.dateFlexibility === 'flexible' ? 'is-selected' : ''}"
              data-action="set-field"
              data-field="dateFlexibility"
              data-value="flexible"
            >
              <span class="preset-title">Flexible Dates</span>
              <span class="preset-sub">Optimize for comfort &amp; lower weekend fares</span>
            </button>
            <button
              type="button"
              class="preset-card ${profile.dateFlexibility === 'fixed' ? 'is-selected' : ''}"
              data-action="set-field"
              data-field="dateFlexibility"
              data-value="fixed"
            >
              <span class="preset-title">Fixed Dates</span>
              <span class="preset-sub">Specific departure window</span>
            </button>
          </div>
        </div>

        <div>
          <label class="field-label" for="fixed-start-date">
            <span>Target Start Date (Optional)</span>
          </label>
          <input
            id="fixed-start-date"
            type="date"
            class="input-control"
            value="${profile.startDate || ''}"
            data-field="startDate"
          />
        </div>
      </div>

      ${errorMsg ? `<div class="form-error" role="alert">${errorMsg}</div>` : ''}

      <div class="onboarding-footer">
        <button type="button" class="btn btn-ghost" data-action="goto-step" data-step="B">← Edit Preferences</button>
        <button type="button" class="btn btn-primary btn-lg" data-action="submit-discovery" id="reveal-submit-btn">
          Reveal My Mystery Destination ✨
        </button>
      </div>
    </div>
  `;
}

export function renderOnboardingView(state) {
  const { onboardingStep, profile, onboardingError, completedBudget } = state;

  return `
    <section class="onboarding-shell">
      <div class="container onboarding-container">
        ${renderStepHeader(onboardingStep, completedBudget)}
        ${onboardingStep === 'A' ? renderStepA(profile, onboardingError) : ''}
        ${onboardingStep === 'B' ? renderStepB(profile, onboardingError) : ''}
        ${onboardingStep === 'C' ? renderStepC(profile, onboardingError) : ''}
      </div>
    </section>
  `;
}
