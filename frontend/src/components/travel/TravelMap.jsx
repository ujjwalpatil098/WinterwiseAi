import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  addProtocol,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Protocol } from 'pmtiles';
import { Calendar, Check, Plus, RefreshCw, X } from 'lucide-react';
import {
  BOUNDARY_FILES,
  BOUNDARY_ZOOM_LEVELS,
  INDIA_MAP_CENTER,
  INDIA_MAP_ZOOM,
  OPENFREEMAP_POSITRON_STYLE,
} from '../../config/radarConfig';
import {
  TRAVEL_TEMP_LEGEND,
  getTemperaturePinStyle,
  haversineKm,
} from '../../config/travelConfig';
import { formatMetric, isValidNumber } from '../../utils/weatherHelpers';
import DestinationPhoto from './DestinationPhoto';

const BOUNDARY_LAYER_IDS = [
  'boundary_3',
  'boundary_2',
  'boundary_disputed',
  'boundary_state',
  'boundary_country_z0-4',
  'boundary_country_z5-',
];

// Prevent nearby Himalayan pins from overlapping each other at country zoom
const PIN_PLACEMENT = {
  gulmarg: { anchor: 'right', offset: [-6, -2] },
  srinagar: { anchor: 'left', offset: [6, 2] },
  manali: { anchor: 'bottom', offset: [0, -4] },
  shimla: { anchor: 'top', offset: [0, 4] },
};

let pmtilesRegistered = false;
function ensurePmtilesProtocol() {
  if (pmtilesRegistered) return;
  const protocol = new Protocol();
  addProtocol('pmtiles', protocol.tile);
  pmtilesRegistered = true;
}

function cleanBasemapStyle(map) {
  const style = map.getStyle();
  if (!style || !Array.isArray(style.layers)) return;
  for (const layer of style.layers) {
    const id = layer.id || '';
    const srcLayer = layer['source-layer'] || '';
    const isBoundary =
      BOUNDARY_LAYER_IDS.includes(id) ||
      srcLayer === 'boundary' ||
      id.startsWith('boundary');
    const isClutterLabel =
      srcLayer === 'poi' ||
      srcLayer === 'transportation_name' ||
      srcLayer === 'aerodrome_label' ||
      id.startsWith('poi') ||
      id.startsWith('highway_name') ||
      id.startsWith('highway-name') ||
      id === 'waterway_line_label';

    if (isBoundary || isClutterLabel) {
      map.setLayoutProperty(id, 'visibility', 'none');
    }
  }
}

function fitDestinationsBounds(map, list, { maxZoom = 6, duration = 0 } = {}) {
  if (!map || !Array.isArray(list) || list.length === 0) return;
  const bounds = new LngLatBounds();
  for (const item of list) {
    bounds.extend([item.longitude, item.latitude]);
  }
  map.fitBounds(bounds, {
    padding: { top: 48, bottom: 56, left: 48, right: 48 },
    maxZoom,
    duration,
  });
}

