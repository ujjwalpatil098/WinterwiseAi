const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';
const MIN_REQUEST_INTERVAL_MS = 1100;

export const OSM_ATTRIBUTION_URL = 'https://www.openstreetmap.org/copyright';

const searchCache = new Map();
const reverseCache = new Map();

let lastRequestTime = 0;
let requestQueue = Promise.resolve();

function scheduleRateLimited(taskFn, signal) {
  const run = async () => {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const elapsed = Date.now() - lastRequestTime;
    const waitMs = Math.max(0, MIN_REQUEST_INTERVAL_MS - elapsed);
    if (waitMs > 0) {
      await new Promise((resolve, reject) => {
        const timer = window.setTimeout(() => {
          signal?.removeEventListener('abort', onAbort);
          resolve();
        }, waitMs);
        const onAbort = () => {
          window.clearTimeout(timer);
          reject(new DOMException('Aborted', 'AbortError'));
        };
        signal?.addEventListener('abort', onAbort, { once: true });
      });
    }
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    lastRequestTime = Date.now();
    return taskFn();
  };

  const next = requestQueue.then(run, run);
  requestQueue = next.catch(() => {});
  return next;
}

function normalizeNominatimPlace(item, fallbackLat, fallbackLon) {
  const addr = item?.address ?? {};
  const primary =
    addr.village ||
    addr.hamlet ||
    addr.town ||
    addr.city ||
    addr.suburb ||
    addr.municipality ||
    item?.name ||
    '';

  const rawTaluka =
    addr.subdistrict || addr.tehsil || addr.taluk || addr.county || '';
  const rawDistrict = addr.state_district || addr.district || '';
  const state = addr.state || '';
  const country = addr.country || '';
  const countryCode = (addr.country_code || '').toLowerCase();

  const seen = new Set();
  if (primary) seen.add(primary.toLowerCase());

  let taluka = '';
  if (rawTaluka && !seen.has(rawTaluka.toLowerCase())) {
    taluka = rawTaluka;
    seen.add(rawTaluka.toLowerCase());
  }

  let district = '';
  if (rawDistrict && !seen.has(rawDistrict.toLowerCase())) {
    district = rawDistrict;
    seen.add(rawDistrict.toLowerCase());
  }

  const lat = Number(item?.lat ?? fallbackLat);
  const lon = Number(item?.lon ?? fallbackLon);

  return {
    id: `nom-${item?.place_id ?? `${lat}-${lon}`}`,
    name: primary || (item?.display_name?.split(',')[0]?.trim() ?? ''),
    taluka,
    district,
    state,
    country,
    countryCode,
    latitude: lat,
    longitude: lon,
  };
}

/**
 * Search places in India (villages, towns, talukas, cities) using OpenStreetMap Nominatim.
 * Must only be invoked on explicit user submit (no autocomplete).
 */
export async function searchPlaces(query, { signal } = {}) {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const cacheKey = trimmed.toLowerCase();
  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey);
  }

  const results = await scheduleRateLimited(async () => {
    const params = new URLSearchParams({
      q: trimmed,
      countrycodes: 'in',
      addressdetails: '1',
      format: 'jsonv2',
      limit: '6',
      'accept-language': 'en',
    });

    const response = await fetch(
      `${NOMINATIM_BASE_URL}/search?${params.toString()}`,
      {
        headers: { Accept: 'application/json' },
        signal,
      }
    );

    if (!response.ok) {
      throw new Error(`Place search failed (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) return [];

    return data
      .map((item) => normalizeNominatimPlace(item))
      .filter((place) => place.name && !Number.isNaN(place.latitude));
  }, signal);

  searchCache.set(cacheKey, results);
  return results;
}

/**
 * Reverse-geocode coordinates to Village/Town, Taluka, District, State using Nominatim.
 * Returns null if no named place is found.
 */
export async function reverseGeocode(latitude, longitude, { signal } = {}) {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    return null;
  }

  const cacheKey = `${latitude.toFixed(4)},${longitude.toFixed(4)}`;
  if (reverseCache.has(cacheKey)) {
    return reverseCache.get(cacheKey);
  }

  const place = await scheduleRateLimited(async () => {
    const params = new URLSearchParams({
      lat: String(latitude),
      lon: String(longitude),
      addressdetails: '1',
      format: 'jsonv2',
      zoom: '14',
      'accept-language': 'en',
    });

    const response = await fetch(
      `${NOMINATIM_BASE_URL}/reverse?${params.toString()}`,
      {
        headers: { Accept: 'application/json' },
        signal,
      }
    );

    if (!response.ok) {
      throw new Error(`Reverse geocoding failed (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (!data || data.error) return null;

    const normalized = normalizeNominatimPlace(data, latitude, longitude);
    return normalized.name ? normalized : null;
  }, signal);

  reverseCache.set(cacheKey, place);
  return place;
}
