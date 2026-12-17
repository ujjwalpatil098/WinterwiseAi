import { COLD_ADVISORY_THRESHOLDS } from '../config/weatherConfig';

export function isValidNumber(value) {
  return typeof value === 'number' && !Number.isNaN(value);
}

export function formatMetric(value, suffix = '', decimals = 0) {
  if (!isValidNumber(value)) return 'Not available';
  const formatted = decimals > 0 ? value.toFixed(decimals) : Math.round(value);
  return `${formatted}${suffix}`;
}

export function formatLocationLabel(location) {
  if (!location) return 'Not available';
  if (location.taluka || location.district || location.state) {
    const parts = [
      location.name,
      location.taluka,
      location.district,
      location.state,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'Not available';
  }
  return (
    [location.name, location.admin1, location.country]
      .filter(Boolean)
      .join(', ') || 'Not available'
  );
}

export function formatHourLabel(isoString) {
  if (!isoString || typeof isoString !== 'string') return 'Not available';
  const timePart = isoString.split('T')[1];
  if (!timePart) return isoString;
  const [hourStr, minStr] = timePart.split(':');
  const hour = Number(hourStr);
  if (Number.isNaN(hour)) return timePart;
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minStr ?? '00'} ${period}`;
}

export function formatDayLabel(dateString, index) {
  if (!dateString) return 'Not available';
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const parsed = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatLastUpdated(isoString, timezoneAbbr) {
  if (!isoString || typeof isoString !== 'string') return 'Not available';
  const [datePart, timePart] = isoString.split('T');
  if (!datePart || !timePart) return isoString;
  const hourLabel = formatHourLabel(isoString);
  const parsedDate = new Date(`${datePart}T00:00:00`);
  const dateLabel = Number.isNaN(parsedDate.getTime())
    ? datePart
    : parsedDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      });
  return `${dateLabel}, ${hourLabel}${timezoneAbbr ? ` (${timezoneAbbr})` : ''}`;
}

export function getWeatherInfo(code) {
  if (!isValidNumber(code)) {
    return { label: 'Not available', category: 'unknown' };
  }
  if (code === 0) return { label: 'Clear sky', category: 'clear' };
  if (code <= 3) return { label: 'Partly cloudy', category: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Foggy', category: 'fog' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', category: 'rain' };
  if (code >= 61 && code <= 67) return { label: 'Rain', category: 'rain' };
  if (code >= 71 && code <= 77) return { label: 'Snowfall', category: 'snow' };
  if (code >= 80 && code <= 82) return { label: 'Rain showers', category: 'rain' };
  if (code >= 85 && code <= 86) return { label: 'Snow showers', category: 'snow' };
  if (code >= 95) return { label: 'Thunderstorm', category: 'storm' };
  return { label: 'Cloudy', category: 'cloudy' };
}

export function getColdAdvisory(feelsLikeTemp) {
  if (!isValidNumber(feelsLikeTemp)) {
    return {
      id: 'unavailable',
      level: 'Advisory Unavailable',
      badgeClass: 'bg-frost-gray text-ink',
      guidance:
        'Feels-like temperature is currently unavailable, so a cold advisory cannot be calculated.',
    };
  }

  return (
    COLD_ADVISORY_THRESHOLDS.find((item) => feelsLikeTemp <= item.maxFeelsLikeC) ??
    COLD_ADVISORY_THRESHOLDS[COLD_ADVISORY_THRESHOLDS.length - 1]
  );
}

/**
 * Generates 2-3 plain-language sentences from real weather data using simple rules.
 */
export function buildWinterImpactSummary({ current, hourly24, today }) {
  const sentences = [];

  // 1. Morning / baseline temperature rule
  if (isValidNumber(today?.tempMin) && isValidNumber(current?.temperature)) {
    if (today.tempMin <= 10) {
      sentences.push(
        `Expect a cold start with minimum temperatures near ${Math.round(today.tempMin)}°C; plan warm layers for early hours.`
      );
    } else if (today.tempMin <= 16) {
      sentences.push(
        `Mornings are cool around ${Math.round(today.tempMin)}°C, with current conditions at ${Math.round(current.temperature)}°C.`
      );
    } else {
      sentences.push(
        `Temperatures are mild today, ranging from ${Math.round(today.tempMin)}°C to ${isValidNumber(today.tempMax) ? `${Math.round(today.tempMax)}°C` : 'daytime highs'}.`
      );
    }
  } else if (isValidNumber(current?.temperature)) {
    sentences.push(
      `Current temperature is ${Math.round(current.temperature)}°C.`
    );
  }

  // 2. Evening / overnight temperature drop rule
  const validHourlyTemps = (hourly24 ?? [])
    .map((h) => h.temperature)
    .filter(isValidNumber);
  if (validHourlyTemps.length >= 6) {
    const peak = Math.max(...validHourlyTemps);
    const low = Math.min(...validHourlyTemps);
    const swing = peak - low;
    if (swing >= 8) {
      sentences.push(
        `A noticeable ${Math.round(swing)}°C drop is expected between daytime warmth and night hours, so carry an extra layer for the evening.`
      );
    } else {
      sentences.push(
        `Temperatures stay relatively steady over the next 24 hours with a ${Math.round(swing)}°C range.`
      );
    }
  }

  // 3. Rain & cloud cover rule
  const rainProbs = (hourly24 ?? [])
    .map((h) => h.rainProbability)
    .filter(isValidNumber);
  const maxRainProb = rainProbs.length > 0 ? Math.max(...rainProbs) : null;

  if (isValidNumber(maxRainProb)) {
    if (maxRainProb >= 50) {
      sentences.push(
        `Rain is likely in the next 24 hours (up to ${Math.round(maxRainProb)}% chance), which can make the air feel colder.`
      );
    } else if (maxRainProb >= 20) {
      sentences.push(
        `There is a slight chance of light rain (${Math.round(maxRainProb)}% peak probability) over the next 24 hours.`
      );
    } else {
      sentences.push(
        `Dry conditions are expected over the next 24 hours with low rain probability (${Math.round(maxRainProb)}%).`
      );
    }
  }

  if (sentences.length === 0) {
    return ['Weather summary details are not available right now.'];
  }

  return sentences.slice(0, 3);
}
