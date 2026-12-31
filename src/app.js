import { renderLandingView } from './components/landing.js';
import { renderOnboardingView } from './components/onboarding.js';
import { renderRevealView } from './components/reveal.js';
import { renderJourneyView } from './components/journey.js';
import {
  renderFutureEcosystemView,
  renderPartnersPortalView
} from './components/futureModules.js';
import { renderStayDetailModal } from './components/accommodations.js';
import { recommendDestinations } from './engine/recommender.js';
import {
  calculateTripCostBreakdown,
  convertToINR,
  evaluateDestinationAccommodations
} from './engine/budgetCalculator.js';
import {
  createInaccuracyReport,
  createPartnerListingDraft,
  transitionListingStatus,
  updatePartnerListing,
  validatePartnerSubmission
} from './modules/listingManagement.js';
import { defaultAvailabilityProvider } from './modules/availabilityProvider.js';
import {
  checkBackendHealth,
  fetchPartnerListingsFromApi,
  fetchReportsFromApi,
  reviewPartnerListingOnApi,
  submitInaccuracyReportToApi,
  submitPartnerListingToApi,
  updatePartnerListingOnApi
} from './services/apiClient.js';

const STORAGE_KEY = 'mystery_miles_prototype_v1';

function createDefaultPartnerForm() {
  return {
    name: '',
    type: 'homestay',
    contactName: '',
    contactDetails: '',
    destinationId: 'puducherry',
    locationArea: '',
    roomTypeLabel: 'Standard Guest Room',
    pricingUnit: 'per_room_night',
    maxGuestsPerUnit: 2,
    illustrativeNightlyRate: 1800,
    amenities: ['Wi-Fi', 'Breakfast Included'],
    accessibilityFeatures: [],
    description: '',
    policies: 'Check-in 1:00 PM / Check-out 11:00 AM (illustrative)',
    photoNotes: 'Courtyard view, Guest room',
    verificationDocNote: 'Property authorization / registration certificate (future backend KYC)'
  };
}

function createInitialState() {
  return {
    view: 'landing', // 'landing' | 'onboarding' | 'reveal' | 'journey' | 'ecosystem'
    onboardingStep: 'A', // 'A' | 'B' | 'C'
    completedBudget: false,
    onboardingError: '',
    isRevealing: false,
    profile: {
      currency: 'INR',
      budgetPresetId: 'value_sweet',
      isCustomBudget: false,
      budgetINR: 30000,
      travellers: 2,
      includeTransport: true,
      durationDays: 4,
      budgetStrictness: 'strict',
      interests: ['nature', 'culture', 'food'],
      pace: 'balanced',
      accommodationPreference: 'any',
      dietary: 'no_restrictions',
      comfortLevel: 'comfortable',
      crowdPreference: 'moderate',
      companions: 'friends',
      accessibility: [],
      preferredMonth: 'nov',
      preferredSeason: 'autumn',
      dateFlexibility: 'flexible',
      startDate: '',
      originCity: 'delhi'
    },
    recommendations: null,
    selectedDestinationId: null,
    selectedStayId: null,
    activeCostBreakdown: null,
    stayFilters: {
      type: 'all',
      maxNightlyINR: '',
      amenity: 'all',
      minCapacity: '',
      accessibility: 'all',
      withinBudgetOnly: true
    },
    modalStayId: null,
    modalFeedback: null,
    partnerForm: createDefaultPartnerForm(),
    partnerFormError: '',
    partnerFormSuccess: '',
    partnerListings: [],
    editingListingId: null,
    inaccuracyReports: [],
    backendConnected: false
  };
}

let state = loadState();

function loadState() {
  const defaults = createInitialState();
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      profile: {
        ...defaults.profile,
        ...(parsed.profile || {})
      },
      stayFilters: {
        ...defaults.stayFilters,
        ...(parsed.stayFilters || {})
      },
      partnerForm: {
        ...defaults.partnerForm,
        ...(parsed.partnerForm || {})
      },
      isRevealing: false,
      modalStayId: null,
      modalFeedback: null
    };
  } catch {
    return defaults;
  }
}

