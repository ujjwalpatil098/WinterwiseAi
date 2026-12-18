import { getAuthIdToken, isAuthConfigured } from './authService';

const ACCOUNT_API_URL = (import.meta.env.VITE_ACCOUNT_API_URL ?? '').trim();

export function isAccountApiConfigured() {
  return Boolean(ACCOUNT_API_URL) && isAuthConfigured();
}

function createInitialDemoAccount(user) {
  return {
    profile: {
      displayName: user?.name || 'Demo Explorer',
      email: user?.email || 'demo@winterwise.local',
      homeRegion: 'Maharashtra',
    },
    savedPlaces: [
      {
        id: 'default-nashik',
        name: 'Nashik',
        taluka: '',
        district: 'Nashik',
        state: 'Maharashtra',
        latitude: 19.9975,
        longitude: 73.7898,
      },
    ],
    savedTravelPlans: [
      {
        id: 'plan-shimla-demo',
        destinationId: 'shimla',
        name: 'Shimla',
        state: 'Himachal Pradesh',
        days: 4,
        notes: 'Ridge walk & winter layers',
      },
    ],
    preparationChecklist: [],
    lifestyleChecklist: [],
    preferences: {
      temperatureUnit: 'C',
      defaultActivity: 'sightseeing',
      saveChatHistory: false,
    },
    chatHistory: [],
    notifications: {
      coldWaveAlerts: false,
      fogAdvisories: false,
      weeklyDigest: false,
    },
  };
}

let inMemoryDemoAccount = null;

export async function fetchAccountData(user, { signal } = {}) {
  if (!isAccountApiConfigured()) {
    if (!inMemoryDemoAccount) {
      inMemoryDemoAccount = createInitialDemoAccount(user);
    }
    return { data: structuredClone(inMemoryDemoAccount), isDemo: true };
  }

  const token = await getAuthIdToken();
  if (!token) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  const response = await fetch(ACCOUNT_API_URL, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    signal,
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      payload?.error?.message || `Unable to load account (HTTP ${response.status}).`
    );
  }

  return { data: payload.account, isDemo: false };
}

export async function saveAccountData(accountData, { signal } = {}) {
  if (!isAccountApiConfigured()) {
    inMemoryDemoAccount = structuredClone(accountData);
    return { data: structuredClone(inMemoryDemoAccount), isDemo: true };
  }

  const token = await getAuthIdToken();
  if (!token) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  const response = await fetch(ACCOUNT_API_URL, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ account: accountData }),
    signal,
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      payload?.error?.message || `Unable to save account (HTTP ${response.status}).`
    );
  }

  return { data: payload.account, isDemo: false };
}

export async function deleteAccountData({ signal } = {}) {
  if (!isAccountApiConfigured()) {
    inMemoryDemoAccount = null;
    return { deleted: true, isDemo: true };
  }

  const token = await getAuthIdToken();
  if (!token) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  const response = await fetch(ACCOUNT_API_URL, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    signal,
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      payload?.error?.message || `Unable to delete account data (HTTP ${response.status}).`
    );
  }

  return { deleted: true, isDemo: false };
}
