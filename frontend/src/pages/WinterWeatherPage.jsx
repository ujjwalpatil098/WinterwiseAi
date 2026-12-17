import { useCallback, useEffect, useRef, useState } from 'react';
import { CloudOff, CloudSnow, ExternalLink, Info, RefreshCw } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import ColdAdvisoryCard from '../components/weather/ColdAdvisoryCard';
import CurrentWeatherCard from '../components/weather/CurrentWeatherCard';
import DailyForecastList from '../components/weather/DailyForecastList';
import HourlyForecastStrip from '../components/weather/HourlyForecastStrip';
import LocationSearchBar from '../components/weather/LocationSearchBar';
import WinterAcrossIndia from '../components/weather/WinterAcrossIndia';
import WinterImpactSummaryCard from '../components/weather/WinterImpactSummaryCard';
import {
  DEFAULT_LOCATION,
  INDIA_WINTER_CITIES,
  OPEN_METEO_URL,
} from '../config/weatherConfig';
import {
  fetchIndiaCitiesCurrentWeather,
  fetchWeatherForecast,
} from '../services/weatherApi';
import {
  OSM_ATTRIBUTION_URL,
  reverseGeocode,
  searchPlaces,
} from '../services/geocodingApi';

function isOutsideIndiaTimezone(timezone) {
  if (!timezone) return false;
  return timezone !== 'Asia/Kolkata' && timezone !== 'Asia/Calcutta';
}

export default function WinterWeatherPage() {
  const [selectedLocation, setSelectedLocation] = useState(DEFAULT_LOCATION);
  const [forecastState, setForecastState] = useState({
    requestKey: null,
    data: null,
    error: null,
  });
  const [retryTick, setRetryTick] = useState(0);

  const [indiaState, setIndiaState] = useState({
    requestKey: null,
    items: [],
    error: null,
  });
  const [indiaRetryTick, setIndiaRetryTick] = useState(0);

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState(null);

  const forecastTopRef = useRef(null);
  const searchRequestIdRef = useRef(0);
  const searchAbortRef = useRef(null);

  const activeRequestKey = `${selectedLocation.latitude},${selectedLocation.longitude},${retryTick}`;
  const loading = forecastState.requestKey !== activeRequestKey;
  const weather =
    forecastState.requestKey === activeRequestKey ? forecastState.data : null;
  const error =
    forecastState.requestKey === activeRequestKey ? forecastState.error : null;

  const activeIndiaKey = `india-${indiaRetryTick}`;
  const indiaLoading = indiaState.requestKey !== activeIndiaKey;
  const indiaItems =
    indiaState.requestKey === activeIndiaKey ? indiaState.items : [];
  const indiaError =
    indiaState.requestKey === activeIndiaKey ? indiaState.error : null;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchWeatherForecast(selectedLocation.latitude, selectedLocation.longitude, {
      signal: controller.signal,
    })
      .then((data) => {
        if (!active) return;
        setForecastState({
          requestKey: activeRequestKey,
          data,
          error: null,
        });
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setForecastState({
          requestKey: activeRequestKey,
          data: null,
          error:
            err?.message ||
            'Unable to load weather data. Please check your connection and try again.',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedLocation.latitude, selectedLocation.longitude, activeRequestKey]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchIndiaCitiesCurrentWeather(INDIA_WINTER_CITIES, {
      signal: controller.signal,
    })
      .then((items) => {
        if (!active) return;
        setIndiaState({
          requestKey: activeIndiaKey,
          items,
          error: null,
        });
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setIndiaState({
          requestKey: activeIndiaKey,
          items: [],
          error:
            err?.message ||
            'Unable to load regional weather across India. Please try again.',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [activeIndiaKey]);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
    };
  }, []);

  const handleRetryForecast = useCallback(() => {
    setRetryTick((prev) => prev + 1);
  }, []);

  const handleRetryIndia = useCallback(() => {
    setIndiaRetryTick((prev) => prev + 1);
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

  const handleSelectIndiaCity = (city) => {
    handleSelectLocation(city);
    forecastTopRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleClearResults = () => {
    setSearchResults([]);
    setHasSearched(false);
    setSearchError(null);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationNotice(
        'Geolocation is not supported by your browser. Continuing with the selected city.'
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
            ? { ...resolved, id: 'device-location', isDeviceLocation: true }
            : {
                id: 'device-location',
                isDeviceLocation: true,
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
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setLocationNotice(
            'Location permission was denied. Showing weather for the current city instead.'
          );
        } else {
          setLocationNotice(
            'Unable to determine your location right now. Showing weather for the current city instead.'
          );
        }
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const showOutsideIndiaNotice =
    selectedLocation.id === 'device-location' &&
    !loading &&
    !error &&
    weather &&
    isOutsideIndiaTimezone(weather.timezone);

  return (
    <>
      <PageHeader
        title="Winter Weather"
        description="Live winter conditions, hourly outlook, 10-day forecast, and regional coverage across India."
        badge="All India Live Forecast"
        icon={CloudSnow}
      />

      <section
        ref={forecastTopRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 scroll-mt-20"
      >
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

        {showOutsideIndiaNotice && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-cyan/50 bg-ice-blue px-4 py-3 text-sm text-navy shadow-sm"
          >
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-winter-blue" aria-hidden="true" />
            <span>
              Your location appears to be outside India. WinterWise AI is designed
              for winter conditions across India.
            </span>
          </div>
        )}

        {loading && (
          <Card>
            <div className="flex items-center gap-3 text-ink-muted" role="status">
              <RefreshCw
                className="h-5 w-5 animate-spin text-winter-blue"
                aria-hidden="true"
              />
              <span className="text-sm sm:text-base font-medium">
                Loading weather data for {selectedLocation.name}...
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
                    Unable to load weather forecast
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">{error}</p>
                </div>
              </div>
              <Button
                type="button"
                variant="primary"
                onClick={handleRetryForecast}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retry
              </Button>
            </div>
          </Card>
        )}

        {!loading && !error && weather && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <CurrentWeatherCard weather={weather} />
              </div>
              <ColdAdvisoryCard feelsLike={weather.current.feelsLike} />
            </div>

            <WinterImpactSummaryCard weather={weather} />

            <HourlyForecastStrip hourly24={weather.hourly24} />

            <DailyForecastList daily10={weather.daily10} />
          </>
        )}

        <WinterAcrossIndia
          items={indiaItems}
          loading={indiaLoading}
          error={indiaError}
          onRetry={handleRetryIndia}
          onSelectCity={handleSelectIndiaCity}
          selectedCityName={selectedLocation.name}
        />

        <div className="pt-2 text-xs text-ice-blue flex flex-wrap items-center justify-between gap-2">
          <span>
            Weather data provided by{' '}
            <a
              href={OPEN_METEO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan rounded"
            >
              Open-Meteo
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            . Place search by{' '}
            <a
              href={OSM_ATTRIBUTION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan rounded"
            >
              © OpenStreetMap contributors
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            .
          </span>
        </div>
      </section>
    </>
  );
}
