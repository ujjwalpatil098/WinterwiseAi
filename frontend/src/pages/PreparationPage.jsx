import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  CheckSquare,
  CloudOff,
  ExternalLink,
  Layers,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Square,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import WinterIllustration from '../components/illustrations/WinterIllustration';
import LocationSearchBar from '../components/weather/LocationSearchBar';
import {
  ACTIVITY_OPTIONS,
  MAX_TRIP_DAYS,
  MIN_TRIP_DAYS,
  PREPARATION_STORAGE_KEY,
  buildPreparationPlan,
} from '../config/preparationConfig';
import { DEFAULT_LOCATION, OPEN_METEO_URL } from '../config/weatherConfig';
import {
  OSM_ATTRIBUTION_URL,
  reverseGeocode,
  searchPlaces,
} from '../services/geocodingApi';
import { fetchWeatherForecast } from '../services/weatherApi';
import { formatLocationLabel, formatMetric } from '../utils/weatherHelpers';

function readCheckedMapFromStorage() {
  try {
    const raw = window.localStorage.getItem(PREPARATION_STORAGE_KEY);
    if (!raw) return { data: {}, error: null };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { data: parsed, error: null };
    }
    return { data: {}, error: null };
  } catch {
    return {
      data: {},
      error: 'Saved checklist could not be read from browser storage.',
    };
  }
}

