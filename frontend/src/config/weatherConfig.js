export const DEFAULT_LOCATION = {
  id: 'default-nashik',
  name: 'Nashik',
  admin1: 'Maharashtra',
  country: 'India',
  latitude: 19.9975,
  longitude: 73.7898,
};

export const INDIA_WINTER_CITIES = [
  {
    id: 'in-srinagar',
    name: 'Srinagar',
    admin1: 'Jammu & Kashmir',
    country: 'India',
    latitude: 34.0837,
    longitude: 74.7973,
  },
  {
    id: 'in-leh',
    name: 'Leh',
    admin1: 'Ladakh',
    country: 'India',
    latitude: 34.1526,
    longitude: 77.5771,
  },
  {
    id: 'in-shimla',
    name: 'Shimla',
    admin1: 'Himachal Pradesh',
    country: 'India',
    latitude: 31.1048,
    longitude: 77.1734,
  },
  {
    id: 'in-delhi',
    name: 'Delhi',
    admin1: 'Delhi',
    country: 'India',
    latitude: 28.6139,
    longitude: 77.209,
  },
  {
    id: 'in-jaipur',
    name: 'Jaipur',
    admin1: 'Rajasthan',
    country: 'India',
    latitude: 26.9124,
    longitude: 75.7873,
  },
  {
    id: 'in-lucknow',
    name: 'Lucknow',
    admin1: 'Uttar Pradesh',
    country: 'India',
    latitude: 26.8467,
    longitude: 80.9462,
  },
  {
    id: 'in-guwahati',
    name: 'Guwahati',
    admin1: 'Assam',
    country: 'India',
    latitude: 26.1445,
    longitude: 91.7362,
  },
  {
    id: 'in-kolkata',
    name: 'Kolkata',
    admin1: 'West Bengal',
    country: 'India',
    latitude: 22.5726,
    longitude: 88.3639,
  },
  {
    id: 'in-bhopal',
    name: 'Bhopal',
    admin1: 'Madhya Pradesh',
    country: 'India',
    latitude: 23.2599,
    longitude: 77.4126,
  },
  {
    id: 'in-mumbai',
    name: 'Mumbai',
    admin1: 'Maharashtra',
    country: 'India',
    latitude: 19.076,
    longitude: 72.8777,
  },
  {
    id: 'in-hyderabad',
    name: 'Hyderabad',
    admin1: 'Telangana',
    country: 'India',
    latitude: 17.385,
    longitude: 78.4867,
  },
  {
    id: 'in-bengaluru',
    name: 'Bengaluru',
    admin1: 'Karnataka',
    country: 'India',
    latitude: 12.9716,
    longitude: 77.5946,
  },
  {
    id: 'in-chennai',
    name: 'Chennai',
    admin1: 'Tamil Nadu',
    country: 'India',
    latitude: 13.0827,
    longitude: 80.2707,
  },
];

export const IMD_ADVISORY_URL = 'https://mausam.imd.gov.in/';
export const OPEN_METEO_URL = 'https://open-meteo.com/';

/**
 * Cold advisory thresholds based on feels-like (apparent) temperature in °C.
 * Ordered from coldest to warmest. "Severe" is reserved for <= 0°C.
 */
export const COLD_ADVISORY_THRESHOLDS = [
  {
    id: 'severe-cold',
    maxFeelsLikeC: 0,
    level: 'Severe Cold & Frost Risk',
    badgeClass: 'bg-navy text-ink-light',
    guidance:
      'Freezing or sub-zero feels-like temperatures. Wear insulated thermal layers, cover head and hands, and avoid prolonged outdoor exposure.',
  },
  {
    id: 'very-cold',
    maxFeelsLikeC: 5,
    level: 'Very Cold Conditions',
    badgeClass: 'bg-navy/90 text-ink-light',
    guidance:
      'Very cold conditions. Wear multiple warm layers, protect against wind chill, and limit early-morning or late-night exposure.',
  },
  {
    id: 'cold-wave',
    maxFeelsLikeC: 10,
    level: 'Cold Wave Advisory',
    badgeClass: 'bg-winter-blue text-ink-light',
    guidance:
      'Chilly conditions expected. Use warm outer layers, a scarf or cap, and keep indoor spaces draft-free.',
  },
  {
    id: 'cool-crisp',
    maxFeelsLikeC: 15,
    level: 'Cool & Crisp',
    badgeClass: 'bg-cyan text-ink',
    guidance:
      'Noticeably cool air, especially in the morning and evening. A medium jacket or sweater is recommended.',
  },
  {
    id: 'mild-winter',
    maxFeelsLikeC: 22,
    level: 'Mild Winter Comfort',
    badgeClass: 'bg-ice-blue text-navy',
    guidance:
      'Comfortable winter weather. Light layering is helpful for shaded areas or evening breezes.',
  },
  {
    id: 'warm-day',
    maxFeelsLikeC: Infinity,
    level: 'Warm Daytime',
    badgeClass: 'bg-amber text-ink',
    guidance:
      'Warm conditions for winter. Breathable clothing is suitable during the day, with a light layer after sunset if needed.',
  },
];
