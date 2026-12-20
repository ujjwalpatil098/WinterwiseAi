export const TEAM_MEMBERS = [
  {
    id: 'ujjwal-patil',
    name: 'Ujjwal Jagdish Patil',
    role: 'Cloud and backend engineer',
    summary: 'Set up and deployed the AWS services behind WinterWise AI.',
  },
  {
    id: 'vijaya-patil',
    name: 'Vijaya Kishor Patil',
    role: 'Project lead, frontend and UI/UX',
    summary: 'Planned the product and built the WinterWise AI frontend',
  },
];

export const AWS_ARCHITECTURE = [
  {
    service: 'AWS Amplify',
    role: 'Hosting',
  },
  {
    service: 'Amazon Cognito',
    role: 'Login',
  },
  {
    service: 'Amazon API Gateway',
    role: 'Two HTTP APIs',
  },
  {
    service: 'AWS Lambda',
    role: 'Account and assistant',
  },
  {
    service: 'Amazon DynamoDB',
    role: 'Saved user data',
  },
];

export const DATA_SOURCES = [
  {
    name: 'Open-Meteo',
    purpose: 'Live weather, hourly outlook, and 10-day forecasts',
    url: 'https://open-meteo.com/',
  },
  {
    name: 'OpenStreetMap Nominatim',
    purpose: 'Indian village, taluka, town, and city search & reverse geocoding',
    url: 'https://www.openstreetmap.org/copyright',
  },
  {
    name: 'RainViewer',
    purpose: 'Past precipitation radar tiles',
    url: 'https://www.rainviewer.com/api.html',
  },
  {
    name: 'OpenFreeMap',
    purpose: 'Vector basemaps for Live Radar and Travel maps',
    url: 'https://openfreemap.org/',
  },
  {
    name: 'Groq',
    purpose: 'Hosted open-weight language model inference for the AI Assistant',
    url: 'https://groq.com/',
  },
  {
    name: 'LGD via India Geodata',
    purpose: 'State, district, and taluka boundary overlays (not an official map)',
    url: null,
  },
  {
    name: 'NHS Public Health Guidance',
    purpose: 'Winter hydration, skin care, warmth, and carbon monoxide safety references',
    url: 'https://www.nhs.uk/live-well/seasonal-health/keep-warm-keep-well/',
  },
];
