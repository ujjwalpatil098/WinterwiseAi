import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Bot,
  CheckCircle2,
  CloudOff,
  Compass,
  Info,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import LocationSearchBar from '../components/weather/LocationSearchBar';
import { ACTIVITY_OPTIONS, PREPARATION_STORAGE_KEY } from '../config/preparationConfig';
import { LIFESTYLE_STORAGE_KEY } from '../config/lifestyleConfig';
import { TRAVEL_DESTINATIONS } from '../config/travelConfig';
import { DEFAULT_LOCATION } from '../config/weatherConfig';
import { useAuth } from '../context/useAuth';
import {
  deleteAccountData,
  fetchAccountData,
  isAccountApiConfigured,
  saveAccountData,
} from '../services/accountApi';
import { reverseGeocode, searchPlaces } from '../services/geocodingApi';
import { formatLocationLabel } from '../utils/weatherHelpers';

function countCheckedItems(storageKey) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return 0;
    return Object.values(parsed).filter(Boolean).length;
  } catch {
    return 0;
  }
}

export default function AccountPage() {
  const { user, isDemoMode, logout } = useAuth();
  const isApiDemo = isDemoMode || !isAccountApiConfigured();

  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [retryTick, setRetryTick] = useState(0);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const [selectedSearchPlace, setSelectedSearchPlace] = useState(DEFAULT_LOCATION);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState(null);
  const [newTravelId, setNewTravelId] = useState(TRAVEL_DESTINATIONS[0].id);

  const searchRequestIdRef = useRef(0);
  const searchAbortRef = useRef(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchAccountData(user, { signal: controller.signal })
      .then(({ data }) => {
        if (!active) return;
        setAccount(data);
        setError('');
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setError(err?.message || 'Unable to load account data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [user, retryTick]);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
    };
  }, []);

  const persistUpdate = useCallback(async (updater, message = 'Changes saved.') => {
    setSaving(true);
    setSaveMessage('');
    setError('');
    try {
      let nextData = null;
      setAccount((prev) => {
        nextData = typeof updater === 'function' ? updater(prev) : updater;
        return nextData;
      });
      const res = await saveAccountData(nextData);
      setAccount(res.data);
      setSaveMessage(message);
    } catch (err) {
      setError(err?.message || 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  }, []);

  const handleSearchSubmit = async (event) => {
    event?.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;
    const requestId = ++searchRequestIdRef.current;

    setSearching(true);
    setSearchError(null);
    setHasSearched(true);

    try {
      const places = await searchPlaces(trimmed, { signal: controller.signal });
      if (requestId !== searchRequestIdRef.current) return;
      setSearchResults(places);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (requestId !== searchRequestIdRef.current) return;
      setSearchResults([]);
      setSearchError('Could not search places in India right now. Please retry.');
    } finally {
      if (requestId === searchRequestIdRef.current) {
        setSearching(false);
      }
    }
  };

  const handleAddPlace = (place) => {
    setSelectedSearchPlace(place);
    setSearchResults([]);
    setHasSearched(false);
    setSearchError(null);
    setLocationNotice(null);

    if (!account) return;
    const alreadyExists = account.savedPlaces.some(
      (p) => p.name === place.name && p.state === place.state
    );
    if (alreadyExists) {
      setSaveMessage(`${place.name} is already in your saved places.`);
      return;
    }

    persistUpdate(
      (prev) => ({
        ...prev,
        savedPlaces: [...prev.savedPlaces, place],
      }),
      `Added ${place.name} to saved places.`
    );
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationNotice('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setLocationNotice(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        let resolved = null;
        try {
          resolved = await reverseGeocode(lat, lon);
        } catch {
          resolved = null;
        }
        setLocating(false);
        const place = resolved || {
          id: `loc-${Date.now()}`,
          name: 'Your Location',
          taluka: '',
          district: '',
          state: `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`,
          latitude: lat,
          longitude: lon,
        };
        handleAddPlace(place);
      },
      () => {
        setLocating(false);
        setLocationNotice('Location permission was denied.');
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleAddTravelPlan = () => {
    const dest = TRAVEL_DESTINATIONS.find((d) => d.id === newTravelId);
    if (!dest || !account) return;
    if (account.savedTravelPlans.some((p) => p.destinationId === dest.id)) {
      setSaveMessage(`${dest.name} is already in your travel plans.`);
      return;
    }
    persistUpdate(
      (prev) => ({
        ...prev,
        savedTravelPlans: [
          ...prev.savedTravelPlans,
          {
            id: `plan-${dest.id}`,
            destinationId: dest.id,
            name: dest.name,
            state: dest.state,
            days: dest.recommendedDays,
            notes: `Best months: ${dest.bestMonths}`,
          },
        ],
      }),
      `Saved ${dest.name} travel plan.`
    );
  };

  const handleDeleteAllData = async () => {
    setSaving(true);
    setError('');
    try {
      await deleteAccountData();
      try {
        window.localStorage.removeItem(PREPARATION_STORAGE_KEY);
        window.localStorage.removeItem(LIFESTYLE_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      setConfirmDeleteAll(false);
      setRetryTick((prev) => prev + 1);
      setSaveMessage('All saved account data has been deleted.');
    } catch (err) {
      setError(err?.message || 'Unable to delete account data.');
    } finally {
      setSaving(false);
    }
  };

  const prepCheckedCount = countCheckedItems(PREPARATION_STORAGE_KEY);
  const lifeCheckedCount = countCheckedItems(LIFESTYLE_STORAGE_KEY);

  return (
    <>
      <PageHeader
        title="My Account"
        description="Manage your profile, saved Indian places, travel plans, checklists, and winter preferences."
        badge={isApiDemo ? 'Demo Mode' : 'Signed In'}
        icon={User}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {isApiDemo && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-amber bg-white/95 px-4 py-3 text-xs sm:text-sm text-ink shadow-sm"
          >
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber" aria-hidden="true" />
            <span>
              <strong>Demo mode:</strong> Account data is stored in memory only
              until Amazon Cognito and the Account API are configured.
            </span>
          </div>
        )}

        {saveMessage && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-2xl border border-cyan/50 bg-ice-blue px-4 py-3 text-xs sm:text-sm text-navy shadow-sm"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-winter-blue" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
        )}

        {loading && (
          <Card>
            <div className="flex items-center gap-3 text-ink-muted" role="status">
              <RefreshCw className="h-5 w-5 animate-spin text-winter-blue" aria-hidden="true" />
              <span className="text-sm font-medium">Loading your account...</span>
            </div>
          </Card>
        )}

        {!loading && error && (
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4" role="alert">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber text-ink">
                  <CloudOff className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-ink">Account error</h2>
                  <p className="mt-1 text-sm text-ink-muted">{error}</p>
                </div>
              </div>
              <Button
                type="button"
                variant="primary"
                onClick={() => setRetryTick((prev) => prev + 1)}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retry
              </Button>
            </div>
          </Card>
        )}

        {!loading && account && (
          <>
            {/* Profile */}
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-frost-gray pb-4">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-winter-blue" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-ink">Profile</h2>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={logout}>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </Button>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="profile-name" className="block text-xs font-semibold text-ink-muted">
                    Display Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={account.profile.displayName}
                    onChange={(e) =>
                      setAccount((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, displayName: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-frost-gray bg-snow px-3 py-2 text-sm text-ink focus:border-winter-blue focus:outline-none"
                  />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-ink-muted">
                    Email
                  </span>
                  <div className="mt-1 rounded-xl border border-frost-gray bg-snow px-3 py-2 text-sm text-ink-muted truncate">
                    {user?.email || account.profile.email}
                  </div>
                </div>
                <div>
                  <label htmlFor="profile-region" className="block text-xs font-semibold text-ink-muted">
                    Home State / UT
                  </label>
                  <input
                    id="profile-region"
                    type="text"
                    value={account.profile.homeRegion}
                    onChange={(e) =>
                      setAccount((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, homeRegion: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-frost-gray bg-snow px-3 py-2 text-sm text-ink focus:border-winter-blue focus:outline-none"
                  />
                </div>
              </div>
              <div className="mt-4">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={saving}
                  onClick={() => persistUpdate(account, 'Profile saved.')}
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {saving ? 'Saving...' : 'Save profile'}
                </Button>
              </div>
            </Card>

            {/* Saved Places (using existing place search) */}
            <div className="space-y-4">
              <LocationSearchBar
                selectedLocation={selectedSearchPlace}
                isDefaultLocation={selectedSearchPlace.id === DEFAULT_LOCATION.id}
                query={query}
                onQueryChange={setQuery}
                onSearchSubmit={handleSearchSubmit}
                results={searchResults}
                searching={searching}
                searchError={searchError}
                hasSearched={hasSearched}
                onSelectLocation={handleAddPlace}
                onClearResults={() => {
                  setSearchResults([]);
                  setHasSearched(false);
                }}
                onUseMyLocation={handleUseMyLocation}
                locating={locating}
                locationNotice={locationNotice}
              />

              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="h-5 w-5 text-winter-blue" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-ink">
                    Saved Places ({account.savedPlaces.length})
                  </h2>
                </div>
                {account.savedPlaces.length === 0 ? (
                  <p className="text-sm text-ink-muted">
                    No saved places yet. Search any Indian village, taluka, or city above to add one.
                  </p>
                ) : (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {account.savedPlaces.map((place) => (
                      <li
                        key={place.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm"
                      >
                        <span className="font-medium text-ink truncate">
                          {formatLocationLabel(place)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            persistUpdate(
                              (prev) => ({
                                ...prev,
                                savedPlaces: prev.savedPlaces.filter(
                                  (p) => p.id !== place.id
                                ),
                              }),
                              `Removed ${place.name}.`
                            )
                          }
                          aria-label={`Remove ${place.name}`}
                          className="text-ink-muted hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>

            {/* Saved Travel Plans & Checklists */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <Compass className="h-5 w-5 text-winter-blue" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-ink">Saved Travel Plans</h2>
                </div>

                <div className="flex gap-2 mb-4">
                  <select
                    value={newTravelId}
                    onChange={(e) => setNewTravelId(e.target.value)}
                    aria-label="Choose destination to add"
                    className="flex-1 rounded-xl border border-frost-gray bg-snow px-3 py-2 text-sm text-ink focus:border-winter-blue focus:outline-none"
                  >
                    {TRAVEL_DESTINATIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.state})
                      </option>
                    ))}
                  </select>
                  <Button type="button" variant="primary" size="sm" onClick={handleAddTravelPlan}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add
                  </Button>
                </div>

                {account.savedTravelPlans.length === 0 ? (
                  <p className="text-sm text-ink-muted">No travel plans saved.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {account.savedTravelPlans.map((plan) => (
                      <li
                        key={plan.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-frost-gray bg-snow p-3 text-sm"
                      >
                        <div>
                          <div className="font-bold text-ink">
                            {plan.name}, {plan.state}
                          </div>
                          <div className="text-xs text-ink-muted">
                            {plan.days} days · {plan.notes}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            persistUpdate(
                              (prev) => ({
                                ...prev,
                                savedTravelPlans: prev.savedTravelPlans.filter(
                                  (p) => p.id !== plan.id
                                ),
                              }),
                              `Removed ${plan.name} plan.`
                            )
                          }
                          aria-label={`Remove ${plan.name} plan`}
                          className="text-ink-muted hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck className="h-5 w-5 text-winter-blue" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-ink">
                    Preparation &amp; Lifestyle Checklists
                  </h2>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-xl border border-frost-gray bg-snow p-3.5">
                    <div>
                      <div className="font-semibold text-ink">Preparation Checklist</div>
                      <div className="text-xs text-ink-muted">
                        {prepCheckedCount} items ticked in this browser
                      </div>
                    </div>
                    <Button to="/preparation" variant="outline" size="sm">
                      Open
                    </Button>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-frost-gray bg-snow p-3.5">
                    <div>
                      <div className="font-semibold text-ink">Lifestyle Home Checklist</div>
                      <div className="text-xs text-ink-muted">
                        {lifeCheckedCount} items ticked in this browser
                      </div>
                    </div>
                    <Button to="/lifestyle" variant="outline" size="sm">
                      Open
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Preferences & Notifications */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <Settings className="h-5 w-5 text-winter-blue" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-ink">Preferences</h2>
                </div>

                <div className="space-y-4 text-sm">
                  <div>
                    <label htmlFor="pref-activity" className="block text-xs font-semibold text-ink-muted">
                      Default Trip Activity
                    </label>
                    <select
                      id="pref-activity"
                      value={account.preferences.defaultActivity}
                      onChange={(e) =>
                        persistUpdate(
                          (prev) => ({
                            ...prev,
                            preferences: {
                              ...prev.preferences,
                              defaultActivity: e.target.value,
                            },
                          }),
                          'Preferences updated.'
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-frost-gray bg-snow px-3 py-2 text-sm text-ink"
                    >
                      {ACTIVITY_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(account.preferences.saveChatHistory)}
                      onChange={(e) =>
                        persistUpdate(
                          (prev) => ({
                            ...prev,
                            preferences: {
                              ...prev.preferences,
                              saveChatHistory: e.target.checked,
                            },
                          }),
                          'Chat history preference updated.'
                        )
                      }
                      className="h-4 w-4 accent-winter-blue"
                    />
                    <span className="text-sm text-ink">
                      Opt in to saving AI Assistant chat history
                    </span>
                  </label>
                </div>
              </Card>

              <Card>
                <div className="flex items-center gap-2 mb-2">
                  <Bell className="h-5 w-5 text-winter-blue" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-ink">
                    Notification Preferences
                  </h2>
                </div>
                <p className="text-xs text-ink-muted mb-4">
                  Note: Notifications are not sent yet — your choices are saved
                  for future updates.
                </p>

                <div className="space-y-2.5 text-sm">
                  {[
                    { key: 'coldWaveAlerts', label: 'Cold wave alerts' },
                    { key: 'fogAdvisories', label: 'Dense fog advisories' },
                    { key: 'weeklyDigest', label: 'Weekly winter digest' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2.5 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(account.notifications[item.key])}
                        onChange={(e) =>
                          persistUpdate(
                            (prev) => ({
                              ...prev,
                              notifications: {
                                ...prev.notifications,
                                [item.key]: e.target.checked,
                              },
                            }),
                            'Notification preferences updated.'
                          )
                        }
                        className="h-4 w-4 accent-winter-blue"
                      />
                      <span className="text-ink">{item.label}</span>
                    </label>
                  ))}
                </div>
              </Card>
            </div>

            {/* Chat History (opt-in, with delete) */}
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-winter-blue" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-ink">
                    Saved Chat History ({account.chatHistory.length})
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <Button to="/assistant" variant="outline" size="sm">
                    Open Assistant
                  </Button>
                  {account.chatHistory.length > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        persistUpdate(
                          (prev) => ({ ...prev, chatHistory: [] }),
                          'Chat history cleared.'
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Clear history
                    </Button>
                  )}
                </div>
              </div>

              {!account.preferences.saveChatHistory ? (
                <p className="text-sm text-ink-muted">
                  Chat history saving is off. Enable the opt-in checkbox in
                  Preferences above if you want to keep assistant conversations.
                </p>
              ) : account.chatHistory.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No saved assistant messages yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {account.chatHistory.map((item, idx) => (
                    <li
                      key={item.id ?? idx}
                      className="flex items-center justify-between gap-2 rounded-xl border border-frost-gray bg-snow p-3 text-sm"
                    >
                      <span className="text-ink truncate">{item.summary}</span>
                      <button
                        type="button"
                        onClick={() =>
                          persistUpdate(
                            (prev) => ({
                              ...prev,
                              chatHistory: prev.chatHistory.filter(
                                (_, i) => i !== idx
                              ),
                            }),
                            'Chat item deleted.'
                          )
                        }
                        aria-label="Delete chat item"
                        className="text-ink-muted hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Delete My Data */}
            <Card className="border-amber/60">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-ink">Delete my data</h2>
                  <p className="mt-1 text-xs sm:text-sm text-ink-muted">
                    Permanently removes your saved places, travel plans,
                    preferences, checklists, and chat history.
                  </p>
                </div>

                {!confirmDeleteAll ? (
                  <Button
                    type="button"
                    variant="accent"
                    onClick={() => setConfirmDeleteAll(true)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete my data
                  </Button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber bg-amber/15 p-3">
                    <AlertTriangle className="h-4 w-4 text-ink shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold text-ink">
                      Confirm permanent deletion?
                    </span>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={saving}
                      onClick={handleDeleteAllData}
                    >
                      Yes, delete
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmDeleteAll(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          </>
        )}
      </section>
    </>
  );
}
