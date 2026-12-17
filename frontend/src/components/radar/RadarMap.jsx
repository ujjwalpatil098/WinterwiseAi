import { useEffect, useRef, useState } from 'react';
import { Map as MapLibreMap, Marker, NavigationControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  INDIA_MAP_CENTER,
  INDIA_MAP_ZOOM,
  OPENFREEMAP_DARK_STYLE,
  RAINVIEWER_MAX_ZOOM,
} from '../../config/radarConfig';

const RADAR_SOURCE_ID = 'rainviewer-radar-source';
const RADAR_LAYER_ID = 'rainviewer-radar-layer';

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
  const onMapClickRef = useRef(onMapClick);
  const activeFrameRef = useRef(activeFrame);
  const opacityRef = useRef(opacity);
  const projectionRef = useRef(projection);
  const [mapError, setMapError] = useState(null);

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
    if (!map || !map.isStyleLoaded() || !frame?.tileUrl) return;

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

    map.addLayer({
      id: RADAR_LAYER_ID,
      type: 'raster',
      source: RADAR_SOURCE_ID,
      paint: {
        'raster-opacity': currentOpacity,
        'raster-fade-duration': 0,
      },
    });
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = new MapLibreMap({
      container: containerRef.current,
      style: OPENFREEMAP_DARK_STYLE,
      center: INDIA_MAP_CENTER,
      zoom: INDIA_MAP_ZOOM,
      attributionControl: true,
    });

    map.addControl(
      new NavigationControl({ visualizePitch: true }),
      'top-right'
    );

    map.on('style.load', () => {
      try {
        map.setProjection({ type: projectionRef.current });
      } catch {
        // Fallback if projection is not supported in older WebGL contexts
      }
      if (activeFrameRef.current) {
        applyRadarLayer(map, activeFrameRef.current, opacityRef.current);
      }
    });

    map.on('click', (event) => {
      onMapClickRef.current?.({
        latitude: event.lngLat.lat,
        longitude: event.lngLat.lng,
      });
    });

    map.on('error', (event) => {
      if (event?.error?.message && !map.isStyleLoaded()) {
        setMapError('Unable to load the basemap. Please check your connection.');
      }
    });

    mapRef.current = map;

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded() || !activeFrame?.tileUrl) return;
    applyRadarLayer(map, activeFrame, opacityRef.current);
  }, [activeFrame]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    if (map.getLayer(RADAR_LAYER_ID)) {
      map.setPaintProperty(RADAR_LAYER_ID, 'raster-opacity', opacity);
    }
  }, [opacity]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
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
      markerRef.current = new Marker({ color: '#38BDF8' })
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
      zoom: Math.max(map.getZoom(), 6),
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
    <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[520px] rounded-2xl overflow-hidden border border-frost-gray bg-navy shadow-sm">
      <div
        ref={containerRef}
        className="w-full h-full"
        aria-label="Interactive weather radar map of India"
      />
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
