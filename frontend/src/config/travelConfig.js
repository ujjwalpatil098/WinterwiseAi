import { isValidNumber } from '../utils/weatherHelpers';

export const TRAVEL_INTERESTS = [
  { id: 'all', label: 'All Interests' },
  { id: 'snow', label: 'Snow' },
  { id: 'hills', label: 'Hills' },
  { id: 'desert', label: 'Desert' },
  { id: 'beach', label: 'Beach' },
];

export const TRIP_DAY_OPTIONS = [
  { id: 'short', label: '2–3 Days', min: 1, max: 3 },
  { id: 'medium', label: '4–6 Days', min: 4, max: 6 },
  { id: 'long', label: '7+ Days', min: 7, max: 14 },
];

export const TEMP_PREFERENCES = [
  { id: 'any', label: 'Any Weather' },
  { id: 'cool', label: 'Cool / Cold' },
  { id: 'warm', label: 'Mild / Warm' },
];

export const TRAVEL_DESTINATIONS = [
  {
    id: 'manali',
    name: 'Manali',
    state: 'Himachal Pradesh',
    admin1: 'Himachal Pradesh',
    country: 'India',
    latitude: 32.2432,
    longitude: 77.1892,
    interest: 'snow',
    recommendedDays: 5,
    bestMonths: 'December – February',
    description:
      'High-altitude Himalayan valley known for snow-covered slopes, pine forests, and winter adventure.',
    attractions: ['Solang Valley', 'Hadimba Devi Temple', 'Atal Tunnel'],
    activities: ['Snow play & skiing', 'Valley walks', 'Cafe hopping'],
    officialTourism: {
      name: 'Himachal Tourism',
      url: 'https://himachaltourism.gov.in/',
    },
    photo: {
      src: '/travel/manali.jpg',
      author: 'Shubhanshu at English Wikipedia',
      license: 'Public domain',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:A_view_of_solang_valley_on_the_way_to_rohtang_pass.jpg',
    },
  },
  {
    id: 'shimla',
    name: 'Shimla',
    state: 'Himachal Pradesh',
    admin1: 'Himachal Pradesh',
    country: 'India',
    latitude: 31.1048,
    longitude: 77.1734,
    interest: 'snow',
    recommendedDays: 4,
    bestMonths: 'December – February',
    description:
      'Historic hill station on seven ridges with crisp mountain air, heritage architecture, and winter snowfall.',
    attractions: ['The Ridge', 'Christ Church', 'Jakhoo Hill'],
    activities: ['Heritage ridge walks', 'Toy train ride', 'Mountain viewpoints'],
    officialTourism: {
      name: 'Himachal Tourism',
      url: 'https://himachaltourism.gov.in/',
    },
    photo: {
      src: '/travel/shimla.jpg',
      author: 'Virusism',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Christ_Church_-_The_Ridge_Shimla.jpg',
    },
  },
  {
    id: 'gulmarg',
    name: 'Gulmarg',
    state: 'Jammu & Kashmir',
    admin1: 'Jammu & Kashmir',
    country: 'India',
    latitude: 34.0484,
    longitude: 74.3805,
    interest: 'snow',
    recommendedDays: 4,
    bestMonths: 'December – March',
    description:
      'Premier snow destination in the Pir Panjal range featuring powder slopes and high-altitude gondola rides.',
    attractions: ['Gulmarg Gondola', 'Apharwat Peak', 'Kongdoori Bowl'],
    activities: ['Skiing & snowboarding', 'Gondola cable car', 'Snow trekking'],
    officialTourism: {
      name: 'J&K Tourism',
      url: 'https://tourism.jk.gov.in/',
    },
    photo: {
      src: '/travel/gulmarg.jpg',
      author: 'Slyronit',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Gondola_down_to_Gulmarg.jpg',
    },
  },
  {
    id: 'auli',
    name: 'Auli',
    state: 'Uttarakhand',
    admin1: 'Uttarakhand',
    country: 'India',
    latitude: 30.528,
    longitude: 79.566,
    interest: 'snow',
    recommendedDays: 4,
    bestMonths: 'December – March',
    description:
      'Alpine meadow and ski destination in Garhwal offering panoramic views of Nanda Devi and snow trails.',
    attractions: ['Auli Ropeway', 'Auli Artificial Lake', 'Gorson Bugyal'],
    activities: ['Skiing', 'Ropeway ride', 'Snow ridge hikes'],
    officialTourism: {
      name: 'Uttarakhand Tourism',
      url: 'https://uttarakhandtourism.gov.in/',
    },
    photo: {
      src: '/travel/auli.jpg',
      author: 'Siddhant Garg',
      license: 'CC0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Auli_Temple_From_Ropeway_(196432903).jpeg',
    },
  },
  {
    id: 'srinagar',
    name: 'Srinagar',
    state: 'Jammu & Kashmir',
    admin1: 'Jammu & Kashmir',
    country: 'India',
    latitude: 34.0837,
    longitude: 74.7973,
    interest: 'hills',
    recommendedDays: 5,
    bestMonths: 'November – February',
    description:
      'Kashmir valley capital famous for misty winter mornings on Dal Lake, houseboats, and Mughal gardens.',
    attractions: ['Dal Lake', 'Shalimar Bagh', 'Shankaracharya Hill'],
    activities: ['Shikara ride', 'Houseboat stay', 'Old city bazaar walk'],
    officialTourism: {
      name: 'J&K Tourism',
      url: 'https://tourism.jk.gov.in/',
    },
    photo: {
      src: '/travel/srinagar.jpg',
      author: 'Slyronit',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Boat_on_Dal_Lake,_Srinagar.jpg',
    },
  },
  {
    id: 'mahabaleshwar',
    name: 'Mahabaleshwar',
    state: 'Maharashtra',
    admin1: 'Maharashtra',
    country: 'India',
    latitude: 17.9237,
    longitude: 73.6586,
    interest: 'hills',
    recommendedDays: 3,
    bestMonths: 'November – February',
    description:
      'Western Ghats plateau offering cool winter mornings, misty valley viewpoints, and strawberry farms.',
    attractions: ['Arthur’s Seat', 'Venna Lake', 'Pratapgad Fort'],
    activities: ['Valley viewpoints', 'Boating', 'Strawberry farm visit'],
    officialTourism: null,
    photo: {
      src: '/travel/mahabaleshwar.jpg',
      author: 'Capt. Anupam Prabhakara',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Mahabaleshwar_hill.jpg',
    },
  },
  {
    id: 'jaisalmer',
    name: 'Jaisalmer',
    state: 'Rajasthan',
    admin1: 'Rajasthan',
    country: 'India',
    latitude: 26.9157,
    longitude: 70.9083,
    interest: 'desert',
    recommendedDays: 3,
    bestMonths: 'November – February',
    description:
      'Golden Thar Desert city with pleasant winter sunshine, sandstone fortresses, and cool desert nights.',
    attractions: ['Jaisalmer Fort', 'Patwon Ki Haveli', 'Sam Sand Dunes'],
    activities: ['Fort heritage walk', 'Desert sunset', 'Stargazing'],
    officialTourism: {
      name: 'Rajasthan Tourism',
      url: 'https://www.tourism.rajasthan.gov.in/',
    },
    photo: {
      src: '/travel/jaisalmer.jpg',
      author: 'Timothy A. Gonsalves',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Corner_Battlements_Jaisalmer_Fort_Dec14_DSC_6282.jpg',
    },
  },
  {
    id: 'goa',
    name: 'Goa',
    state: 'Goa',
    admin1: 'Goa',
    country: 'India',
    latitude: 15.2993,
    longitude: 74.124,
    interest: 'beach',
    recommendedDays: 5,
    bestMonths: 'November – February',
    description:
      'Warm coastal winter escape with clear skies, breezy beaches, and historic forts.',
    attractions: ['Palolem Beach', 'Fort Aguada', 'Fontainhas'],
    activities: ['Coastal walks', 'Heritage quarter tour', 'Sunset beaches'],
    officialTourism: {
      name: 'Goa Tourism',
      url: 'https://goatourism.gov.in/',
    },
    photo: {
      src: '/travel/goa.jpg',
      author: 'Niranjan Ramamurthy',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Beach_shack_at_sunset,_Palolem,_Goa.jpg',
    },
  },
  {
    id: 'munnar',
    name: 'Munnar',
    state: 'Kerala',
    admin1: 'Kerala',
    country: 'India',
    latitude: 10.0889,
    longitude: 77.0595,
    interest: 'hills',
    recommendedDays: 4,
    bestMonths: 'November – February',
    description:
      'Lush Western Ghats hill station carpeted with tea estates, cool mist, and wildlife sanctuaries.',
    attractions: ['Eravikulam National Park', 'Tea Museum', 'Top Station'],
    activities: ['Tea estate walks', 'Ridge viewpoints', 'Nature trails'],
    officialTourism: {
      name: 'Kerala Tourism',
      url: 'https://www.keralatourism.org/',
    },
    photo: {
      src: '/travel/munnar.jpg',
      author: 'Rajeev Rajagopalan from Bangalore, India',
      license: 'CC BY 2.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:1_aerial_view_of_Munnar_Tea_Gardens_Kerala_India_2016.jpg',
    },
  },
  {
    id: 'darjeeling',
    name: 'Darjeeling',
    state: 'West Bengal',
    admin1: 'West Bengal',
    country: 'India',
    latitude: 27.041,
    longitude: 88.2663,
    interest: 'hills',
    recommendedDays: 4,
    bestMonths: 'November – February',
    description:
      'Eastern Himalayan ridge town known for crisp winter sunrises over Kanchenjunga and tea gardens.',
    attractions: ['Tiger Hill', 'Darjeeling Himalayan Railway', 'Batasia Loop'],
    activities: ['Sunrise viewpoint', 'Heritage toy train', 'Tea garden visit'],
    officialTourism: {
      name: 'West Bengal Tourism',
      url: 'https://wbtourism.gov.in/',
    },
    photo: {
      src: '/travel/darjeeling.jpg',
      author: 'Vyacheslav Argenberg',
      license: 'CC BY 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Darjeeling,_India,_Darjeeling_Himalayan_Railway,_Mountain_railways_of_India.jpg',
    },
  },
];

