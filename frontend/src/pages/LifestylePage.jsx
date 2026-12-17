import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  CloudOff,
  ExternalLink,
  RefreshCw,
  RotateCcw,
  Snowflake,
  Sparkles,
  Square,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import CartoonScene from '../components/illustrations/CartoonScene';
import WinterIllustration from '../components/illustrations/WinterIllustration';
import LocationSearchBar from '../components/weather/LocationSearchBar';
import {
  LIFESTYLE_STORAGE_KEY,
  buildLifestyleGuidance,
} from '../config/lifestyleConfig';
import { DEFAULT_LOCATION, OPEN_METEO_URL } from '../config/weatherConfig';
import {
  OSM_ATTRIBUTION_URL,
  reverseGeocode,
  searchPlaces,
} from '../services/geocodingApi';
import { fetchWeatherForecast } from '../services/weatherApi';
import { formatLocationLabel, formatMetric } from '../utils/weatherHelpers';

function readCheckedMap() {
  try {
    const raw = window.localStorage.getItem(LIFESTYLE_STORAGE_KEY);
    if (!raw) return { data: {}, error: null };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { data: parsed, error: null };
    }
    return { data: {}, error: null };
  } catch {
    return {
      data: {},
      error: 'Saved home checklist could not be read from browser storage.',
    };
  }
}

export default function LifestylePage() {
  const [selectedLocation, setSelectedLocation] = useState(DEFAULT_LOCATION);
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

  const initialStorage = useMemo(() => readCheckedMap(), []);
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
            'Unable to load weather for lifestyle guidance. Please retry.',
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
      window.localStorage.setItem(LIFESTYLE_STORAGE_KEY, JSON.stringify(nextMap));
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
      window.localStorage.removeItem(LIFESTYLE_STORAGE_KEY);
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

  const handleSelectLocation = (place) => {
    setSelectedLocation(place);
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
        'Geolocation is not supported by your browser. Continuing with the selected place.'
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
            ? 'Location permission was denied. Continuing with the selected place.'
            : 'Unable to determine your location right now. Continuing with the selected place.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const guidance = useMemo(() => {
    if (!weather) return null;
    return buildLifestyleGuidance(weather);
  }, [weather]);

  const completedCount = guidance
    ? guidance.checklist.filter((item) => Boolean(checkedMap[item.id])).length
    : 0;

  return (
    <>
      <PageHeader
        title="Winter Lifestyle"
        description="Home comfort, daily routines, seasonal activities, and energy saving tailored to live local weather across India."
        badge="Seasonal Living"
        icon={Sparkles}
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

        {loading && (
          <Card>
            <div className="flex items-center gap-3 text-ink-muted" role="status">
              <RefreshCw
                className="h-5 w-5 animate-spin text-winter-blue"
                aria-hidden="true"
              />
              <span className="text-sm font-medium">
                Loading live weather for {selectedLocation.name}...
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
                    Unable to load local weather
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

        {!loading && !error && weather && guidance && (
          <>
            <Card padding="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    Tailored for {formatLocationLabel(selectedLocation)}
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
                    Feels like {formatMetric(weather.current?.feelsLike, '°C')} ·
                    Humidity {formatMetric(weather.current?.humidity, '%')} ·
                    Rain probability{' '}
                    {formatMetric(weather.current?.rainProbability, '%')}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-ice-blue px-3 py-1 text-xs font-semibold text-navy">
                    {guidance.summaryBadge}
                  </span>
                  {guidance.isDryAir && (
                    <span className="rounded-full bg-amber px-3 py-1 text-xs font-semibold text-ink">
                      Dry Air
                    </span>
                  )}
                  {guidance.isRainy && (
                    <span className="rounded-full bg-cyan px-3 py-1 text-xs font-semibold text-ink">
                      Rain Likely
                    </span>
                  )}
                </div>
              </div>
            </Card>

            {/* Infographic Home Preparation: numbered snowflake badges */}
            {guidance.sections
              .filter((section) => section.id === 'home-prep')
              .map((homePrep) => (
                <Card key={homePrep.id}>
                  <div className="flex items-center gap-3 mb-5">
                    <WinterIllustration
                      itemKey={homePrep.id}
                      className="w-11 h-11 shrink-0"
                    />
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-ink">
                        {homePrep.title}
                      </h2>
                      <p className="text-xs text-ink-muted">
                        Step-by-step home readiness based on local weather
                      </p>
                    </div>
                  </div>

                  <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {homePrep.items.map((tip, idx) => (
                      <li
                        key={tip}
                        className="flex items-start gap-3.5 rounded-2xl border border-frost-gray bg-snow p-4"
                      >
                        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-winter-blue text-ink-light font-bold text-sm shadow-xs">
                          <Snowflake
                            className="absolute inset-0 m-auto h-8 w-8 text-white/20"
                            aria-hidden="true"
                          />
                          <span className="relative z-10">{idx + 1}</span>
                        </span>
                        <p className="text-sm text-ink leading-relaxed">{tip}</p>
                      </li>
                    ))}
                  </ol>
                </Card>
              ))}

            {/* Infographic rounded blue tiles for Indoor Comfort, Daily Routine, Seasonal Activities, Energy Saving */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {guidance.sections
                .filter((section) => section.id !== 'home-prep')
                .map((section) => (
                  <div
                    key={section.id}
                    className="rounded-3xl border border-winter-blue/25 bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] p-6 shadow-sm"
                  >
                    <div className="flex items-center gap-4">
                      <WinterIllustration
                        itemKey={section.id}
                        className="w-16 h-16 shrink-0"
                      />
                      <div>
                        <h3 className="text-lg font-bold text-ink">
                          {section.title}
                        </h3>
                        <p className="text-xs font-medium text-navy/80">
                          {guidance.summaryBadge}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2 text-sm text-ink leading-relaxed">
                      {section.items.map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-winter-blue"
                          />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>

            <Card>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-frost-gray pb-4">
                <div>
                  <h2 className="text-lg font-bold text-ink">
                    Home Readiness Checklist
                  </h2>
                  <p className="text-xs text-ink-muted">
                    {completedCount} of {guidance.checklist.length} completed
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

              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {guidance.checklist.map((item) => {
                  const checked = Boolean(checkedMap[item.id]);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleToggleItem(item.id)}
                        aria-pressed={checked}
                        className={`w-full h-full flex flex-col justify-between rounded-2xl border p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                          checked
                            ? 'border-winter-blue/50 bg-ice-blue/40'
                            : 'border-frost-gray bg-snow hover:bg-ice-blue/20'
                        }`}
                      >
                        <CartoonScene
                          sceneKey={item.id}
                          className="w-full h-32 mb-3"
                        />
                        <div className="flex items-start gap-2.5">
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
          Weather data provided by{' '}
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
