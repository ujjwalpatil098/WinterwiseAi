import { formatMetric, getWeatherInfo } from '../utils/weatherHelpers';

const AI_API_URL = (import.meta.env.VITE_AI_API_URL ?? '').trim();

export const SUGGESTED_PROMPTS = [
  'What should I wear today based on the current weather?',
  'Is there any rain or cold drop expected over the next 24 hours?',
  'What should I pack for an early-morning outing here?',
  'How does the current feels-like temperature affect travel?',
];

export const FOLLOW_UP_PROMPTS = [
  'Summarize tonight’s temperature drop',
  'Give me a 3-item packing checklist',
  'Any rain precautions needed?',
];

export function isAiConfigured() {
  return Boolean(AI_API_URL);
}

function buildDemoReply({ message, location, weather }) {
  const cityLabel = location?.name || 'the selected city';
  const temp = formatMetric(weather?.current?.temperature, '°C');
  const feelsLike = formatMetric(weather?.current?.feelsLike, '°C');
  const minTemp = formatMetric(weather?.today?.tempMin, '°C');
  const maxTemp = formatMetric(weather?.today?.tempMax, '°C');
  const rainProb = formatMetric(weather?.current?.rainProbability, '%');
  const condition = getWeatherInfo(weather?.current?.weatherCode).label;

  const lower = message.toLowerCase();
  if (lower.includes('wear') || lower.includes('layer') || lower.includes('pack')) {
    return (
      `For ${cityLabel}, current conditions are ${temp} (feels like ${feelsLike}, ${condition}) ` +
      `with today's range from ${minTemp} to ${maxTemp}. A breathable base layer plus a light-to-medium jacket ` +
      `is suitable for temperature changes.`
    );
  }
  if (lower.includes('rain') || lower.includes('umbrella')) {
    return (
      `In ${cityLabel}, current rain probability is ${rainProb} with ${condition.toLowerCase()} conditions. ` +
      `Check the 24-hour forecast on the Weather page before heading out.`
    );
  }
  return (
    `For ${cityLabel}, it is currently ${temp} (feels like ${feelsLike}, ${condition}), ` +
    `with today's min/max at ${minTemp} / ${maxTemp} and rain probability at ${rainProb}.`
  );
}

/**
 * Send a chat message to the WinterWise AI Assistant backend (POST)
 * or return a clearly labelled demo reply if VITE_AI_API_URL is empty.
 */
export async function sendAssistantMessage(
  { message, history, page, location, weather },
  { signal } = {}
) {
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
      page,
      location,
      weather,
    }),
    signal,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const errMsg =
      payload?.error?.message ||
      `Assistant request failed (HTTP ${response.status}).`;
    const err = new Error(errMsg);
    err.code = payload?.error?.code || 'REQUEST_FAILED';
    throw err;
  }

  if (!payload || typeof payload.reply !== 'string') {
    throw new Error('Invalid response received from the assistant service.');
  }

  return {
    reply: payload.reply,
    isDemo: false,
  };
}
