/**
 * Optional REST API client for Mystery Miles Python + SQLite backend.
 * Falls back cleanly to local sessionStorage prototype mode on static hosts (e.g. GitHub Pages).
 */

async function requestJSON(path, options = {}) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 1800);
  try {
    const res = await fetch(path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      signal: controller.signal
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  } finally {
    window.clearTimeout(timer);
  }
}

export async function checkBackendHealth() {
  if (!window.location.protocol.startsWith('http')) return null;
  try {
    return await requestJSON('/api/health', { method: 'GET' });
  } catch {
    return null;
  }
}

export async function fetchPartnerListingsFromApi() {
  const data = await requestJSON('/api/partners/listings', { method: 'GET' });
  return data.listings || [];
}

export async function fetchReportsFromApi() {
  const data = await requestJSON('/api/reports', { method: 'GET' });
  return data.reports || [];
}

export async function submitPartnerListingToApi(payload) {
  const data = await requestJSON('/api/partners/listings', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return data.listing;
}

export async function updatePartnerListingOnApi(listingId, patch) {
  const data = await requestJSON(`/api/partners/listings/${encodeURIComponent(listingId)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch)
  });
  return data.listing;
}

export async function reviewPartnerListingOnApi(listingId, status, reviewNote, ownershipVerified) {
  const data = await requestJSON(`/api/partners/listings/${encodeURIComponent(listingId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, reviewNote, ownershipVerified })
  });
  return data.listing;
}

export async function submitInaccuracyReportToApi(stayId, stayName, reason) {
  const data = await requestJSON(`/api/stays/${encodeURIComponent(stayId)}/report`, {
    method: 'POST',
    body: JSON.stringify({ stayName, reason })
  });
  return data.report;
}

export async function saveJourneyToApi(destinationId, stayId, profile, costBreakdown) {
  const data = await requestJSON('/api/journeys', {
    method: 'POST',
    body: JSON.stringify({ destinationId, stayId, profile, costBreakdown })
  });
  return data.journey;
}
