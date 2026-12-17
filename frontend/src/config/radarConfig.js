export const OPENFREEMAP_LIBERTY_STYLE =
  'https://tiles.openfreemap.org/styles/liberty';
export const OPENFREEMAP_POSITRON_STYLE =
  'https://tiles.openfreemap.org/styles/positron';
export const OPENFREEMAP_URL = 'https://openfreemap.org/';

export const RAINVIEWER_MAPS_URL =
  'https://api.rainviewer.com/public/weather-maps.json';
export const RAINVIEWER_URL = 'https://www.rainviewer.com/api.html';

// RainViewer public API caps tile zoom at 7.
export const RAINVIEWER_MAX_ZOOM = 7;

export const INDIA_MAP_CENTER = [78.9629, 22.5937];
export const INDIA_MAP_ZOOM = 4.2;

export const BOUNDARY_ZOOM_LEVELS = {
  STATE_MAX: 6,
  DISTRICT_MIN: 6,
  DISTRICT_MAX: 8.5,
  TALUKA_LOAD_MIN: 8,
  TALUKA_MIN: 8.5,
  TALUKA_MAX: 11.5,
};

export const BOUNDARY_FILES = {
  states: {
    url: '/boundaries/LGD_States.pmtiles',
    sourceLayer: 'LGD_States',
    label: 'LGD_States.pmtiles',
  },
  districts: {
    url: '/boundaries/LGD_Districts.pmtiles',
    sourceLayer: 'LGD_Districts',
    label: 'LGD_Districts.pmtiles',
  },
  subdistricts: {
    url: '/boundaries/LGD_Subdistricts.pmtiles',
    sourceLayer: 'LGD_Subdistricts',
    label: 'LGD_Subdistricts.pmtiles',
  },
};

export const RADAR_LEGEND_ITEMS = [
  { label: 'Light rain', color: '#88D4F7' },
  { label: 'Moderate', color: '#38BDF8' },
  { label: 'Heavy', color: '#2563EB' },
  { label: 'Intense', color: '#1E3A8A' },
];