function saveState() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function getApprovedPartnerListings() {
  return (state.partnerListings || []).filter((l) => l.listingStatus === 'approved');
}

function getCurrentEvaluatedStays(destinationId) {
  return evaluateDestinationAccommodations(
    destinationId,
    state.profile,
    state.stayFilters,
    getApprovedPartnerListings()
  );
}

function syncActiveCostBreakdown() {
  if (!state.recommendations || !state.recommendations.allFeasible.length) {
    state.activeCostBreakdown = null;
    return;
  }
  const match =
    state.recommendations.allFeasible.find((r) => r.destination.id === state.selectedDestinationId) ||
    state.recommendations.primaryMatch;

  if (!match) {
    state.activeCostBreakdown = null;
    return;
  }

  state.selectedDestinationId = match.destination.id;
  const approvedExtra = getApprovedPartnerListings();
  const stays = evaluateDestinationAccommodations(
    match.destination.id,
    state.profile,
    {},
    approvedExtra
  );
  const stay = stays.find((s) => s.id === state.selectedStayId) || match.recommendedStay;
  state.selectedStayId = stay ? stay.id : null;
  state.activeCostBreakdown = calculateTripCostBreakdown(
    match.destination,
    state.profile,
    stay,
    approvedExtra
  );
}

function runRecommendationEngine({ immediate = false } = {}) {
  const execute = () => {
    const approvedExtra = getApprovedPartnerListings();
    const results = recommendDestinations(state.profile, undefined, approvedExtra);
    state.recommendations = results;
    if (results.primaryMatch) {
      state.selectedDestinationId = results.primaryMatch.destination.id;
      state.selectedStayId = results.primaryMatch.recommendedStay
        ? results.primaryMatch.recommendedStay.id
        : null;
    } else {
      state.selectedDestinationId = null;
      state.selectedStayId = null;
    }
    syncActiveCostBreakdown();
    state.isRevealing = false;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  state.view = 'reveal';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (immediate || prefersReducedMotion) {
    execute();
  } else {
    state.isRevealing = true;
    render();
    window.setTimeout(execute, 450);
  }
}

function updateHeaderNav() {
  const navLinks = document.querySelectorAll('.nav-link[data-nav]');
  navLinks.forEach((btn) => {
    const target = btn.getAttribute('data-nav');
    btn.classList.toggle('is-active', state.view === target);
  });

  const revealBtn = document.getElementById('nav-reveal-btn');
  const journeyBtn = document.getElementById('nav-journey-btn');
  const hasRecommendations = Boolean(state.recommendations);
  const hasFeasibleMatch = Boolean(state.recommendations && state.recommendations.primaryMatch);

  if (revealBtn) revealBtn.disabled = !hasRecommendations;
  if (journeyBtn) journeyBtn.disabled = !hasFeasibleMatch;
}

function renderModal() {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  if (!state.modalStayId || !state.recommendations) {
    modalRoot.innerHTML = '';
    return;
  }

  const match =
    state.recommendations.allFeasible.find((r) => r.destination.id === state.selectedDestinationId) ||
    state.recommendations.primaryMatch;

  if (!match) {
    modalRoot.innerHTML = '';
    return;
  }

  const stays = getCurrentEvaluatedStays(match.destination.id);
  const stay = stays.find((s) => s.id === state.modalStayId);
  if (!stay) {
    modalRoot.innerHTML = '';
    return;
  }

  modalRoot.innerHTML = renderStayDetailModal(
    stay,
    match.destination,
    state.profile.currency,
    stay.id === state.selectedStayId,
    state.modalFeedback
  );
}

function render() {
  const root = document.getElementById('app-root');
  if (!root) return;

  if ((state.view === 'reveal' || state.view === 'journey') && !state.completedBudget) {
    state.view = 'onboarding';
    state.onboardingStep = 'A';
  }

  let html = '';
  if (state.view === 'landing') {
    html = renderLandingView();
  } else if (state.view === 'onboarding') {
    html = renderOnboardingView(state);
  } else if (state.view === 'reveal') {
    html = renderRevealView(state);
  } else if (state.view === 'journey') {
    html = renderJourneyView(state);
  } else if (state.view === 'partners') {
    html = renderPartnersPortalView(state);
  } else if (state.view === 'ecosystem') {
    html = renderFutureEcosystemView(state);
  }

  root.innerHTML = html;
  updateHeaderNav();
  renderModal();
  saveState();
}

function validateStepA() {
  if (!Number.isFinite(state.profile.budgetINR) || state.profile.budgetINR < 3000) {
    state.onboardingError = 'Please enter a realistic total trip budget (at least ₹3,000 or equivalent).';
    return false;
  }
  if (!Number.isFinite(state.profile.travellers) || state.profile.travellers < 1 || state.profile.travellers > 12) {
    state.onboardingError = 'Number of travellers must be between 1 and 12.';
    return false;
  }
  if (!Number.isFinite(state.profile.durationDays) || state.profile.durationDays < 2 || state.profile.durationDays > 14) {
    state.onboardingError = 'Trip duration must be between 2 and 14 days.';
    return false;
  }
  state.onboardingError = '';
  state.completedBudget = true;
  return true;
}

function closeMobileNav() {
  const nav = document.getElementById('primary-nav');
  const menuBtn = document.getElementById('mobile-menu-btn');
  if (nav && nav.classList.contains('is-open')) {
    nav.classList.remove('is-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }
}

document.addEventListener('click', (event) => {
  const navTarget = event.target.closest('[data-nav]');
  if (navTarget && !navTarget.disabled) {
    const view = navTarget.getAttribute('data-nav');
    state.view = view;
    closeMobileNav();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  const action = actionEl.getAttribute('data-action');

  switch (action) {
    case 'start-exploring':
      state.view = 'onboarding';
      state.onboardingStep = 'A';
      state.onboardingError = '';
      closeMobileNav();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;

    case 'reset-session':
      sessionStorage.removeItem(STORAGE_KEY);
      state = createInitialState();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;

    case 'goto-step': {
      const targetStep = actionEl.getAttribute('data-step');
      if (targetStep !== 'A' && !validateStepA()) {
        render();
        return;
      }
      state.onboardingStep = targetStep;
      state.onboardingError = '';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    }

    case 'dec-travellers':
      state.profile.travellers = Math.max(1, state.profile.travellers - 1);
      render();
      break;

    case 'inc-travellers':
      state.profile.travellers = Math.min(12, state.profile.travellers + 1);
      render();
      break;

    case 'select-budget-preset':
      state.profile.isCustomBudget = false;
      state.profile.budgetPresetId = actionEl.getAttribute('data-preset-id');
      state.profile.budgetINR = Number(actionEl.getAttribute('data-amount-inr')) || 30000;
      state.onboardingError = '';
      render();
      break;

    case 'set-field': {
      const field = actionEl.getAttribute('data-field');
      let value = actionEl.getAttribute('data-value');
      if (value === 'true') value = true;
      if (value === 'false') value = false;
      state.profile[field] = value;
      render();
      break;
    }

    case 'toggle-array': {
      const field = actionEl.getAttribute('data-field');
      const value = actionEl.getAttribute('data-value');
      const list = state.profile[field] || [];
      state.profile[field] = list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value];
      render();
      break;
    }

    case 'next-step-a':
      if (validateStepA()) {
        state.onboardingStep = 'B';
      }
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;

    case 'skip-step-b':
    case 'next-step-b':
      state.onboardingStep = 'C';
      state.onboardingError = '';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;

    case 'submit-discovery':
      if (!validateStepA()) {
        state.onboardingStep = 'A';
        render();
        return;
      }
      runRecommendationEngine();
      break;

    case 'explore-journey':
      state.view = 'journey';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;

    case 'edit-preferences':
      state.view = 'onboarding';
      state.onboardingStep = 'B';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;

    case 'scroll-to-alternatives': {
      const altEl = document.getElementById('alternatives-section');
      if (altEl) altEl.scrollIntoView({ behavior: 'smooth' });
      break;
    }

    case 'select-destination': {
      const destId = actionEl.getAttribute('data-destination-id');
      state.selectedDestinationId = destId;
      const match = state.recommendations.allFeasible.find((r) => r.destination.id === destId);
      state.selectedStayId = match && match.recommendedStay ? match.recommendedStay.id : null;
      syncActiveCostBreakdown();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      break;
    }

    case 'select-stay':
      state.selectedStayId = actionEl.getAttribute('data-stay-id');
      syncActiveCostBreakdown();
      render();
      break;

    case 'select-stay-and-close':
      state.selectedStayId = actionEl.getAttribute('data-stay-id');
      state.modalStayId = null;
      state.modalFeedback = null;
      syncActiveCostBreakdown();
      render();
      break;

    case 'view-stay-details':
      state.modalStayId = actionEl.getAttribute('data-stay-id');
      state.modalFeedback = null;
      renderModal();
      break;

    case 'check-sample-availability': {
      const stayId = actionEl.getAttribute('data-stay-id');
      const stays = getCurrentEvaluatedStays(state.selectedDestinationId);
      const stay = stays.find((s) => s.id === stayId);
      if (stay) {
        const res = defaultAvailabilityProvider.checkIllustrativeAvailability(stay, state.profile);
        state.modalFeedback = `${res.availabilityStatus}. ${res.disclaimer}`;
        renderModal();
      }
      break;
    }

    case 'demo-enquiry-preview': {
      const stayId = actionEl.getAttribute('data-stay-id');
      const stays = getCurrentEvaluatedStays(state.selectedDestinationId);
      const stay = stays.find((s) => s.id === stayId);
      if (stay) {
        const res = defaultAvailabilityProvider.createDemoEnquiryPreview(stay, state.profile);
        state.modalFeedback = res.summary;
        renderModal();
      }
      break;
    }

    case 'report-stay-inaccuracy': {
      const stayId = actionEl.getAttribute('data-stay-id');
      const stays = getCurrentEvaluatedStays(state.selectedDestinationId);
      const stay = stays.find((s) => s.id === stayId);
      if (stay) {
        const reason = 'Flagged by traveller for price, distance, or accessibility review';
        if (state.backendConnected) {
          submitInaccuracyReportToApi(stay.id, stay.name, reason)
            .then((report) => {
              state.inaccuracyReports = [report, ...(state.inaccuracyReports || [])];
              state.modalFeedback =
                'Thank you — inaccuracy report saved to SQLite backend (visible in Hotel Partners -> Listing Management).';
              saveState();
              renderModal();
            })
            .catch(() => {
              const report = createInaccuracyReport(stay.id, stay.name, reason);
              state.inaccuracyReports = [report, ...(state.inaccuracyReports || [])];
              state.modalFeedback = 'Logged in session fallback.';
              saveState();
              renderModal();
            });
        } else {
          const report = createInaccuracyReport(stay.id, stay.name, reason);
          state.inaccuracyReports = [report, ...(state.inaccuracyReports || [])];
          state.modalFeedback =
            'Thank you — inaccuracy report logged in your prototype session (visible in Hotel Partners -> Listing Management).';
          saveState();
          renderModal();
        }
      }
      break;
    }

    case 'close-modal':
      state.modalStayId = null;
      state.modalFeedback = null;
      renderModal();
      break;

    case 'close-modal-backdrop':
      if (event.target === actionEl) {
        state.modalStayId = null;
        state.modalFeedback = null;
        renderModal();
      }
      break;

    case 'quick-filter-stay-type':
      state.stayFilters.type = actionEl.getAttribute('data-stay-type') || 'all';
      render();
      break;

    case 'toggle-within-budget-stays':
      state.stayFilters.withinBudgetOnly = Boolean(actionEl.checked);
      render();
      break;

    case 'reset-stay-filters':
      state.stayFilters = {
        type: 'all',
        maxNightlyINR: '',
        amenity: 'all',
        minCapacity: '',
        accessibility: 'all',
        withinBudgetOnly: true
      };
      render();
      break;

    case 'relax-flexible-budget':
      state.profile.budgetStrictness = 'flexible';
      runRecommendationEngine({ immediate: true });
      break;

    case 'relax-exclude-transport':
      state.profile.includeTransport = false;
      runRecommendationEngine({ immediate: true });
      break;

    // Partner Registration & Listing Management Actions
    case 'toggle-pr-array': {
      const field = actionEl.getAttribute('data-pr-field');
      const value = actionEl.getAttribute('data-value');
      const list = state.partnerForm[field] || [];
      state.partnerForm[field] = list.includes(value)
        ? list.filter((x) => x !== value)
        : [...list, value];
      render();
      break;
    }

    case 'submit-partner-listing': {
      const errors = validatePartnerSubmission(state.partnerForm);
      if (errors.length > 0) {
        state.partnerFormError = errors.join(' ');
        state.partnerFormSuccess = '';
        render();
        return;
      }
      const payload = { ...state.partnerForm };
      if (state.backendConnected) {
        submitPartnerListingToApi(payload)
          .then((created) => {
            state.partnerListings = [created, ...(state.partnerListings || [])];
            state.partnerForm = createDefaultPartnerForm();
            state.partnerFormError = '';
            state.partnerFormSuccess = `Draft "${created.name}" saved to SQLite with status: Pending Verification.`;
            render();
          })
          .catch((err) => {
            state.partnerFormError = err.message || 'Could not save listing to backend.';
            render();
          });
      } else {
        const draft = createPartnerListingDraft(payload);
        state.partnerListings = [draft, ...(state.partnerListings || [])];
        state.partnerForm = createDefaultPartnerForm();
        state.partnerFormError = '';
        state.partnerFormSuccess = `Draft "${draft.name}" submitted with status: Pending Verification (Prototype). Manage or review it below.`;
        render();
      }
      break;
    }

    case 'edit-partner-listing':
      state.editingListingId = actionEl.getAttribute('data-listing-id');
      render();
      break;

    case 'cancel-edit-listing':
      state.editingListingId = null;
      render();
      break;

    case 'save-edited-listing': {
      const listingId = actionEl.getAttribute('data-listing-id');
      const rateEl = document.getElementById('edit-listing-rate');
      const roomEl = document.getElementById('edit-listing-room');
      const availEl = document.getElementById('edit-listing-avail');
      const patch = {
        illustrativeNightlyRate: rateEl ? Number(rateEl.value) : undefined,
        roomTypeLabel: roomEl ? roomEl.value : undefined,
        demoAvailability: availEl ? availEl.value : undefined
      };
      if (state.backendConnected) {
        updatePartnerListingOnApi(listingId, patch)
          .then((updated) => {
            state.partnerListings = state.partnerListings.map((l) =>
              l.id === listingId ? updated : l
            );
            state.editingListingId = null;
            if (state.recommendations) {
              state.recommendations = recommendDestinations(
                state.profile,
                undefined,
                getApprovedPartnerListings()
              );
              syncActiveCostBreakdown();
            }
            render();
          })
          .catch(() => {
            state.partnerListings = updatePartnerListing(state.partnerListings, listingId, patch);
            state.editingListingId = null;
            render();
          });
      } else {
        state.partnerListings = updatePartnerListing(state.partnerListings, listingId, patch);
        state.editingListingId = null;
        if (state.recommendations) {
          state.recommendations = recommendDestinations(
            state.profile,
            undefined,
            getApprovedPartnerListings()
          );
          syncActiveCostBreakdown();
        }
        render();
      }
      break;
    }

    case 'review-listing': {
      const listingId = actionEl.getAttribute('data-listing-id');
      const status = actionEl.getAttribute('data-status');
      const reviewNote = `Demo review set status to ${status}`;
      const ownershipVerified = status === 'approved';
      if (state.backendConnected) {
        reviewPartnerListingOnApi(listingId, status, reviewNote, ownershipVerified)
          .then((updated) => {
            state.partnerListings = state.partnerListings.map((l) =>
              l.id === listingId ? updated : l
            );
            if (state.recommendations) {
              state.recommendations = recommendDestinations(
                state.profile,
                undefined,
                getApprovedPartnerListings()
              );
              syncActiveCostBreakdown();
            }
            render();
          })
          .catch(() => {
            state.partnerListings = transitionListingStatus(
              state.partnerListings,
              listingId,
              status,
              reviewNote,
              ownershipVerified
            );
            render();
          });
      } else {
        state.partnerListings = transitionListingStatus(
          state.partnerListings,
          listingId,
          status,
          reviewNote,
          ownershipVerified
        );
        if (state.recommendations) {
          state.recommendations = recommendDestinations(
            state.profile,
            undefined,
            getApprovedPartnerListings()
          );
          syncActiveCostBreakdown();
        }
        render();
      }
      break;
    }

    default:
      break;
  }
});

document.addEventListener('change', (event) => {
  const target = event.target;

  if (target.matches('[data-field]')) {
    const field = target.getAttribute('data-field');
    let value = target.value;
    if (field === 'durationDays') {
      value = Math.max(2, Math.min(14, Number(value) || 4));
    }
    state.profile[field] = value;
    render();
    return;
  }

  if (target.matches('[data-action="custom-budget"]')) {
    const rawVal = Number(target.value);
    state.profile.isCustomBudget = true;
    state.profile.budgetPresetId = null;
    state.profile.budgetINR = convertToINR(rawVal, state.profile.currency);
    render();
    return;
  }

  if (target.matches('[data-stay-filter]')) {
    const filterKey = target.getAttribute('data-stay-filter');
    state.stayFilters[filterKey] = target.value;
    render();
    return;
  }

  if (target.matches('[data-pr-field]')) {
    const field = target.getAttribute('data-pr-field');
    state.partnerForm[field] = target.value;
    saveState();
  }
});

document.addEventListener('input', (event) => {
  const target = event.target;
  if (target.matches('[data-action="custom-budget"]')) {
    const rawVal = Number(target.value);
    state.profile.isCustomBudget = true;
    state.profile.budgetPresetId = null;
    state.profile.budgetINR = convertToINR(rawVal, state.profile.currency);
    document
      .querySelectorAll('[data-action="select-budget-preset"].is-selected')
      .forEach((el) => el.classList.remove('is-selected'));
    saveState();
    return;
  }

  if (target.matches('[data-pr-field]')) {
    const field = target.getAttribute('data-pr-field');
    state.partnerForm[field] = target.value;
    saveState();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.modalStayId) {
    state.modalStayId = null;
    state.modalFeedback = null;
    renderModal();
  }
});

const mobileBtn = document.getElementById('mobile-menu-btn');
if (mobileBtn) {
  mobileBtn.addEventListener('click', () => {
    const nav = document.getElementById('primary-nav');
    if (!nav) return;
    const isOpen = nav.classList.toggle('is-open');
    mobileBtn.setAttribute('aria-expanded', String(isOpen));
  });
}

async function hydrateFromBackend() {
  const health = await checkBackendHealth();
  if (!health || health.status !== 'ok') {
    state.backendConnected = false;
    return;
  }
  state.backendConnected = true;
  try {
    const [listings, reports] = await Promise.all([
      fetchPartnerListingsFromApi(),
      fetchReportsFromApi()
    ]);
    state.partnerListings = listings;
    state.inaccuracyReports = reports;
    if (state.recommendations) {
      state.recommendations = recommendDestinations(
        state.profile,
        undefined,
        getApprovedPartnerListings()
      );
      syncActiveCostBreakdown();
    }
    render();
  } catch {
    // Keep existing local state cleanly
  }
}

render();
hydrateFromBackend();
