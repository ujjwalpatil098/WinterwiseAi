const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

/**
 * Search cities by name using the Open-Meteo Geocoding API.
 */
export async function searchCities(query, { signal } = {}) {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    name: trimmed,
    count: '6',
    language: 'en',
    countryCode: 'IN',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_ENDPOINT}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`City search failed (HTTP ${response.status}).`);
  }

  const data = await response.json();
  if (!Array.isArray(data.results)) {
    return [];
  }

  return data.results.map((item) => ({
    id: `${item.id ?? `${item.latitude}-${item.longitude}`}`,
    name: item.name ?? 'Unknown',
    admin1: item.admin1 ?? '',
    country: item.country ?? '',
    latitude: item.latitude,
    longitude: item.longitude,
  }));
}

/**
 * Fetch current conditions, 24-hour hourly forecast, and 10-day daily forecast
 * from the Open-Meteo Forecast API with timezone=auto.
 */
export async function fetchWeatherForecast(latitude, longitude, { signal } = {}) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    timezone: 'auto',
    forecast_days: '10',
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'wind_speed_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'apparent_temperature',
      'precipitation_probability',
      'weather_code',
      'cloud_cover',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_probability_max',
    ].join(','),
  });

  const response = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Weather forecast failed (HTTP ${response.status}).`);
  }

  const data = await response.json();
  return normalizeForecastResponse(data);
}

/**
 * Fetch current weather for multiple cities in a single Open-Meteo Forecast API request.
 */
export async function fetchIndiaCitiesCurrentWeather(cities, { signal } = {}) {
  if (!Array.isArray(cities) || cities.length === 0) return [];

  const params = new URLSearchParams({
    latitude: cities.map((c) => c.latitude).join(','),
    longitude: cities.map((c) => c.longitude).join(','),
    timezone: 'auto',
    current: 'temperature_2m,apparent_temperature,weather_code',
  });

  const response = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Regional weather fetch failed (HTTP ${response.status}).`);
  }

  const raw = await response.json();
  const list = Array.isArray(raw) ? raw : [raw];

  return cities.map((city, idx) => {
    const current = list[idx]?.current ?? {};
    return {
      city,
      temperature: current.temperature_2m ?? null,
      feelsLike: current.apparent_temperature ?? null,
      weatherCode: current.weather_code ?? null,
    };
  });
}

/**
 * Fetch current point weather (temperature, feels-like, rain, snowfall, wind)
 * for the Live Weather Radar page.
 */
export async function fetchPointRadarWeather(latitude, longitude, { signal } = {}) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    timezone: 'auto',
    current: [
      'temperature_2m',
      'apparent_temperature',
      'rain',
      'snowfall',
      'wind_speed_10m',
      'weather_code',
    ].join(','),
  });

  const response = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Point weather request failed (HTTP ${response.status}).`);
  }

  const data = await response.json();
  const current = data?.current ?? {};

  return {
    time: current.time ?? null,
    timezoneAbbreviation: data?.timezone_abbreviation ?? null,
    temperature: current.temperature_2m ?? null,
    feelsLike: current.apparent_temperature ?? null,
    rain: current.rain ?? null,
    snowfall: current.snowfall ?? null,
    windSpeed: current.wind_speed_10m ?? null,
    weatherCode: current.weather_code ?? null,
  };
}

function normalizeForecastResponse(data) {
  const currentRaw = data?.current ?? {};
  const hourlyRaw = data?.hourly ?? {};
  const dailyRaw = data?.daily ?? {};

  const hourlyTimes = Array.isArray(hourlyRaw.time) ? hourlyRaw.time : [];
  const currentIso = typeof currentRaw.time === 'string' ? currentRaw.time : '';

  let startIndex = 0;
  if (currentIso && hourlyTimes.length > 0) {
    const currentHourPrefix = currentIso.slice(0, 13);
    const matched = hourlyTimes.findIndex((t) => t.startsWith(currentHourPrefix));
    if (matched >= 0) {
      startIndex = matched;
    }
  }

  const hourly24 = hourlyTimes
    .slice(startIndex, startIndex + 24)
    .map((time, offset) => {
      const idx = startIndex + offset;
      return {
        time,
        temperature: hourlyRaw.temperature_2m?.[idx] ?? null,
        feelsLike: hourlyRaw.apparent_temperature?.[idx] ?? null,
        rainProbability: hourlyRaw.precipitation_probability?.[idx] ?? null,
        weatherCode: hourlyRaw.weather_code?.[idx] ?? null,
        cloudCover: hourlyRaw.cloud_cover?.[idx] ?? null,
      };
    });

  const dailyTimes = Array.isArray(dailyRaw.time) ? dailyRaw.time : [];
  const daily10 = dailyTimes.slice(0, 10).map((date, idx) => ({
    date,
    weatherCode: dailyRaw.weather_code?.[idx] ?? null,
    tempMax: dailyRaw.temperature_2m_max?.[idx] ?? null,
    tempMin: dailyRaw.temperature_2m_min?.[idx] ?? null,
    rainProbabilityMax: dailyRaw.precipitation_probability_max?.[idx] ?? null,
  }));

  const currentRainProbability =
    hourly24[0]?.rainProbability ?? daily10[0]?.rainProbabilityMax ?? null;

  return {
    timezone: data?.timezone ?? null,
    timezoneAbbreviation: data?.timezone_abbreviation ?? null,
    current: {
      time: currentRaw.time ?? null,
      temperature: currentRaw.temperature_2m ?? null,
      feelsLike: currentRaw.apparent_temperature ?? null,
      humidity: currentRaw.relative_humidity_2m ?? null,
      windSpeed: currentRaw.wind_speed_10m ?? null,
      cloudCover: currentRaw.cloud_cover ?? null,
      precipitation: currentRaw.precipitation ?? null,
      weatherCode: currentRaw.weather_code ?? null,
      rainProbability: currentRainProbability,
    },
    today: daily10[0] ?? {
      date: null,
      weatherCode: null,
      tempMax: null,
      tempMin: null,
      rainProbabilityMax: null,
    },
    hourly24,
    daily10,
  };
}
