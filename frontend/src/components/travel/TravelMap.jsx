import { useEffect, useRef, useState } from 'react';
import {
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  addProtocol,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Protocol } from 'pmtiles';
import { RefreshCw } from 'lucide-react';
import {
  BOUNDARY_FILES,
  BOUNDARY_ZOOM_LEVELS,
  INDIA_MAP_CENTER,
  INDIA_MAP_ZOOM,
  OPENFREEMAP_LIBERTY_STYLE,
} from '../../config/radarConfig';

const BOUNDARY_LAYER_IDS = [
  'boundary_3',
  'boundary_2',
  'boundary_disputed',
  'boundary_state',
  'boundary_country_z0-4',
  'boundary_country_z5-',
];

let pmtilesRegistered = false;
function ensurePmtilesProtocol() {
  if (pmtilesRegistered) return;
  const protocol = new Protocol();
  addProtocol('pmtiles', protocol.tile);
  pmtilesRegistered = true;
}

function hideBasemapBoundaries(map) {
  const style = map.getStyle();
  if (!style || !Array.isArray(style.layers)) return;
  for (const layer of style.layers) {
    if (
      BOUNDARY_LAYER_IDS.includes(layer.id) ||
      layer['source-layer'] === 'boundary' ||
      layer.id.startsWith('boundary')
    ) {
      map.setLayoutProperty(layer.id, 'visibility', 'none');
    }
  }
}

function fitAllDestinations(map, destinations, duration = 0) {
  if (!map || !Array.isArray(destinations) || destinations.length === 0) return;
  const bounds = new LngLatBounds();
  for (const dest of destinations) {
    bounds.extend([dest.longitude, dest.latitude]);
  }
  map.fitBounds(bounds, {
    padding: { top: 48, bottom: 48, left: 48, right: 48 },
    maxZoom: 6,
    duration,
  });
}

export default function TravelMap({
  destinations,
  activeDestinationId,
  onSelectDestination,
  resetTrigger = 0,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(new Map());
  const onSelectRef = useRef(onSelectDestination);
  const destinationsRef = useRef(destinations);
  const [mapLoading, setMapLoading] = useState(true);
  const [mapError, setMapError] = useState(null);

  useEffect(() => {
    onSelectRef.current = onSelectDestination;
  }, [onSelectDestination]);

  useEffect(() => {
    destinationsRef.current = destinations;
  }, [destinations]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;
    ensurePmtilesProtocol();

    const map = new MapLibreMap({
      container: containerRef.current,
      style: OPENFREEMAP_LIBERTY_STYLE,
      center: INDIA_MAP_CENTER,
      zoom: INDIA_MAP_ZOOM,
      attributionControl: true,
    });

    map.addControl(new NavigationControl({ visualizePitch: false }), 'top-right');

    map.on('style.load', async () => {
      setMapLoading(false);
      hideBasemapBoundaries(map);
      fitAllDestinations(map, destinationsRef.current, 0);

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
              'line-color': '#1E3A8A',
              'line-width': 1.2,
              'line-opacity': 0.7,
            },
          });
        }
      } catch {
        // Ignore if boundary file unavailable
      }
    });

    map.on('error', (event) => {
      if (event?.error?.message && !map.isStyleLoaded()) {
        setMapLoading(false);
        setMapError('Unable to load the India destination map.');
      }
    });

    mapRef.current = map;
    const markerMap = markersRef.current;

    return () => {
      for (const marker of markerMap.values()) {
        marker.remove();
      }
      markerMap.clear();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    for (const marker of markersRef.current.values()) {
      marker.remove();
    }
    markersRef.current.clear();

    for (const dest of destinations) {
      const isActive = dest.id === activeDestinationId;
      const el = document.createElement('button');
      el.type = 'button';
      el.setAttribute('aria-label', `Select ${dest.name}, ${dest.state}`);
      el.className = `flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold shadow-md border transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
        isActive
          ? 'bg-amber text-ink border-navy scale-110 z-10'
          : 'bg-navy text-ink-light border-white/80 hover:scale-105'
      }`;
      el.textContent = dest.name;
      el.addEventListener('click', () => onSelectRef.current?.(dest));

      const marker = new Marker({ element: el })
        .setLngLat([dest.longitude, dest.latitude])
        .addTo(map);
      markersRef.current.set(dest.id, marker);
    }
  }, [destinations, activeDestinationId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || resetTrigger === 0) return;
    fitAllDestinations(map, destinationsRef.current, 700);
  }, [resetTrigger]);

  return (
    <div className="relative w-full h-[320px] sm:h-[380px] rounded-2xl overflow-hidden border border-frost-gray bg-ice-blue/40 shadow-sm">
      <div
        ref={containerRef}
        className="w-full h-full"
        aria-label="Interactive map of Indian winter destinations"
      />
      {mapLoading && !mapError && (
        <div
          role="status"
          className="absolute inset-0 flex items-center justify-center bg-snow/90 text-ink-muted"
        >
          <div className="flex items-center gap-2 rounded-xl border border-frost-gray bg-white px-4 py-2.5 shadow-xs">
            <RefreshCw className="h-4 w-4 animate-spin text-winter-blue" aria-hidden="true" />
            <span className="text-sm font-medium text-ink">Loading destination map...</span>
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
  );
}
