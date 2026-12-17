import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CloudOff,
  Compass,
  ExternalLink,
  LocateFixed,
  MapPin,
  Plus,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import DestinationPhoto from '../components/travel/DestinationPhoto';
import TravelCompareBar from '../components/travel/TravelCompareBar';
import TravelDetailPanel from '../components/travel/TravelDetailPanel';
import { OPENFREEMAP_URL } from '../config/radarConfig';
import {
  TEMP_PREFERENCES,
  TRAVEL_DESTINATIONS,
  TRAVEL_INTERESTS,
  TRIP_DAY_OPTIONS,
  haversineKm,
  recommendDestinations,
} from '../config/travelConfig';
import { OPEN_METEO_URL } from '../config/weatherConfig';
import {
  fetchIndiaCitiesCurrentWeather,
  fetchWeatherForecast,
} from '../services/weatherApi';
import { formatMetric, getWeatherInfo } from '../utils/weatherHelpers';

const TravelMap = lazy(() => import('../components/travel/TravelMap'));

export default function TravelPage() {
  const [interest, setInterest] = useState('all');
  const [dayBucket, setDayBucket] = useState('medium');
  const [tempPref, setTempPref] = useState('any');

  const [weatherState, setWeatherState] = useState({
    requestKey: null,
    items: [],
    error: null,
  });
  const [retryTick, setRetryTick] = useState(0);

  const [activeDestination, setActiveDestination] = useState(null);
  const [detailForecastState, setDetailForecastState] = useState({
    requestKey: null,
    data: null,
    error: null,
  });
  const [detailRetryTick, setDetailRetryTick] = useState(0);

  const [compareIds, setCompareIds] = useState([]);
  const [mapResetTrigger, setMapResetTrigger] = useState(0);
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState(null);

  const activeWeatherKey = `travel-${retryTick}`;
  const weatherLoading = weatherState.requestKey !== activeWeatherKey;
  const weatherError =
    weatherState.requestKey === activeWeatherKey ? weatherState.error : null;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchIndiaCitiesCurrentWeather(TRAVEL_DESTINATIONS, {
      signal: controller.signal,
    })
      .then((items) => {
        if (!active) return;
        setWeatherState({ requestKey: activeWeatherKey, items, error: null });
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setWeatherState({
          requestKey: activeWeatherKey,
          items: [],
          error:
            err?.message ||
            'Unable to load live destination temperatures. Please retry.',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [activeWeatherKey]);

  const activeDetailKey = activeDestination
    ? `${activeDestination.id}-${detailRetryTick}`
    : null;
  const detailLoading =
    Boolean(activeDetailKey) &&
    detailForecastState.requestKey !== activeDetailKey;
  const detailForecast =
    activeDetailKey && detailForecastState.requestKey === activeDetailKey
      ? detailForecastState.data
      : null;
  const detailError =
    activeDetailKey && detailForecastState.requestKey === activeDetailKey
      ? detailForecastState.error
      : null;

  useEffect(() => {
    if (!activeDestination || !activeDetailKey) return undefined;
    let active = true;
    const controller = new AbortController();

    fetchWeatherForecast(
      activeDestination.latitude,
      activeDestination.longitude,
      { signal: controller.signal }
    )
      .then((data) => {
        if (!active) return;
        setDetailForecastState({
          requestKey: activeDetailKey,
          data,
          error: null,
        });
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setDetailForecastState({
          requestKey: activeDetailKey,
          data: null,
          error: err?.message || 'Unable to load 5-day forecast.',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [activeDestination, activeDetailKey]);

  const weatherById = useMemo(() => {
    const map = {};
    const items =
      weatherState.requestKey === activeWeatherKey ? weatherState.items : [];
    for (const item of items) {
      map[item.city.id] = item;
    }
    return map;
  }, [weatherState, activeWeatherKey]);

  const recommendations = useMemo(
    () =>
      recommendDestinations({
        destinations: TRAVEL_DESTINATIONS,
        weatherById,
        interest,
        dayBucket,
        tempPref,
      }),
    [weatherById, interest, dayBucket, tempPref]
  );

  const filteredDestinations = useMemo(() => {
    if (interest === 'all') return TRAVEL_DESTINATIONS;
    return TRAVEL_DESTINATIONS.filter((d) => d.interest === interest);
  }, [interest]);

  const selectedCompare = useMemo(
    () => TRAVEL_DESTINATIONS.filter((d) => compareIds.includes(d.id)),
    [compareIds]
  );

  const handleToggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const handleResetFinder = useCallback(() => {
    setInterest('all');
    setDayBucket('medium');
    setTempPref('any');
    setMapResetTrigger((prev) => prev + 1);
  }, []);

  const handleDistanceFromMe = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationNotice(
        'Geolocation is not supported by your browser. Distances cannot be calculated.'
      );
      return;
    }

    setLocating(true);
    setLocationNotice(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (geoError) => {
        setLocating(false);
        setLocationNotice(
          geoError.code === geoError.PERMISSION_DENIED
            ? 'Location permission was denied. Map and destinations continue to work normally.'
            : 'Unable to determine your location right now. Map and destinations continue to work normally.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, []);

  const matchedIds = useMemo(
    () => recommendations.map((r) => r.destination.id),
    [recommendations]
  );
  const hasActiveFilter = interest !== 'all' || tempPref !== 'any';

  return (
    <>
      <PageHeader
        title="Winter Travel"
        description="Explore 10 Indian winter destinations with live temperatures, rule-based trip matching, and packing links."
        badge="All-India Destinations"
        icon={Compass}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* 3-Step Trip Finder */}
        <Card padding="p-5 sm:p-6" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-frost-gray pb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-ink">
                3-Step Winter Trip Finder
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Rule-based destination suggestions from your preferences and live
                Open-Meteo temperatures.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetFinder}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
                1. Interest
              </span>
              <div className="flex flex-wrap gap-2">
                {TRAVEL_INTERESTS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={interest === opt.id}
                    onClick={() => setInterest(opt.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                      interest === opt.id
                        ? 'bg-winter-blue text-ink-light shadow-xs'
                        : 'bg-snow border border-frost-gray text-ink hover:bg-ice-blue/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
                2. Trip Days
              </span>
              <div className="flex flex-wrap gap-2">
                {TRIP_DAY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={dayBucket === opt.id}
                    onClick={() => setDayBucket(opt.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                      dayBucket === opt.id
                        ? 'bg-winter-blue text-ink-light shadow-xs'
                        : 'bg-snow border border-frost-gray text-ink hover:bg-ice-blue/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-2">
                3. Weather Feel
              </span>
              <div className="flex flex-wrap gap-2">
                {TEMP_PREFERENCES.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={tempPref === opt.id}
                    onClick={() => setTempPref(opt.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                      tempPref === opt.id
                        ? 'bg-winter-blue text-ink-light shadow-xs'
                        : 'bg-snow border border-frost-gray text-ink hover:bg-ice-blue/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-frost-gray">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-navy mb-3">
              Suggested Destinations (Top 3)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recommendations.map(({ destination, reason }) => {
                const live = weatherById[destination.id];
                return (
                  <button
                    key={destination.id}
                    type="button"
                    onClick={() => setActiveDestination(destination)}
                    className="text-left rounded-2xl border border-frost-gray bg-snow p-3.5 hover:border-winter-blue hover:bg-ice-blue/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">
                        {destination.name}
                      </span>
                      <span className="text-xs font-bold text-winter-blue">
                        {formatMetric(live?.temperature, '°C')}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-1">{reason}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {weatherLoading && (
          <Card>
            <div className="flex items-center gap-3 text-ink-muted" role="status">
              <RefreshCw
                className="h-5 w-5 animate-spin text-winter-blue"
                aria-hidden="true"
              />
              <span className="text-sm font-medium">
                Loading live temperatures for 10 destinations...
              </span>
            </div>
          </Card>
        )}

        {!weatherLoading && weatherError && (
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
                    Unable to load live destination temperatures
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">{weatherError}</p>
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

        {/* Interactive India Destination Map (lazy-loaded) */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-ink-light">
                Destination Map
              </h2>
              <p className="text-xs text-ice-blue">
                Tap or hover a pin to preview photo, temperature, and quick actions
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDistanceFromMe}
                disabled={locating}
                className="bg-white/95 hover:bg-white"
              >
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
                {locating ? 'Locating...' : 'Distance from me'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setMapResetTrigger((prev) => prev + 1)}
                className="bg-white/95 hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Fit all pins
              </Button>
            </div>
          </div>

          {locationNotice && (
            <div
              role="status"
              className="rounded-xl border border-amber bg-white/95 px-3.5 py-2.5 text-xs sm:text-sm text-ink shadow-sm"
            >
              {locationNotice}
            </div>
          )}

          <Suspense
            fallback={
              <Card>
                <div className="flex items-center gap-2 text-sm text-ink-muted">
                  <RefreshCw className="h-4 w-4 animate-spin text-winter-blue" aria-hidden="true" />
                  <span>Loading destination map...</span>
                </div>
              </Card>
            }
          >
            <TravelMap
              destinations={TRAVEL_DESTINATIONS}
              weatherById={weatherById}
              activeDestinationId={activeDestination?.id ?? null}
              matchedIds={matchedIds}
              hasActiveFilter={hasActiveFilter}
              compareIds={compareIds}
              userLocation={userLocation}
              onSelectDestination={setActiveDestination}
              onToggleCompare={handleToggleCompare}
              resetTrigger={mapResetTrigger}
            />
          </Suspense>
        </div>

        {/* Destination Cards Grid */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-ink-light">
              Winter Destinations ({filteredDestinations.length})
            </h2>
            <span className="text-xs text-ice-blue">
              Select up to 3 to compare
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDestinations.map((dest) => {
              const live = weatherById[dest.id];
              const isSelected = activeDestination?.id === dest.id;
              const isCompared = compareIds.includes(dest.id);
              const condition = getWeatherInfo(live?.weatherCode).label;

              return (
                <article
                  key={dest.id}
                  className={`group rounded-2xl border bg-white overflow-hidden shadow-sm flex flex-col justify-between motion-safe:transition-all motion-safe:duration-200 motion-safe:hover:-translate-y-1 hover:shadow-lg ${
                    isSelected
                      ? 'border-amber ring-2 ring-amber'
                      : 'border-frost-gray'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveDestination(dest)}
                    className="text-left w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue"
                  >
                    <DestinationPhoto destination={dest} className="h-48" />
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1 text-xs font-semibold text-winter-blue">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {dest.state}
                          </div>
                          <h3 className="mt-1 text-lg font-bold text-ink">
                            {dest.name}
                          </h3>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xl font-bold text-ink">
                            {formatMetric(live?.temperature, '°C')}
                          </div>
                          <div className="text-[11px] text-ink-muted">
                            Feels {formatMetric(live?.feelsLike, '°C')}
                          </div>
                        </div>
                      </div>

                      <p className="mt-2 text-xs sm:text-sm text-ink-muted leading-relaxed">
                        {dest.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium">
                        <span className="rounded-full bg-ice-blue px-2.5 py-0.5 text-navy capitalize">
                          {dest.interest}
                        </span>
                        <span className="rounded-full bg-snow border border-frost-gray px-2.5 py-0.5 text-ink-muted">
                          {dest.recommendedDays} days
                        </span>
                        <span className="rounded-full bg-snow border border-frost-gray px-2.5 py-0.5 text-ink-muted">
                          {condition}
                        </span>
                        {userLocation && (
                          <span className="rounded-full bg-amber/25 px-2.5 py-0.5 text-ink font-semibold">
                            ~
                            {Math.round(
                              haversineKm(
                                userLocation.latitude,
                                userLocation.longitude,
                                dest.latitude,
                                dest.longitude
                              )
                            ).toLocaleString('en-IN')}{' '}
                            km straight-line
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="px-5 pb-4 pt-2 border-t border-frost-gray/70 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCompare(dest.id)}
                      disabled={!isCompared && compareIds.length >= 3}
                      aria-pressed={isCompared}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                        isCompared
                          ? 'bg-winter-blue text-ink-light'
                          : 'border border-frost-gray bg-snow text-ink hover:bg-ice-blue/40'
                      }`}
                    >
                      {isCompared ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Added to compare
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add to compare
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveDestination(dest)}
                      className="text-xs font-semibold text-winter-blue hover:underline cursor-pointer"
                    >
                      View details
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div
          role="note"
          className="rounded-2xl border border-amber bg-white/95 px-4 py-3 text-xs sm:text-sm text-ink flex items-start gap-2.5 shadow-sm"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Always check local road conditions, highway advisories, and official
            IMD weather warnings before travelling in winter.
          </span>
        </div>

        <TravelCompareBar
          selectedDestinations={selectedCompare}
          weatherById={weatherById}
          onRemove={(id) =>
            setCompareIds((prev) => prev.filter((item) => item !== id))
          }
          onClear={() => setCompareIds([])}
        />

        <div className="pt-2 text-xs text-ice-blue flex flex-wrap gap-x-4 gap-y-1">
          <span>
            Live weather by{' '}
            <a
              href={OPEN_METEO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white hover:underline"
            >
              Open-Meteo
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </span>
          <span>
            Map by{' '}
            <a
              href={OPENFREEMAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white hover:underline"
            >
              OpenFreeMap
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </span>
          <span>Boundaries: LGD via India Geodata (not an official map)</span>
        </div>
      </section>

      <TravelDetailPanel
        destination={activeDestination}
        liveWeather={activeDestination ? weatherById[activeDestination.id] : null}
        forecast={detailForecast}
        forecastLoading={detailLoading}
        forecastError={detailError}
        onRetryForecast={() => setDetailRetryTick((prev) => prev + 1)}
        onClose={() => setActiveDestination(null)}
      />
    </>
  );
}
