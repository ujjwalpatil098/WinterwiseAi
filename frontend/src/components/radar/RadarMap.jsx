import { useEffect, useRef, useState } from 'react';
import {
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  addProtocol,
  setWorkerUrl,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Protocol } from 'pmtiles';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { RefreshCw } from 'lucide-react';
import {
  BOUNDARY_FILES,
  BOUNDARY_ZOOM_LEVELS,
  INDIA_MAP_CENTER,
  INDIA_MAP_ZOOM,
  OPENFREEMAP_LIBERTY_STYLE,
  RAINVIEWER_MAX_ZOOM,
} from '../../config/radarConfig';

setWorkerUrl(workerUrl);
const RADAR_SOURCE_ID = 'rainviewer-radar-source';
const RADAR_LAYER_ID = 'rainviewer-radar-layer';

const STATE_SOURCE_ID = 'lgd-states-source';
const DISTRICT_SOURCE_ID = 'lgd-districts-source';
const TALUKA_SOURCE_ID = 'lgd-subdistricts-source';

const INTERACTIVE_FILL_LAYERS = [
  'lgd-subdistricts-fill',
  'lgd-districts-fill',
  'lgd-states-fill',
];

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

function hideAdministrativeBoundaries(map) {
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

function getFirstSymbolLayerId(map) {
  return map.getStyle()?.layers?.find((layer) => layer.type === 'symbol')?.id;
}

function getBoundaryInsertionBeforeId(map) {
  if (map.getLayer(RADAR_LAYER_ID)) {
    return RADAR_LAYER_ID;
  }
  return getFirstSymbolLayerId(map);
}

function formatAreaFromFeature(feature) {
  if (!feature?.properties) return null;
  const props = feature.properties;
  const layerId = feature.layer?.id;
  const objectId = props.OBJECTID ?? null;

  if (layerId === 'lgd-subdistricts-fill') {
    const name = props.sdtname?.trim();
    if (!name) return null;
    const parent = [props.dtname?.trim(), props.stname?.trim()]
      .filter(Boolean)
      .join(', ');
    return {
      level: 'taluka',
      levelLabel: 'Taluka',
      name,
      parent,
      objectId,
    };
  }

  if (layerId === 'lgd-districts-fill') {
    const name = (props.dtname || props.Dist || '').trim();
    if (!name) return null;
    const parent = (props.stname || '').trim();
    return {
      level: 'district',
      levelLabel: 'District',
      name,
      parent,
      objectId,
    };
  }

  if (layerId === 'lgd-states-fill') {
    const name = (props.Remarks || props.STNAME || '').trim();
    if (!name) return null;
    return {
      level: 'state',
      levelLabel: 'State / UT',
      name,
      parent: '',
      objectId,
    };
  }

  return null;
}

function clearHighlightFilters(map) {
  for (const id of [
    'lgd-states-highlight',
    'lgd-districts-highlight',
    'lgd-subdistricts-highlight',
  ]) {
    if (map.getLayer(id)) {
      map.setFilter(id, ['==', ['get', 'OBJECTID'], -1]);
    }
  }
}

function applyHighlightFilter(map, area) {
  clearHighlightFilters(map);
  if (!area || area.objectId === null || area.objectId === undefined) return;
  const layerMap = {
    state: 'lgd-states-highlight',
    district: 'lgd-districts-highlight',
    taluka: 'lgd-subdistricts-highlight',
  };
  const targetLayer = layerMap[area.level];
  if (targetLayer && map.getLayer(targetLayer)) {
    map.setFilter(targetLayer, ['==', ['get', 'OBJECTID'], area.objectId]);
  }
}

async function checkFileExists(url) {
  const response = await fetch(url, { method: 'HEAD' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
}

export default function RadarMap({
  activeFrame,
  opacity,
  projection,
  selectedPoint,
  flyToTrigger,
  onMapClick,
  resetTrigger,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const styleReadyRef = useRef(false);
  const talukaLoadedRef = useRef(false);
  const talukaLoadingRef = useRef(false);
  const onMapClickRef = useRef(onMapClick);
  const activeFrameRef = useRef(activeFrame);
  const opacityRef = useRef(opacity);
  const projectionRef = useRef(projection);

  const [mapLoading, setMapLoading] = useState(true);
  const [mapError, setMapError] = useState(null);
  const [boundaryWarning, setBoundaryWarning] = useState(null);
  const [highlightedArea, setHighlightedArea] = useState(null);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  useEffect(() => {
    activeFrameRef.current = activeFrame;
  }, [activeFrame]);

  useEffect(() => {
    opacityRef.current = opacity;
  }, [opacity]);

  useEffect(() => {
    projectionRef.current = projection;
  }, [projection]);

  const applyRadarLayer = (map, frame, currentOpacity) => {
    if (!map || !styleReadyRef.current || !frame?.tileUrl) return;

    if (map.getLayer(RADAR_LAYER_ID)) {
      map.removeLayer(RADAR_LAYER_ID);
    }
    if (map.getSource(RADAR_SOURCE_ID)) {
      map.removeSource(RADAR_SOURCE_ID);
    }

    map.addSource(RADAR_SOURCE_ID, {
      type: 'raster',
      tiles: [frame.tileUrl],
      tileSize: 512,
      maxzoom: RAINVIEWER_MAX_ZOOM,
      attribution: 'Radar © RainViewer',
    });

    // Place radar above area fills/lines and below all symbol labels
    const firstSymbolLayerId = getFirstSymbolLayerId(map);
    map.addLayer(
      {
        id: RADAR_LAYER_ID,
        type: 'raster',
        source: RADAR_SOURCE_ID,
        paint: {
          'raster-opacity': currentOpacity,
          'raster-fade-duration': 0,
        },
      },
      firstSymbolLayerId
    );
  };

  const addStatesAndDistricts = async (map) => {
    const missing = [];

    try {
      await checkFileExists(BOUNDARY_FILES.states.url);
      if (!map.getSource(STATE_SOURCE_ID)) {
        map.addSource(STATE_SOURCE_ID, {
          type: 'vector',
          url: `pmtiles://${BOUNDARY_FILES.states.url}`,
          maxzoom: 10,
        });
      }
      const beforePolygonId = getBoundaryInsertionBeforeId(map);
      if (!map.getLayer('lgd-states-fill')) {
        map.addLayer(
          {
            id: 'lgd-states-fill',
            type: 'fill',
            source: STATE_SOURCE_ID,
            'source-layer': BOUNDARY_FILES.states.sourceLayer,
            minzoom: 0,
            maxzoom: BOUNDARY_ZOOM_LEVELS.STATE_MAX,
            paint: {
              'fill-color': '#2563EB',
              'fill-opacity': 0.03,
            },
          },
          beforePolygonId
        );
        map.addLayer(
          {
            id: 'lgd-states-highlight',
            type: 'fill',
            source: STATE_SOURCE_ID,
            'source-layer': BOUNDARY_FILES.states.sourceLayer,
            minzoom: 0,
            maxzoom: BOUNDARY_ZOOM_LEVELS.STATE_MAX,
            filter: ['==', ['get', 'OBJECTID'], -1],
            paint: {
              'fill-color': '#38BDF8',
              'fill-opacity': 0.22,
            },
          },
          beforePolygonId
        );
        map.addLayer(
          {
            id: 'lgd-states-line',
            type: 'line',
            source: STATE_SOURCE_ID,
            'source-layer': BOUNDARY_FILES.states.sourceLayer,
            minzoom: 0,
            maxzoom: BOUNDARY_ZOOM_LEVELS.STATE_MAX,
            paint: {
              'line-color': '#1E3A8A',
              'line-width': 1.4,
              'line-opacity': 0.8,
            },
          },
          beforePolygonId
        );
        map.addLayer({
          id: 'lgd-states-label',
          type: 'symbol',
          source: STATE_SOURCE_ID,
          'source-layer': BOUNDARY_FILES.states.sourceLayer,
          minzoom: 3.5,
          maxzoom: BOUNDARY_ZOOM_LEVELS.STATE_MAX,
          layout: {
            'text-field': ['coalesce', ['get', 'Remarks'], ['get', 'STNAME']],
            'text-size': 11,
            'text-allow-overlap': false,
            'text-padding': 6,
            'text-optional': true,
          },
          paint: {
            'text-color': '#0B1F33',
            'text-halo-color': '#FFFFFF',
            'text-halo-width': 1.5,
          },
        });
      }
    } catch {
      missing.push(BOUNDARY_FILES.states.label);
    }

    try {
      await checkFileExists(BOUNDARY_FILES.districts.url);
      if (!map.getSource(DISTRICT_SOURCE_ID)) {
        map.addSource(DISTRICT_SOURCE_ID, {
          type: 'vector',
          url: `pmtiles://${BOUNDARY_FILES.districts.url}`,
          maxzoom: 10,
        });
      }
      const beforePolygonId = getBoundaryInsertionBeforeId(map);
      if (!map.getLayer('lgd-districts-fill')) {
        map.addLayer(
          {
            id: 'lgd-districts-fill',
            type: 'fill',
            source: DISTRICT_SOURCE_ID,
            'source-layer': BOUNDARY_FILES.districts.sourceLayer,
            minzoom: BOUNDARY_ZOOM_LEVELS.DISTRICT_MIN,
            maxzoom: BOUNDARY_ZOOM_LEVELS.DISTRICT_MAX,
            paint: {
              'fill-color': '#2563EB',
              'fill-opacity': 0.03,
            },
          },
          beforePolygonId
        );
        map.addLayer(
          {
            id: 'lgd-districts-highlight',
            type: 'fill',
            source: DISTRICT_SOURCE_ID,
            'source-layer': BOUNDARY_FILES.districts.sourceLayer,
            minzoom: BOUNDARY_ZOOM_LEVELS.DISTRICT_MIN,
            maxzoom: BOUNDARY_ZOOM_LEVELS.DISTRICT_MAX,
            filter: ['==', ['get', 'OBJECTID'], -1],
            paint: {
              'fill-color': '#38BDF8',
              'fill-opacity': 0.24,
            },
          },
          beforePolygonId
        );
        map.addLayer(
          {
            id: 'lgd-districts-line',
            type: 'line',
            source: DISTRICT_SOURCE_ID,
            'source-layer': BOUNDARY_FILES.districts.sourceLayer,
            minzoom: BOUNDARY_ZOOM_LEVELS.DISTRICT_MIN,
            maxzoom: BOUNDARY_ZOOM_LEVELS.DISTRICT_MAX,
            paint: {
              'line-color': '#1D4ED8',
              'line-width': 1.1,
              'line-opacity': 0.75,
            },
          },
          beforePolygonId
        );
        map.addLayer({
          id: 'lgd-districts-label',
          type: 'symbol',
          source: DISTRICT_SOURCE_ID,
          'source-layer': BOUNDARY_FILES.districts.sourceLayer,
          minzoom: BOUNDARY_ZOOM_LEVELS.DISTRICT_MIN,
          maxzoom: BOUNDARY_ZOOM_LEVELS.DISTRICT_MAX,
          layout: {
            'text-field': ['coalesce', ['get', 'dtname'], ['get', 'Dist']],
            'text-size': 11,
            'text-allow-overlap': false,
            'text-padding': 6,
            'text-optional': true,
          },
          paint: {
            'text-color': '#0F172A',
            'text-halo-color': '#FFFFFF',
            'text-halo-width': 1.5,
          },
        });
      }
    } catch {
      missing.push(BOUNDARY_FILES.districts.label);
    }

    if (missing.length > 0) {
      setBoundaryWarning(
        `Boundary file missing or unreadable: ${missing.join(', ')}.`
      );
    }
  };

  const ensureTalukaLayerLoaded = async (map) => {
    if (talukaLoadedRef.current || talukaLoadingRef.current || !styleReadyRef.current) {
      return;
    }
    if (map.getZoom() < BOUNDARY_ZOOM_LEVELS.TALUKA_LOAD_MIN) return;

    talukaLoadingRef.current = true;
    try {
      await checkFileExists(BOUNDARY_FILES.subdistricts.url);
      if (!mapRef.current || map.getSource(TALUKA_SOURCE_ID)) {
        talukaLoadedRef.current = true;
        return;
      }

      map.addSource(TALUKA_SOURCE_ID, {
        type: 'vector',
        url: `pmtiles://${BOUNDARY_FILES.subdistricts.url}`,
        maxzoom: 10,
      });

      const beforePolygonId = getBoundaryInsertionBeforeId(map);
      map.addLayer(
        {
          id: 'lgd-subdistricts-fill',
          type: 'fill',
          source: TALUKA_SOURCE_ID,
          'source-layer': BOUNDARY_FILES.subdistricts.sourceLayer,
          minzoom: BOUNDARY_ZOOM_LEVELS.TALUKA_MIN,
          maxzoom: BOUNDARY_ZOOM_LEVELS.TALUKA_MAX,
          paint: {
            'fill-color': '#2563EB',
            'fill-opacity': 0.03,
          },
        },
        beforePolygonId
      );
      map.addLayer(
        {
          id: 'lgd-subdistricts-highlight',
          type: 'fill',
          source: TALUKA_SOURCE_ID,
          'source-layer': BOUNDARY_FILES.subdistricts.sourceLayer,
          minzoom: BOUNDARY_ZOOM_LEVELS.TALUKA_MIN,
          maxzoom: BOUNDARY_ZOOM_LEVELS.TALUKA_MAX,
          filter: ['==', ['get', 'OBJECTID'], -1],
          paint: {
            'fill-color': '#38BDF8',
            'fill-opacity': 0.25,
          },
        },
        beforePolygonId
      );
      map.addLayer(
        {
          id: 'lgd-subdistricts-line',
          type: 'line',
          source: TALUKA_SOURCE_ID,
          'source-layer': BOUNDARY_FILES.subdistricts.sourceLayer,
          minzoom: BOUNDARY_ZOOM_LEVELS.TALUKA_MIN,
          maxzoom: BOUNDARY_ZOOM_LEVELS.TALUKA_MAX,
          paint: {
            'line-color': '#0369A1',
            'line-width': 1,
            'line-opacity': 0.75,
          },
        },
        beforePolygonId
      );
      map.addLayer({
        id: 'lgd-subdistricts-label',
        type: 'symbol',
        source: TALUKA_SOURCE_ID,
        'source-layer': BOUNDARY_FILES.subdistricts.sourceLayer,
        minzoom: BOUNDARY_ZOOM_LEVELS.TALUKA_MIN,
        maxzoom: BOUNDARY_ZOOM_LEVELS.TALUKA_MAX,
        layout: {
          'text-field': ['get', 'sdtname'],
          'text-size': 11,
          'text-allow-overlap': false,
          'text-padding': 6,
          'text-optional': true,
        },
        paint: {
          'text-color': '#0F172A',
          'text-halo-color': '#FFFFFF',
          'text-halo-width': 1.5,
        },
      });
      talukaLoadedRef.current = true;
    } catch {
      setBoundaryWarning(
        `Boundary file missing or unreadable: ${BOUNDARY_FILES.subdistricts.label}.`
      );
    } finally {
      talukaLoadingRef.current = false;
    }
  };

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

    map.addControl(
      new NavigationControl({ visualizePitch: true }),
      'top-right'
    );

    const queryActiveAreaAtPoint = (point) => {
      const existingLayers = INTERACTIVE_FILL_LAYERS.filter((id) =>
        Boolean(map.getLayer(id))
      );
      if (existingLayers.length === 0) return null;
      const features = map.queryRenderedFeatures(point, {
        layers: existingLayers,
      });
      return formatAreaFromFeature(features?.[0]);
    };

    map.on('style.load', async () => {
      styleReadyRef.current = true;
      setMapLoading(false);
      hideAdministrativeBoundaries(map);
      map.getCanvas().style.cursor = 'crosshair';

      try {
        map.setProjection({ type: projectionRef.current });
      } catch {
        // Fallback if projection is not supported in older WebGL contexts
      }

      if (activeFrameRef.current) {
        applyRadarLayer(map, activeFrameRef.current, opacityRef.current);
      }

      await addStatesAndDistricts(map);
      await ensureTalukaLayerLoaded(map);
    });

    map.on('zoomend', () => {
      ensureTalukaLayerLoaded(map);
      const zoom = map.getZoom();
      if (zoom >= BOUNDARY_ZOOM_LEVELS.TALUKA_MAX) {
        clearHighlightFilters(map);
        setHighlightedArea(null);
      }
    });

    map.on('mousemove', (event) => {
      if (!styleReadyRef.current) return;
      const area = queryActiveAreaAtPoint(event.point);
      if (area) {
        applyHighlightFilter(map, area);
        setHighlightedArea(area);
      } else {
        clearHighlightFilters(map);
        setHighlightedArea(null);
      }
    });

    map.getCanvas().addEventListener('mouseleave', () => {
      if (!styleReadyRef.current) return;
      clearHighlightFilters(map);
      setHighlightedArea(null);
    });

    map.on('click', (event) => {
      if (styleReadyRef.current) {
        const area = queryActiveAreaAtPoint(event.point);
        if (area) {
          applyHighlightFilter(map, area);
          setHighlightedArea(area);
        }
      }
      onMapClickRef.current?.({
        latitude: event.lngLat.lat,
        longitude: event.lngLat.lng,
      });
    });

    map.on('error', (event) => {
      if (event?.error?.message && !styleReadyRef.current) {
        setMapLoading(false);
        setMapError('Unable to load the basemap. Please check your connection.');
      }
    });

    mapRef.current = map;

    return () => {
      styleReadyRef.current = false;
      talukaLoadedRef.current = false;
      talukaLoadingRef.current = false;
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current || !activeFrame?.tileUrl) return;
    applyRadarLayer(map, activeFrame, opacityRef.current);
  }, [activeFrame]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;
    if (map.getLayer(RADAR_LAYER_ID)) {
      map.setPaintProperty(RADAR_LAYER_ID, 'raster-opacity', opacity);
    }
  }, [opacity]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleReadyRef.current) return;
    try {
      map.setProjection({ type: projection });
    } catch {
      // Ignore unsupported projection error
    }
  }, [projection]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPoint) return;

    if (!markerRef.current) {
      markerRef.current = new Marker({ color: '#2563EB' })
        .setLngLat([selectedPoint.longitude, selectedPoint.latitude])
        .addTo(map);
    } else {
      markerRef.current.setLngLat([
        selectedPoint.longitude,
        selectedPoint.latitude,
      ]);
    }
  }, [selectedPoint]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPoint || flyToTrigger === 0) return;
    map.flyTo({
      center: [selectedPoint.longitude, selectedPoint.latitude],
      zoom: Math.max(map.getZoom(), 10),
      duration: 900,
    });
  }, [flyToTrigger, selectedPoint]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || resetTrigger === 0) return;
    map.flyTo({
      center: INDIA_MAP_CENTER,
      zoom: INDIA_MAP_ZOOM,
      bearing: 0,
      pitch: 0,
      duration: 800,
    });
  }, [resetTrigger]);

  return (
    <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[520px] rounded-2xl overflow-hidden border border-frost-gray bg-ice-blue/50 shadow-sm">
      <div
        ref={containerRef}
        className="w-full h-full"
        aria-label="Interactive weather radar map of India"
      />

      {mapLoading && !mapError && (
        <div
          role="status"
          className="absolute inset-0 flex items-center justify-center bg-snow/90 text-ink-muted"
        >
          <div className="flex items-center gap-2.5 rounded-xl border border-frost-gray bg-white px-4 py-3 shadow-sm">
            <RefreshCw
              className="h-4 w-4 animate-spin text-winter-blue"
              aria-hidden="true"
            />
            <span className="text-sm font-medium text-ink">
              Loading map &amp; radar...
            </span>
          </div>
        </div>
      )}

      {highlightedArea && (
        <div className="pointer-events-none absolute left-3 top-3 max-w-[calc(100%-4rem)] rounded-xl border border-frost-gray bg-white/95 px-3 py-2 shadow-sm backdrop-blur">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-winter-blue">
            {highlightedArea.levelLabel}
          </div>
          <div className="text-sm font-bold text-ink truncate">
            {highlightedArea.name}
          </div>
          {highlightedArea.parent && (
            <div className="text-xs text-ink-muted truncate">
              {highlightedArea.parent}
            </div>
          )}
        </div>
      )}

      {boundaryWarning && (
        <div
          role="alert"
          className="absolute left-3 bottom-3 max-w-md rounded-xl border border-amber/60 bg-amber px-3 py-2 text-xs font-medium text-ink shadow-sm"
        >
          {boundaryWarning}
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
