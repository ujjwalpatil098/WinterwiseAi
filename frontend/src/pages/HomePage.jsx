import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CloudOff,
  ExternalLink,
  Info,
  Lightbulb,
  LocateFixed,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import HomeHero from '../components/home/HomeHero';
import IndiaHighlightsSection from '../components/home/IndiaHighlightsSection';
import WinterIllustration from '../components/illustrations/WinterIllustration';
import CurrentWeatherCard from '../components/weather/CurrentWeatherCard';
import WinterImpactSummaryCard from '../components/weather/WinterImpactSummaryCard';
import { EXPLORE_FEATURES, getWinterTipOfTheDay } from '../config/homeConfig';
import {
  DEFAULT_LOCATION,
  INDIA_WINTER_CITIES,
  OPEN_METEO_URL,
} from '../config/weatherConfig';
import { reverseGeocode } from '../services/geocodingApi';
import {
  fetchIndiaCitiesCurrentWeather,
  fetchWeatherForecast,
} from '../services/weatherApi';
import { formatLocationLabel } from '../utils/weatherHelpers';

function isOutsideIndiaTimezone(timezone) {
  if (!timezone) return false;
  return timezone !== 'Asia/Kolkata' && timezone !== 'Asia/Calcutta';
}

export default function HomePage() {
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

  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState(null);

  const activeRequestKey = `${selectedLocation.latitude},${selectedLocation.longitude},${retryTick}`;
  const loading = forecastState.requestKey !== activeRequestKey;
  const weather =
    forecastState.requestKey === activeRequestKey ? forecastState.data : null;
  const error =
    forecastState.requestKey === activeRequestKey ? forecastState.error : null;

  const activeIndiaKey = `home-india-${indiaRetryTick}`;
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

  const handleRetryForecast = useCallback(() => {
    setRetryTick((prev) => prev + 1);
  }, []);

  const handleRetryIndia = useCallback(() => {
    setIndiaRetryTick((prev) => prev + 1);
  }, []);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationNotice(
        'Geolocation is not supported by your browser. Continuing with Nashik.'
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
      },
      (geoError) => {
        setLocating(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setLocationNotice(
            'Location permission was denied. Continuing with the default city.'
          );
        } else {
          setLocationNotice(
            'Unable to determine your location right now. Continuing with the default city.'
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

  const dailyTip = getWinterTipOfTheDay();

  return (
    <>
      {/* 1. Hero */}
      <HomeHero />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
        {/* 2. Today's conditions */}
        <section aria-labelledby="todays-conditions-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2
                id="todays-conditions-heading"
                className="text-xl sm:text-2xl font-bold text-ink-light"
              >
                Today&apos;s conditions
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ice-blue">
                <span className="inline-flex items-center gap-1.5 font-medium text-ink-light">
                  <MapPin className="h-4 w-4 text-cyan" aria-hidden="true" />
                  {formatLocationLabel(selectedLocation)}
                </span>
                {selectedLocation.id === DEFAULT_LOCATION.id && (
                  <span className="inline-flex items-center rounded-full bg-white/15 border border-white/25 px-2.5 py-0.5 text-xs font-medium text-ink-light">
                    Default
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleUseMyLocation}
                disabled={locating}
                className="bg-white/95 hover:bg-white"
              >
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
                {locating ? 'Locating...' : 'Use my location'}
              </Button>
              <Button to="/weather" variant="primary" size="sm">
                Full forecast
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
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

          {showOutsideIndiaNotice && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-cyan/50 bg-ice-blue px-4 py-3 text-sm text-navy shadow-sm"
            >
              <Info
                className="h-4 w-4 shrink-0 mt-0.5 text-winter-blue"
                aria-hidden="true"
              />
              <span>
                Your location appears to be outside India. WinterWise AI is
                designed for winter conditions across India.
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
                <span className="text-sm font-medium">
                  Loading today&apos;s conditions for {selectedLocation.name}...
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
                    <h3 className="text-base font-bold text-ink">
                      Unable to load today&apos;s conditions
                    </h3>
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
            <div className="space-y-6">
              <CurrentWeatherCard weather={weather} />
              <WinterImpactSummaryCard weather={weather} />
            </div>
          )}
        </section>

        {/* 3. Winter across India (4 coldest + 2 warmest) */}
        <IndiaHighlightsSection
          items={indiaItems}
          loading={indiaLoading}
          error={indiaError}
          onRetry={handleRetryIndia}
        />

        {/* 4. Explore WinterWise */}
        <section aria-labelledby="explore-winterwise-heading" className="space-y-4">
          <div>
            <h2
              id="explore-winterwise-heading"
              className="text-xl sm:text-2xl font-bold text-ink-light"
            >
              Explore WinterWise
            </h2>
            <p className="text-sm text-ice-blue">
              Tools and seasonal guides built for winter across India.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EXPLORE_FEATURES.map((feature) => {
              return (
                <Link
                  key={feature.path}
                  to={feature.path}
                  className="group flex flex-col justify-between rounded-2xl border border-frost-gray bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:border-winter-blue/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <WinterIllustration itemKey={feature.path} className="w-11 h-11 shrink-0" />
                      {feature.comingSoon && (
                        <span className="inline-flex items-center rounded-full bg-cyan/25 px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                          Coming soon
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-base font-bold text-ink group-hover:text-winter-blue transition-colors">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-ink-muted leading-relaxed">
                      {feature.description}
                    </p>
                  </div>

                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-winter-blue">
                    Open {feature.title}
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 5. Winter tip of the day */}
        <section aria-labelledby="winter-tip-heading">
          <Card className="bg-gradient-to-r from-ice-blue/40 to-white">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber text-ink shadow-sm">
                <Lightbulb className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id="winter-tip-heading" className="text-lg font-bold text-ink">
                    Winter tip of the day
                  </h2>
                  <span className="text-xs font-medium text-ink-muted">
                    {dailyTip.dateLabel}
                  </span>
                </div>
                <p className="mt-2 text-sm sm:text-base text-ink leading-relaxed">
                  {dailyTip.tip}
                </p>
              </div>
            </div>
          </Card>
        </section>

        <div className="pt-2 text-xs text-ice-blue">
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
          .
        </div>
      </div>
    </>
  );
}
