import { RAINVIEWER_MAPS_URL } from '../config/radarConfig';

/**
 * Fetch available past radar frames from RainViewer public API.
 * Strictly uses `radar.past` only (no forecast, satellite, or snow layers).
 */
export async function fetchRainViewerFrames({ signal } = {}) {
  const response = await fetch(RAINVIEWER_MAPS_URL, { signal });
  if (!response.ok) {
    throw new Error(`Radar frames request failed (HTTP ${response.status}).`);
  }

  const data = await response.json();
  const host = typeof data?.host === 'string' ? data.host : '';
  const past = Array.isArray(data?.radar?.past) ? data.radar.past : [];

  if (!host || past.length === 0) {
    throw new Error('No past radar frames are currently available from RainViewer.');
  }

  return past.map((frame) => ({
    time: frame.time,
    path: frame.path,
    tileUrl: `${host}${frame.path}/512/{z}/{x}/{y}/2/1_1.png`,
  }));
}

export function formatIstFrameTime(unixSeconds) {
  if (typeof unixSeconds !== 'number' || Number.isNaN(unixSeconds)) {
    return 'Not available';
  }
  const date = new Date(unixSeconds * 1000);
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
  return `${formatted} IST`;
}

export function formatRelativeMinutesAgo(unixSeconds, nowMs = Date.now()) {
  if (typeof unixSeconds !== 'number' || Number.isNaN(unixSeconds)) {
    return '';
  }
  const diffMin = Math.max(0, Math.round((nowMs - unixSeconds * 1000) / 60000));
  if (diffMin < 1) return 'Just now';
  return `${diffMin} min ago`;
}