/**
 * Rule-based destination suggestions from user chips + live Open-Meteo temperatures.
 * Never labelled as AI.
 */
export function recommendDestinations({
  destinations,
  weatherById,
  interest,
  dayBucket,
  tempPref,
}) {
  const dayOption = TRIP_DAY_OPTIONS.find((d) => d.id === dayBucket) ?? null;
  const pool =
    interest === 'all'
      ? destinations
      : destinations.filter((d) => d.interest === interest);

  const scored = pool.map((dest) => {
    const live = weatherById[dest.id];
    const temp = live?.temperature;
    let score = 0;
    const reasons = [];

    if (interest !== 'all') {
      if (dest.interest === interest) {
        score += 4;
        reasons.push(`Matches your ${interest} interest`);
      } else {
        score -= 1;
      }
    } else {
      score += 1;
    }

    if (dayOption) {
      if (
        dest.recommendedDays >= dayOption.min &&
        dest.recommendedDays <= dayOption.max
      ) {
        score += 3;
        reasons.push(`Fits a ${dayOption.label.toLowerCase()} trip`);
      } else if (Math.abs(dest.recommendedDays - dayOption.min) <= 1) {
        score += 1;
      }
    }

    if (tempPref !== 'any' && isValidNumber(temp)) {
      if (tempPref === 'cool' && temp <= 16) {
        score += 3;
        reasons.push(`Cool live weather (${Math.round(temp)}°C)`);
      } else if (tempPref === 'warm' && temp > 16) {
        score += 3;
        reasons.push(`Mild/warm live weather (${Math.round(temp)}°C)`);
      }
    } else if (isValidNumber(temp)) {
      reasons.push(`Currently ${Math.round(temp)}°C`);
    }

    if (reasons.length === 0) {
      reasons.push(`Peak winter season (${dest.bestMonths})`);
    }

    return {
      destination: dest,
      score,
      reason: reasons.join(' · '),
    };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, 3);
}

/**
 * Straight-line (Haversine) distance in kilometres between two coordinates.
 */
export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const TRAVEL_TEMP_LEGEND = [
  { label: '≤ 5°C', bg: '#0B1F33', text: '#F8FAFC' },
  { label: '6–15°C', bg: '#2563EB', text: '#F8FAFC' },
  { label: '16–24°C', bg: '#38BDF8', text: '#0F172A' },
  { label: '> 24°C', bg: '#F59E0B', text: '#0F172A' },
];

export function getTemperaturePinStyle(temp) {
  if (!isValidNumber(temp)) {
    return { bg: '#E2E8F0', text: '#0F172A', border: '#94A3B8' };
  }
  if (temp <= 5) {
    return { bg: '#0B1F33', text: '#F8FAFC', border: '#38BDF8' };
  }
  if (temp <= 15) {
    return { bg: '#2563EB', text: '#F8FAFC', border: '#DBEAFE' };
  }
  if (temp <= 24) {
    return { bg: '#38BDF8', text: '#0F172A', border: '#0B1F33' };
  }
  return { bg: '#F59E0B', text: '#0F172A', border: '#0B1F33' };
}
