import {
  formatDayLabel,
  formatMetric,
  getWeatherInfo,
  isValidNumber,
} from '../utils/weatherHelpers';

const AI_API_URL = (import.meta.env.VITE_AI_API_URL ?? '').trim();

export const SUGGESTED_PROMPTS = [
  'What should I wear today based on the current weather?',
  'Is there any rain or cold drop expected over the next 24 hours?',
  'Give me a 4-item packing checklist for this weather',
  'Is it safe for early-morning road travel here?',
  'Any cold-weather wellness or hydration tips for today?',
];

const TOPIC_FOLLOW_UPS = {
  clothing: [
    'What footwear and socks should I wear?',
    'Will I need an extra layer tonight?',
    'Give me a quick packing checklist',
  ],
  rain: [
    'What rain gear should I carry today?',
    'How does rain affect evening travel?',
    'What should I wear in this weather?',
  ],
  packing: [
    'What should I wear right now?',
    'Any winter wellness tips to pack for?',
    'How does the 7-day forecast look?',
  ],
  travel: [
    'Will fog or rain affect morning roads?',
    'What layers should I pack for the trip?',
    'Summarize tonight’s temperature drop',
  ],
  health: [
    'How much water should I drink in dry winter air?',
    'Are there any indoor heating safety tips?',
    'What should I wear to stay warm safely?',
  ],
  general: [
    'What should I wear today?',
    'Summarize the next 24 hours',
    'Give me a short packing checklist',
  ],
};

export function isAiConfigured() {
  return Boolean(AI_API_URL);
}

export function detectPromptTopic(text = '') {
  const lower = text.toLowerCase();
  if (
    lower.includes('wear') ||
    lower.includes('cloth') ||
    lower.includes('jacket') ||
    lower.includes('layer') ||
    lower.includes('sweater') ||
    lower.includes('socks')
  ) {
    return 'clothing';
  }
  if (
    lower.includes('rain') ||
    lower.includes('umbrella') ||
    lower.includes('shower') ||
    lower.includes('wet')
  ) {
    return 'rain';
  }
  if (
    lower.includes('pack') ||
    lower.includes('checklist') ||
    lower.includes('luggage') ||
    lower.includes('bag')
  ) {
    return 'packing';
  }
  if (
    lower.includes('travel') ||
    lower.includes('road') ||
    lower.includes('fog') ||
    lower.includes('drive') ||
    lower.includes('trip')
  ) {
    return 'travel';
  }
  if (
    lower.includes('health') ||
    lower.includes('wellness') ||
    lower.includes('hydrat') ||
    lower.includes('cold') ||
    lower.includes('skin') ||
    lower.includes('heater') ||
    lower.includes('sick')
  ) {
    return 'health';
  }
  return 'general';
}

export function getFollowUpPrompts(lastReplyText = '', lastUserText = '') {
  const topic = detectPromptTopic(`${lastUserText} ${lastReplyText}`);
  return TOPIC_FOLLOW_UPS[topic] ?? TOPIC_FOLLOW_UPS.general;
}

/**
 * Build a compact, backward-compatible context object with hourly & 7-day summaries.
 */
export function buildAssistantContext({ page, location, weather, preferences }) {
  const cleanLocation = location
    ? {
        name: location.name ?? '',
        taluka: location.taluka ?? '',
        district: location.district ?? '',
        state: location.state ?? location.admin1 ?? '',
        country: location.country ?? 'India',
      }
    : null;

  if (!weather) {
    return {
      page: page || '/assistant',
      location: cleanLocation,
      weather: null,
      preferences: preferences || null,
    };
  }

  const hourly24 = Array.isArray(weather.hourly24) ? weather.hourly24 : [];
  const hourlyTemps = hourly24.map((h) => h.temperature).filter(isValidNumber);
  const hourlyRainProbs = hourly24
    .map((h) => h.rainProbability)
    .filter(isValidNumber);

  const hourlySummary =
    hourly24.length > 0
      ? {
          hoursCovered: hourly24.length,
          minTempC: hourlyTemps.length ? Math.min(...hourlyTemps) : null,
          maxTempC: hourlyTemps.length ? Math.max(...hourlyTemps) : null,
          peakRainProbPct: hourlyRainProbs.length
            ? Math.max(...hourlyRainProbs)
            : null,
        }
      : null;

  const daily10 = Array.isArray(weather.daily10) ? weather.daily10 : [];
  const sevenDaySummary = daily10.slice(0, 7).map((d, idx) => ({
    day: formatDayLabel(d.date, idx),
    minTempC: d.tempMin ?? null,
    maxTempC: d.tempMax ?? null,
    rainProbMaxPct: d.rainProbabilityMax ?? null,
    condition: getWeatherInfo(d.weatherCode).label,
  }));

  return {
    page: page || '/assistant',
    location: cleanLocation,
    weather: {
      current: weather.current ?? null,
      today: weather.today ?? null,
      hourlySummary,
      sevenDaySummary,
    },
    preferences: preferences || null,
  };
}

