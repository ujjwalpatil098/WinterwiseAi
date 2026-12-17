import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CloudOff,
  ExternalLink,
  Flame,
  HeartPulse,
  RefreshCw,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import WinterIllustration from '../components/illustrations/WinterIllustration';
import LocationSearchBar from '../components/weather/LocationSearchBar';
import { DEFAULT_LOCATION, OPEN_METEO_URL } from '../config/weatherConfig';
import { buildWellnessGuidance } from '../config/wellnessConfig';
import {
  OSM_ATTRIBUTION_URL,
  reverseGeocode,
  searchPlaces,
} from '../services/geocodingApi';
import { fetchWeatherForecast } from '../services/weatherApi';
import { formatLocationLabel, formatMetric } from '../utils/weatherHelpers';

export default function WellnessPage() {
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
            'Unable to load weather for wellness guidance. Please retry.',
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
    return buildWellnessGuidance(weather);
  }, [weather]);

  return (
    <>
      <PageHeader
        title="Winter Wellness"
        description="Hydration, skin care, warm food, indoor activity, and heating safety grounded in public health guidance."
        badge="Health & Safety"
        icon={HeartPulse}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border border-amber bg-white/95 px-4 py-3 text-xs sm:text-sm text-ink shadow-sm"
        >
          <AlertTriangle
            className="h-4 w-4 shrink-0 mt-0.5 text-ink"
            aria-hidden="true"
          />
          <span>
            <strong>General information only:</strong> This page is not medical
            advice or a diagnosis. Consult a qualified doctor or healthcare
            professional for medical concerns or emergencies.
          </span>
        </div>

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
                    Wellness Context — {formatLocationLabel(selectedLocation)}
                  </h2>
                  <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
                    Feels like {formatMetric(weather.current?.feelsLike, '°C')} ·
                    Humidity {formatMetric(weather.current?.humidity, '%')} ·
                    Rain probability{' '}
                    {formatMetric(weather.current?.rainProbability, '%')}
                  </p>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {guidance.sections.map((section) => (
                <Card key={section.id} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <WinterIllustration itemKey={section.id} className="w-10 h-10 shrink-0" />
                      <h3 className="text-base sm:text-lg font-bold text-ink">
                        {section.title}
                      </h3>
                    </div>
                    <ul className="mt-3 space-y-2.5 text-sm text-ink-muted leading-relaxed">
                      {section.items.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-winter-blue"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 pt-3 border-t border-frost-gray space-y-1 text-xs">
                    <div>
                      <a
                        href={section.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-winter-blue hover:underline"
                      >
                        {section.source.label}
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                    {section.secondarySource && (
                      <div>
                        <a
                          href={section.secondarySource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-winter-blue hover:underline"
                        >
                          {section.secondarySource.label}
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>

            <Card className="border-amber/60 bg-white">
              <div className="flex items-start gap-3.5">
                <WinterIllustration itemKey="heating-safety" className="w-11 h-11 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-amber shrink-0" aria-hidden="true" />
                    <h2 className="text-lg font-bold text-ink">
                      {guidance.heatingSafety.title}
                    </h2>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-ink leading-relaxed">
                    {guidance.heatingSafety.points.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-navy"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 pt-3 border-t border-amber/30 flex flex-wrap gap-4 text-xs">
                    <a
                      href={guidance.heatingSafety.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-navy hover:underline"
                    >
                      {guidance.heatingSafety.source.label}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    <a
                      href={guidance.heatingSafety.secondarySource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-navy hover:underline"
                    >
                      {guidance.heatingSafety.secondarySource.label}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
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
