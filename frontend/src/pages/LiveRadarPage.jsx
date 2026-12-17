import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CloudOff,
  ExternalLink,
  Globe,
  Map as MapIcon,
  Radar,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import PageHeader from '../components/PageHeader';
import RadarControls from '../components/radar/RadarControls';
import RadarLocationPanel from '../components/radar/RadarLocationPanel';
import RadarMap from '../components/radar/RadarMap';
import { OPENFREEMAP_URL, RAINVIEWER_URL } from '../config/radarConfig';
import { DEFAULT_LOCATION, OPEN_METEO_URL } from '../config/weatherConfig';
import {
  OSM_ATTRIBUTION_URL,
  reverseGeocode,
  searchPlaces,
} from '../services/geocodingApi';
import { fetchRainViewerFrames } from '../services/radarApi';
import { fetchPointRadarWeather } from '../services/weatherApi';

export default function LiveRadarPage() {
  const [framesState, setFramesState] = useState({
    requestKey: null,
    frames: [],
    error: null,
  });
  const [framesRetryTick, setFramesRetryTick] = useState(0);

  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [opacity, setOpacity] = useState(0.75);
  const [projection, setProjection] = useState('mercator');
  const [flyToTrigger, setFlyToTrigger] = useState(0);
  const [resetTrigger, setResetTrigger] = useState(0);

  const [selectedPoint, setSelectedPoint] = useState(DEFAULT_LOCATION);
  const [pointState, setPointState] = useState({
    requestKey: null,
    data: null,
    error: null,
  });
  const [pointRetryTick, setPointRetryTick] = useState(0);

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const searchRequestIdRef = useRef(0);
  const searchAbortRef = useRef(null);
  const reverseAbortRef = useRef(null);

  const activeFramesKey = `frames-${framesRetryTick}`;
  const framesLoading = framesState.requestKey !== activeFramesKey;
  const frames =
    framesState.requestKey === activeFramesKey ? framesState.frames : [];
  const framesError =
    framesState.requestKey === activeFramesKey ? framesState.error : null;

  const activePointKey = `${selectedPoint.latitude},${selectedPoint.longitude},${pointRetryTick}`;
  const pointLoading = pointState.requestKey !== activePointKey;
  const pointWeather =
    pointState.requestKey === activePointKey ? pointState.data : null;
  const pointError =
    pointState.requestKey === activePointKey ? pointState.error : null;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchRainViewerFrames({ signal: controller.signal })
      .then((loadedFrames) => {
        if (!active) return;
        setFramesState({
          requestKey: activeFramesKey,
          frames: loadedFrames,
          error: null,
        });
        setFrameIndex(Math.max(0, loadedFrames.length - 1));
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setFramesState({
          requestKey: activeFramesKey,
          frames: [],
          error:
            err?.message ||
            'Unable to load RainViewer radar frames. Please try again.',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [activeFramesKey]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    fetchPointRadarWeather(selectedPoint.latitude, selectedPoint.longitude, {
      signal: controller.signal,
    })
      .then((data) => {
        if (!active) return;
        setPointState({
          requestKey: activePointKey,
          data,
          error: null,
        });
      })
      .catch((err) => {
        if (!active || err?.name === 'AbortError') return;
        setPointState({
          requestKey: activePointKey,
          data: null,
          error:
            err?.message ||
            'Unable to load weather for this point. Please try again.',
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedPoint.latitude, selectedPoint.longitude, activePointKey]);

  useEffect(() => {
    if (!playing || frames.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % frames.length);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, frames.length]);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
      reverseAbortRef.current?.abort();
    };
  }, []);

  const handleRetryFrames = useCallback(() => {
    setPlaying(false);
    setFramesRetryTick((prev) => prev + 1);
  }, []);

  const handleRetryPoint = useCallback(() => {
    setPointRetryTick((prev) => prev + 1);
  }, []);

  const handleMapClick = useCallback((coords) => {
    reverseAbortRef.current?.abort();
    const controller = new AbortController();
    reverseAbortRef.current = controller;

    setSelectedPoint({
      id: 'clicked-point',
      name: '',
      taluka: '',
      district: '',
      state: '',
      latitude: coords.latitude,
      longitude: coords.longitude,
    });

    reverseGeocode(coords.latitude, coords.longitude, {
      signal: controller.signal,
    })
      .then((place) => {
        if (controller.signal.aborted || !place) return;
        setSelectedPoint({
          ...place,
          id: 'clicked-point',
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
      })
      .catch(() => {
        // Keep coordinate fallback if reverse geocoding fails
      });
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

  const handleSelectCity = (city) => {
    setSelectedPoint(city);
    setFlyToTrigger((prev) => prev + 1);
    setSearchResults([]);
    setHasSearched(false);
    setSearchError(null);
  };

  const handleClearSearch = () => {
    setSearchResults([]);
    setHasSearched(false);
    setSearchError(null);
  };

  const activeFrame = frames[frameIndex] ?? null;

  return (
    <>
      <PageHeader
        title="Live Weather Radar"
        description="Past precipitation radar across India with interactive map controls and point weather."
        badge="Live Radar"
        icon={Radar}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={projection === 'globe' ? 'primary' : 'outline'}
              size="sm"
              className={projection === 'globe' ? '' : 'bg-white/95 hover:bg-white'}
              onClick={() =>
                setProjection((prev) => (prev === 'mercator' ? 'globe' : 'mercator'))
              }
            >
              {projection === 'globe' ? (
                <>
                  <MapIcon className="h-4 w-4" aria-hidden="true" />
                  Switch to Flat Map
                </>
              ) : (
                <>
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  Switch to Globe
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="bg-white/95 hover:bg-white"
              onClick={() => setResetTrigger((prev) => prev + 1)}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Center on India
            </Button>
          </div>

          <div className="text-xs text-ice-blue">
            Projection:{' '}
            <span className="font-semibold text-ink-light">
              {projection === 'globe' ? 'Globe' : 'Flat (Mercator)'}
            </span>
          </div>
        </div>

        <RadarMap
          activeFrame={activeFrame}
          opacity={opacity}
          projection={projection}
          selectedPoint={selectedPoint}
          flyToTrigger={flyToTrigger}
          onMapClick={handleMapClick}
          resetTrigger={resetTrigger}
        />

        {framesLoading && (
          <Card>
            <div className="flex items-center gap-3 text-ink-muted" role="status">
              <RefreshCw
                className="h-5 w-5 animate-spin text-winter-blue"
                aria-hidden="true"
              />
              <span className="text-sm font-medium">
                Loading RainViewer radar frames...
              </span>
            </div>
          </Card>
        )}

        {!framesLoading && framesError && (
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
                    Unable to load radar frames
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">{framesError}</p>
                </div>
              </div>
              <Button type="button" variant="primary" onClick={handleRetryFrames}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retry
              </Button>
            </div>
          </Card>
        )}

        {!framesLoading && !framesError && frames.length > 0 && (
          <RadarControls
            frames={frames}
            frameIndex={frameIndex}
            onFrameChange={(idx) => {
              setPlaying(false);
              setFrameIndex(idx);
            }}
            playing={playing}
            onTogglePlay={() => setPlaying((prev) => !prev)}
            opacity={opacity}
            onOpacityChange={setOpacity}
          />
        )}

        <RadarLocationPanel
          selectedPoint={selectedPoint}
          pointWeather={pointWeather}
          pointLoading={pointLoading}
          pointError={pointError}
          onRetryPoint={handleRetryPoint}
          query={query}
          onQueryChange={setQuery}
          onSearchSubmit={handleSearchSubmit}
          searchResults={searchResults}
          searching={searching}
          searchError={searchError}
          hasSearched={hasSearched}
          onSelectCity={handleSelectCity}
          onClearSearch={handleClearSearch}
        />

        <div className="pt-2 text-xs text-ice-blue space-y-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              Basemap by{' '}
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
            <span>
              Radar tiles by{' '}
              <a
                href={RAINVIEWER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white hover:underline"
              >
                RainViewer
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </span>
            <span>
              Point weather by{' '}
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
              Search &amp; reverse geocoding by{' '}
              <a
                href={OSM_ATTRIBUTION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-cyan hover:text-white hover:underline"
              >
                © OpenStreetMap contributors
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </span>
            <span>Boundaries: LGD via India Geodata (not an official map)</span>
          </div>
          <p>
            Administrative boundary lines from the basemap are hidden; LGD
            area boundaries are provided for regional orientation and are not an
            official map of India. Weather metrics are an area estimate and
            radar coverage is regional.
          </p>
        </div>
      </section>
    </>
  );
}