export default function PreparationPage() {
  const routerLocation = useLocation();
  const passedDestination = routerLocation.state?.destination;
  const [selectedLocation, setSelectedLocation] = useState(
    () => passedDestination || DEFAULT_LOCATION
  );
  const [days, setDays] = useState(
    () => passedDestination?.recommendedDays || 4
  );
  const [activity, setActivity] = useState('sightseeing');

  const [forecastState, setForecastState] = useState({
    requestKey: null,
    data: null,
    error: null,
  });
  const [retryTick, setRetryTick] = useState(0);

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState(null);

  const initialStorage = useMemo(() => readCheckedMapFromStorage(), []);
  const [checkedMap, setCheckedMap] = useState(initialStorage.data);
  const [storageError, setStorageError] = useState(initialStorage.error);

  const searchRequestIdRef = useRef(0);
  const searchAbortRef = useRef(null);

  const activeRequestKey = `${selectedLocation.latitude},${selectedLocation.longitude},${retryTick}`;
  const loading = forecastState.requestKey !== activeRequestKey;
  const weather =
    forecastState.requestKey === activeRequestKey ? forecastState.data : null;
  const error =
    forecastState.requestKey === activeRequestKey ? forecastState.error : null;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchWeatherForecast(selectedLocation.latitude, selectedLocation.longitude, {
      signal: controller.signal,
    })
      .then((data) => {
        if (!active) return;
        setForecastState({ requestKey: activeRequestKey, data, error: null });
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setForecastState({
          requestKey: activeRequestKey,
          data: null,
          error:
            err?.message ||
            'Unable to load destination forecast. Please check your connection and retry.',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedLocation.latitude, selectedLocation.longitude, activeRequestKey]);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
    };
  }, []);

  const persistChecklist = useCallback((nextMap) => {
    try {
      window.localStorage.setItem(PREPARATION_STORAGE_KEY, JSON.stringify(nextMap));
      setStorageError(null);
    } catch {
      setStorageError(
        'Unable to save checklist changes to browser storage (storage may be full or disabled).'
      );
    }
  }, []);

  const handleToggleItem = (itemId) => {
    setCheckedMap((prev) => {
      const next = { ...prev, [itemId]: !prev[itemId] };
      persistChecklist(next);
      return next;
    });
  };

  const handleResetChecklist = () => {
    setCheckedMap({});
    try {
      window.localStorage.removeItem(PREPARATION_STORAGE_KEY);
      setStorageError(null);
    } catch {
      setStorageError('Unable to clear saved checklist from browser storage.');
    }
  };

  const handleRetryForecast = useCallback(() => {
    setRetryTick((prev) => prev + 1);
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
      setSearchError(
        'Could not search places in India right now. Please check your connection and retry.'
      );
    } finally {
      if (requestId === searchRequestIdRef.current) {
        setSearching(false);
      }
    }
  };

  const handleSelectLocation = (city) => {
    setSelectedLocation(city);
    setSearchResults([]);
    setHasSearched(false);
    setSearchError(null);
    setLocationNotice(null);
  };

  const handleClearResults = () => {
    setSearchResults([]);
    setHasSearched(false);
    setSearchError(null);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationNotice(
        'Geolocation is not supported by your browser. Continuing with the selected destination.'
      );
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
        setSelectedLocation(
          resolved
            ? { ...resolved, id: 'device-location' }
            : {
                id: 'device-location',
                name: 'Your Location',
                admin1: `${lat.toFixed(2)}°N`,
                country: `${lon.toFixed(2)}°E`,
                latitude: lat,
                longitude: lon,
              }
        );
        setSearchResults([]);
        setHasSearched(false);
        setSearchError(null);
      },
      (geoError) => {
        setLocating(false);
        setLocationNotice(
          geoError.code === geoError.PERMISSION_DENIED
            ? 'Location permission was denied. Continuing with the selected destination.'
            : 'Unable to determine your location right now. Continuing with the selected destination.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const plan = useMemo(() => {
    if (!weather) return null;
    return buildPreparationPlan({
      daily10: weather.daily10,
      days,
      activity,
    });
  }, [weather, days, activity]);

  const completedCount = plan
    ? plan.checklist.filter((item) => Boolean(checkedMap[item.id])).length
    : 0;

  return (
    <>
      <PageHeader
        title="Winter Preparation"
        description="Rule-based clothing layers, essentials, and a saved packing checklist from real forecast data."
        badge="Trip Planner"
        icon={ShieldCheck}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <LocationSearchBar
          selectedLocation={selectedLocation}
          isDefaultLocation={selectedLocation.id === DEFAULT_LOCATION.id}
          query={query}
          onQueryChange={setQuery}
          onSearchSubmit={handleSearchSubmit}
          results={searchResults}
          searching={searching}
          searchError={searchError}
          hasSearched={hasSearched}
          onSelectLocation={handleSelectLocation}
          onClearResults={handleClearResults}
          onUseMyLocation={handleUseMyLocation}
          locating={locating}
          locationNotice={locationNotice}
        />

        {/* Trip inputs */}
        <Card padding="p-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="trip-days-input"
                  className="text-sm font-semibold text-ink"
                >
                  Trip duration (days)
                </label>
                <span className="text-sm font-bold text-winter-blue">
                  {days} {days === 1 ? 'day' : 'days'}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <input
                  id="trip-days-input"
                  type="range"
                  min={MIN_TRIP_DAYS}
                  max={MAX_TRIP_DAYS}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="flex-1 accent-winter-blue cursor-pointer"
                />
                <input
                  type="number"
                  min={MIN_TRIP_DAYS}
                  max={MAX_TRIP_DAYS}
                  value={days}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) {
                      setDays(Math.max(MIN_TRIP_DAYS, Math.min(MAX_TRIP_DAYS, val)));
                    }
                  }}
                  aria-label="Number of trip days"
                  className="w-16 rounded-xl border border-frost-gray bg-snow px-2.5 py-1.5 text-center text-sm font-semibold text-ink focus:border-winter-blue focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
                />
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-ink">
                Primary activity
              </span>
              <div
                className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2"
                role="radiogroup"
                aria-label="Primary activity"
              >
                {ACTIVITY_OPTIONS.map((option) => {
                  const active = activity === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setActivity(option.id)}
                      className={`rounded-xl border px-3 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                        active
                          ? 'border-winter-blue bg-winter-blue text-ink-light shadow-sm'
                          : 'border-frost-gray bg-snow text-ink hover:bg-ice-blue/40'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        {loading && (
          <Card>
            <div className="flex items-center gap-3 text-ink-muted" role="status">
              <RefreshCw
                className="h-5 w-5 animate-spin text-winter-blue"
                aria-hidden="true"
              />
              <span className="text-sm font-medium">
                Loading forecast for {selectedLocation.name}...
              </span>
            </div>
          </Card>
        )}

        {!loading && error && (
          <Card>
            <div
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              role="alert"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber text-ink">
                  <CloudOff className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-ink">
                    Unable to load destination forecast
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">{error}</p>
                </div>
              </div>
              <Button type="button" variant="primary" onClick={handleRetryForecast}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retry
              </Button>
            </div>
          </Card>
        )}

        {!loading && !error && plan && (
          <>
            {days > plan.coveredDaysCount && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-2xl border border-amber bg-white/95 px-4 py-3 text-sm text-ink shadow-sm"
              >
                <AlertTriangle
                  className="h-4 w-4 shrink-0 mt-0.5 text-ink"
                  aria-hidden="true"
                />
                <span>
                  Your trip is <strong>{days} days</strong>, which is longer than
                  the <strong>{plan.coveredDaysCount}-day</strong> forecast
                  available from Open-Meteo. Recommendations below use the first{' '}
                  {plan.coveredDaysCount} days of forecast data.
                </span>
              </div>
            )}

            <Card padding="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    Forecast Window Summary — {formatLocationLabel(selectedLocation)}
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Based on the next {plan.coveredDaysCount} days for{' '}
                    {ACTIVITY_OPTIONS.find((a) => a.id === activity)?.label}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs font-semibold">
                  <span className="rounded-full bg-ice-blue px-3 py-1 text-navy">
                    Low: {formatMetric(plan.minTemp, '°C')}
                  </span>
                  <span className="rounded-full bg-ice-blue px-3 py-1 text-navy">
                    High: {formatMetric(plan.maxTemp, '°C')}
                  </span>
                  <span className="rounded-full bg-cyan/25 px-3 py-1 text-ink">
                    Peak Rain Prob: {formatMetric(plan.peakRainProb, '%')}
                  </span>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <Layers className="h-5 w-5 text-winter-blue" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-ink">
                    Recommended Clothing Layers
                  </h2>
                </div>
                <ul className="space-y-3">
                  {plan.layers.map((layer) => (
                    <li
                      key={layer.id}
                      className="flex items-start gap-3.5 rounded-xl border border-frost-gray bg-snow p-3.5"
                    >
                      <WinterIllustration itemKey={layer.id} className="w-11 h-11 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-ink">
                          {layer.title}
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-ink-muted">
                          {layer.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <PackageCheck
                    className="h-5 w-5 text-winter-blue"
                    aria-hidden="true"
                  />
                  <h2 className="text-lg font-bold text-ink">
                    Winter Essentials
                  </h2>
                </div>
                <ul className="space-y-3">
                  {plan.essentials.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start gap-3.5 rounded-xl border border-frost-gray bg-snow p-3.5"
                    >
                      <WinterIllustration itemKey={item.id} className="w-11 h-11 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-ink">
                          {item.title}
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-ink-muted">
                          {item.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <Card>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-frost-gray pb-4">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    Packing Checklist
                  </h2>
                  <p className="text-xs text-ink-muted">
                    {completedCount} of {plan.checklist.length} items packed
                    (saved automatically in your browser)
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetChecklist}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset checklist
                </Button>
              </div>

              {storageError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-amber/50 bg-amber/15 px-3.5 py-2.5 text-xs sm:text-sm text-ink"
                >
                  {storageError}
                </div>
              )}

              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {plan.checklist.map((item) => {
                  const checked = Boolean(checkedMap[item.id]);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleToggleItem(item.id)}
                        aria-pressed={checked}
                        className={`w-full flex items-start gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                          checked
                            ? 'border-winter-blue/50 bg-ice-blue/40'
                            : 'border-frost-gray bg-snow hover:bg-ice-blue/20'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare
                            className="h-5 w-5 shrink-0 text-winter-blue mt-0.5"
                            aria-hidden="true"
                          />
                        ) : (
                          <Square
                            className="h-5 w-5 shrink-0 text-ink-muted mt-0.5"
                            aria-hidden="true"
                          />
                        )}
                        <WinterIllustration
                          itemKey={item.id}
                          decorative
                          className="w-8 h-8 shrink-0"
                        />
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-medium ${
                              checked
                                ? 'line-through text-ink-muted'
                                : 'text-ink'
                            }`}
                          >
                            {item.label}
                          </div>
                          <div className="text-[11px] text-ink-muted mt-0.5">
                            {item.category}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </>
        )}

        <div className="pt-2 text-xs text-ice-blue">
          Forecast data provided by{' '}
          <a
            href={OPEN_METEO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white hover:underline"
          >
            Open-Meteo
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          . Place search by{' '}
          <a
            href={OSM_ATTRIBUTION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white hover:underline"
          >
            © OpenStreetMap contributors
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          .
        </div>
      </section>
    </>
  );
}