export default function TravelMap({
  destinations,
  weatherById,
  activeDestinationId,
  matchedIds = [],
  hasActiveFilter = false,
  compareIds = [],
  userLocation = null,
  onSelectDestination,
  onToggleCompare,
  resetTrigger = 0,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(new Map());
  const userMarkerRef = useRef(null);
  const destinationsRef = useRef(destinations);
  const styleReadyRef = useRef(false);

  const [mapLoading, setMapLoading] = useState(true);
  const [mapError, setMapError] = useState(null);
  const [previewId, setPreviewId] = useState(null);

  useEffect(() => {
    destinationsRef.current = destinations;
  }, [destinations]);

  // Close pin preview on Escape
  useEffect(() => {
    if (!previewId) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setPreviewId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewId]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;
    ensurePmtilesProtocol();

    const map = new MapLibreMap({
      container: containerRef.current,
      style: OPENFREEMAP_POSITRON_STYLE,
      center: INDIA_MAP_CENTER,
      zoom: INDIA_MAP_ZOOM,
      attributionControl: true,
    });

    map.addControl(new NavigationControl({ visualizePitch: false }), 'top-right');

    map.on('style.load', async () => {
      styleReadyRef.current = true;
      setMapLoading(false);
      cleanBasemapStyle(map);
      fitDestinationsBounds(map, destinationsRef.current, { maxZoom: 6, duration: 0 });

      try {
        const res = await fetch(BOUNDARY_FILES.states.url, { method: 'HEAD' });
        if (res.ok && !map.getSource('travel-lgd-states')) {
          map.addSource('travel-lgd-states', {
            type: 'vector',
            url: `pmtiles://${BOUNDARY_FILES.states.url}`,
            maxzoom: 10,
          });
          map.addLayer({
            id: 'travel-lgd-states-line',
            type: 'line',
            source: 'travel-lgd-states',
            'source-layer': BOUNDARY_FILES.states.sourceLayer,
            minzoom: 0,
            maxzoom: BOUNDARY_ZOOM_LEVELS.DISTRICT_MAX,
            paint: {
              'line-color': '#475569',
              'line-width': 1.1,
              'line-opacity': 0.55,
            },
          });
        }
      } catch {
        // Ignore if boundary file unavailable
      }
    });

    map.on('click', (event) => {
      if (event.originalEvent?.target === map.getCanvas()) {
        setPreviewId(null);
      }
    });

    map.on('error', (event) => {
      if (event?.error?.message && !styleReadyRef.current) {
        setMapLoading(false);
        setMapError('Unable to load the India destination map.');
      }
    });

    mapRef.current = map;
    const markerMap = markersRef.current;

    return () => {
      styleReadyRef.current = false;
      for (const marker of markerMap.values()) {
        marker.remove();
      }
      markerMap.clear();
      userMarkerRef.current?.remove();
      userMarkerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Render destination markers with live temperature, colour, and match highlighting
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    for (const marker of markersRef.current.values()) {
      marker.remove();
    }
    markersRef.current.clear();

    const matchedSet = new Set(matchedIds);

    for (const dest of destinations) {
      const temp = weatherById?.[dest.id]?.temperature;
      const pinStyle = getTemperaturePinStyle(temp);
      const isSelected = dest.id === activeDestinationId || dest.id === previewId;
      const isMatch = matchedSet.has(dest.id);
      const isDimmed = hasActiveFilter && !isMatch && !isSelected;

      const el = document.createElement('button');
      el.type = 'button';
      const tempText = isValidNumber(temp) ? ` · ${Math.round(temp)}°C` : '';
      el.setAttribute(
        'aria-label',
        `${dest.name}, ${dest.state}${isValidNumber(temp) ? `, ${Math.round(temp)} degrees Celsius` : ''}`
      );
      el.style.backgroundColor = pinStyle.bg;
      el.style.color = pinStyle.text;
      el.style.borderColor = isSelected ? '#F59E0B' : pinStyle.border;
      el.className = `flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] sm:text-xs font-bold shadow-md border-2 whitespace-nowrap transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
        isSelected
          ? 'scale-110 ring-2 ring-amber z-20'
          : isMatch && hasActiveFilter
            ? 'ring-2 ring-white scale-105 z-10'
            : isDimmed
              ? 'opacity-45 hover:opacity-100'
              : 'hover:scale-105'
      }`;
      el.textContent = `${dest.name}${tempText}`;

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        setPreviewId(dest.id);
      });
      el.addEventListener('mouseenter', () => {
        setPreviewId(dest.id);
      });
      el.addEventListener('focus', () => {
        setPreviewId(dest.id);
      });

      const placement = PIN_PLACEMENT[dest.id] ?? {
        anchor: 'center',
        offset: [0, 0],
      };

      const marker = new Marker({
        element: el,
        anchor: placement.anchor,
        offset: placement.offset,
      })
        .setLngLat([dest.longitude, dest.latitude])
        .addTo(map);

      markersRef.current.set(dest.id, marker);
    }
  }, [
    destinations,
    weatherById,
    activeDestinationId,
    previewId,
    matchedIds,
    hasActiveFilter,
  ]);

  // Render user location marker when "Distance from me" resolves
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    userMarkerRef.current?.remove();
    userMarkerRef.current = null;

    if (!userLocation) return;

    const el = document.createElement('div');
    el.className =
      'flex items-center gap-1 rounded-full bg-amber px-2.5 py-1 text-[11px] font-bold text-ink border-2 border-navy shadow-md';
    el.textContent = 'You';
    el.setAttribute('aria-label', 'Your location');

    userMarkerRef.current = new Marker({ element: el })
      .setLngLat([userLocation.longitude, userLocation.latitude])
      .addTo(map);
  }, [userLocation]);

  // Zoom to trip finder matches when filter is active
  const matchKey = matchedIds.join(',');
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current || !hasActiveFilter) return;
    const matchedList = destinationsRef.current.filter((d) =>
      matchedIds.includes(d.id)
    );
    if (matchedList.length > 0) {
      fitDestinationsBounds(map, matchedList, { maxZoom: 6.8, duration: 700 });
    }
  }, [hasActiveFilter, matchKey, matchedIds]);

  // Reset map bounds on Reset button
  useEffect(() => {
    const map = mapRef.current;
    if (!map || resetTrigger === 0) return;
    setPreviewId(null);
    fitDestinationsBounds(map, destinationsRef.current, {
      maxZoom: 6,
      duration: 700,
    });
  }, [resetTrigger]);

  const previewDestination = useMemo(() => {
    if (!previewId) return null;
    const found = destinations.find((d) => d.id === previewId) ?? null;
    if (!found) return null;
    if (hasActiveFilter && !matchedIds.includes(found.id)) return null;
    return found;
  }, [destinations, previewId, hasActiveFilter, matchedIds]);

  const previewWeather = previewDestination
    ? weatherById?.[previewDestination.id]
    : null;
  const previewIsCompared = previewDestination
    ? compareIds.includes(previewDestination.id)
    : false;
  const previewDistanceKm =
    previewDestination && userLocation
      ? Math.round(
          haversineKm(
            userLocation.latitude,
            userLocation.longitude,
            previewDestination.latitude,
            previewDestination.longitude
          )
        )
      : null;

  return (
    <div className="space-y-2.5">
      <div className="relative w-full h-[360px] sm:h-[420px] rounded-2xl overflow-hidden border border-frost-gray bg-ice-blue/40 shadow-sm">
        <div
          ref={containerRef}
          className="w-full h-full"
          aria-label="Interactive map of Indian winter destinations"
        />

        {/* Small temperature legend */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-frost-gray bg-white/95 px-2.5 py-1.5 shadow-xs backdrop-blur">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted mr-0.5">
            Temp:
          </span>
          {TRAVEL_TEMP_LEGEND.map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold"
              style={{ backgroundColor: item.bg, color: item.text }}
            >
              {item.label}
            </span>
          ))}
        </div>

        {/* Pin hover/tap preview card */}
        {previewDestination && (
          <div
            role="region"
            aria-label={`Preview for ${previewDestination.name}`}
            className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:left-3 sm:bottom-3 sm:w-80 rounded-2xl border border-frost-gray bg-white text-ink shadow-xl overflow-hidden z-30"
          >
            <div className="relative">
              <DestinationPhoto
                destination={previewDestination}
                className="h-28"
              />
              <button
                type="button"
                onClick={() => setPreviewId(null)}
                aria-label="Close pin preview"
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-navy/80 text-white hover:bg-navy cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-ink">
                    {previewDestination.name}
                  </h3>
                  <p className="text-xs text-ink-muted">
                    {previewDestination.state}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-winter-blue">
                    {formatMetric(previewWeather?.temperature, '°C')}
                  </div>
                  <div className="text-[11px] text-ink-muted">
                    Feels {formatMetric(previewWeather?.feelsLike, '°C')}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-winter-blue" aria-hidden="true" />
                  Best: {previewDestination.bestMonths}
                </span>
                {previewDistanceKm !== null && (
                  <span className="font-semibold text-navy">
                    ~{previewDistanceKm.toLocaleString('en-IN')} km straight-line
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectDestination?.(previewDestination);
                    setPreviewId(null);
                  }}
                  className="flex-1 rounded-xl bg-winter-blue px-3 py-1.5 text-xs font-semibold text-ink-light hover:bg-winter-blue/90 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue"
                >
                  View details
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCompare?.(previewDestination.id)}
                  disabled={!previewIsCompared && compareIds.length >= 3}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                    previewIsCompared
                      ? 'bg-ice-blue text-navy'
                      : 'border border-frost-gray bg-snow text-ink hover:bg-ice-blue/40'
                  }`}
                >
                  {previewIsCompared ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Added
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Compare
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {mapLoading && !mapError && (
          <div
            role="status"
            className="absolute inset-0 flex items-center justify-center bg-snow/90 text-ink-muted"
          >
            <div className="flex items-center gap-2 rounded-xl border border-frost-gray bg-white px-4 py-2.5 shadow-xs">
              <RefreshCw
                className="h-4 w-4 animate-spin text-winter-blue"
                aria-hidden="true"
              />
              <span className="text-sm font-medium text-ink">
                Loading destination map...
              </span>
            </div>
          </div>
        )}
        {mapError && (
          <div
            role="alert"
            className="absolute inset-0 flex items-center justify-center bg-navy/90 p-6 text-center text-sm text-ink-light"
          >
            {mapError}
          </div>
        )}
      </div>
    </div>
  );
}