function buildDemoReply({ message, location, weather }) {
  const cityLabel = location?.name || 'the selected place';
  const current = weather?.current ?? {};
  const today = weather?.today ?? {};
  const temp = formatMetric(current.temperature, '°C');
  const feelsLike = formatMetric(current.feelsLike, '°C');
  const minTemp = formatMetric(today.tempMin, '°C');
  const maxTemp = formatMetric(today.tempMax, '°C');
  const humidity = formatMetric(current.humidity, '%');
  const wind = formatMetric(current.windSpeed, ' km/h');
  const rainProb = formatMetric(current.rainProbability, '%');
  const condition = getWeatherInfo(current.weatherCode).label;

  const hourlyTemps = (weather?.hourly24 ?? [])
    .map((h) => h.temperature)
    .filter(isValidNumber);
  const swing =
    hourlyTemps.length >= 4
      ? Math.round(Math.max(...hourlyTemps) - Math.min(...hourlyTemps))
      : null;

  const topic = detectPromptTopic(message);

  if (topic === 'clothing') {
    const tempVal = current.feelsLike ?? current.temperature;
    const layerTip = !isValidNumber(tempVal)
      ? 'Check live temperatures before choosing your outer layer.'
      : tempVal <= 10
        ? 'Wear a **thermal base layer**, warm sweater/fleece, insulated jacket, woollen cap, and warm socks.'
        : tempVal <= 18
          ? 'Wear a **breathable full-sleeve shirt** with a light sweater or medium jacket for cool mornings and evenings.'
          : 'Light breathable daytime clothes are comfortable, with a **light overshirt** if you stay out late.';

    return [
      `### Clothing Advice for ${cityLabel}`,
      `- **Current weather:** ${temp} (feels like ${feelsLike}, ${condition})`,
      `- **Today's range:** ${minTemp} to ${maxTemp}`,
      `- **What to wear:** ${layerTip}`,
      'Are you planning an early-morning outing or daytime travel?',
    ].join('\n');
  }

  if (topic === 'rain') {
    const probVal = current.rainProbability;
    const rainNote =
      isValidNumber(probVal) && probVal >= 40
        ? 'Keep a **compact umbrella or rain shell** handy—showers can make cool air feel sharper.'
        : 'Rain risk looks low right now, though keeping a light outer layer is still helpful.';
    return [
      `### Rain & Sky Outlook — ${cityLabel}`,
      `- **Condition:** ${condition} · **Rain probability:** ${rainProb}`,
      `- **Wind:** ${wind}`,
      `- **Guidance:** ${rainNote}`,
    ].join('\n');
  }

  if (topic === 'packing') {
    return [
      `### Quick Packing List for ${cityLabel}`,
      `Based on ${temp} today (range ${minTemp} – ${maxTemp}):`,
      '1. **Layered tops** (breathable inner + warm mid-layer)',
      '2. **Warm woollen socks** for cool mornings and nights',
      '3. **Reusable water bottle & moisturizer** for winter air',
      '4. **Compact umbrella or windcheater** (rain prob: ' + rainProb + ')',
      'How many days is your trip?',
    ].join('\n');
  }

  if (topic === 'travel') {
    return [
      `### Travel & Road Check — ${cityLabel}`,
      `- **Current:** ${temp} (${condition}), wind ${wind}`,
      `- **24-hour swing:** ${swing !== null ? `${swing}°C between warm and cool hours` : 'Not available'}`,
      '- **Safety tip:** Check local morning fog visibility and official IMD / highway advisories before early departures.',
    ].join('\n');
  }

  if (topic === 'health') {
    return [
      `### Winter Wellness — ${cityLabel}`,
      `- **Air & comfort:** ${temp}, humidity ${humidity}`,
      '- **Hydration & skin:** Drink water or warm fluids regularly and use unperfumed moisturizer if air feels dry.',
      '- **Safety note:** This is general information, not a medical diagnosis. For urgent medical help in India, call **112**.',
    ].join('\n');
  }

  return [
    `### Weather Snapshot — ${cityLabel}`,
    `- **Temperature:** ${temp} (feels like ${feelsLike}, ${condition})`,
    `- **Today's min / max:** ${minTemp} / ${maxTemp}`,
    `- **Rain probability:** ${rainProb} · **Wind:** ${wind}`,
    'Ask me about **clothing layers**, **packing**, **travel**, or **rain** for tailored tips!',
  ].join('\n');
}

/**
 * Send a chat message to the WinterWise AI Assistant backend (POST)
 * or return a clearly labelled demo reply if VITE_AI_API_URL is empty.
 */
export async function sendAssistantMessage(
  { message, history, page, location, weather, preferences },
  { signal } = {}
) {
  const ctx = buildAssistantContext({ page, location, weather, preferences });

  if (!AI_API_URL) {
    return {
      reply: buildDemoReply({ message, location, weather }),
      isDemo: true,
    };
  }

  const response = await fetch(AI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      history,
      page: ctx.page,
      location: ctx.location,
      weather: ctx.weather,
      preferences: ctx.preferences,
    }),
    signal,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const errMsg =
      payload?.error?.message ||
      'Unable to reach the assistant right now. Please try again in a moment.';
    const err = new Error(errMsg);
    err.code = payload?.error?.code || 'REQUEST_FAILED';
    throw err;
  }

  if (!payload || typeof payload.reply !== 'string') {
    throw new Error('Received an unexpected reply format. Please try again.');
  }

  return {
    reply: payload.reply,
    isDemo: false,
  };
}
