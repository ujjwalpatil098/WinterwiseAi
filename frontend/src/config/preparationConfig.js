import { isValidNumber } from '../utils/weatherHelpers';

export const ACTIVITY_OPTIONS = [
  { id: 'sightseeing', label: 'Sightseeing' },
  { id: 'trekking', label: 'Trekking' },
  { id: 'work', label: 'Work' },
  { id: 'travel', label: 'Travel' },
];

export const MIN_TRIP_DAYS = 1;
export const MAX_TRIP_DAYS = 14;

export const PREPARATION_STORAGE_KEY = 'winterwise_preparation_checklist_v1';

/**
 * Rule-based winter preparation generator using real Open-Meteo daily10 data,
 * trip duration (1-14 days), and selected activity.
 */
export function buildPreparationPlan({ daily10, days, activity }) {
  const coveredDays = Array.isArray(daily10)
    ? daily10.slice(0, Math.min(days, daily10.length))
    : [];

  const minTemps = coveredDays.map((d) => d.tempMin).filter(isValidNumber);
  const maxTemps = coveredDays.map((d) => d.tempMax).filter(isValidNumber);
  const rainProbs = coveredDays
    .map((d) => d.rainProbabilityMax)
    .filter(isValidNumber);
  const snowDays = coveredDays.filter(
    (d) => isValidNumber(d.weatherCode) && d.weatherCode >= 71 && d.weatherCode <= 86
  );

  const minTemp = minTemps.length > 0 ? Math.min(...minTemps) : null;
  const maxTemp = maxTemps.length > 0 ? Math.max(...maxTemps) : null;
  const peakRainProb = rainProbs.length > 0 ? Math.max(...rainProbs) : null;
  const hasSnowRisk = snowDays.length > 0;
  const tempSwing =
    isValidNumber(minTemp) && isValidNumber(maxTemp) ? maxTemp - minTemp : null;

  // 1. Clothing layers
  const layers = [];
  if (isValidNumber(minTemp) && minTemp <= 5) {
    layers.push(
      {
        id: 'layer-thermal-base',
        title: 'Thermal Base Layer',
        detail: 'Moisture-wicking thermal top and bottoms for sub-5°C mornings and nights.',
      },
      {
        id: 'layer-fleece-mid',
        title: 'Insulated Mid-Layer',
        detail: 'Fleece or woollen pullover to trap body heat.',
      },
      {
        id: 'layer-heavy-outer',
        title: 'Insulated Windproof Jacket',
        detail: 'Puffer or down jacket to block cold winds and frost.',
      }
    );
  } else if (isValidNumber(minTemp) && minTemp <= 14) {
    layers.push(
      {
        id: 'layer-breathable-base',
        title: 'Breathable Cotton/Merino Base',
        detail: 'Comfortable long-sleeve base for cool mornings and mild afternoons.',
      },
      {
        id: 'layer-sweater-mid',
        title: 'Sweater or Light Fleece',
        detail: 'Easy-to-remove mid-layer for daytime temperature changes.',
      },
      {
        id: 'layer-windbreaker',
        title: 'Medium Jacket or Windcheater',
        detail: 'Protects against evening chill and breeze.',
      }
    );
  } else {
    layers.push(
      {
        id: 'layer-light-base',
        title: 'Breathable Day Wear',
        detail: 'Light full-sleeve shirts or tops suitable for mild winter days.',
      },
      {
        id: 'layer-evening-shrug',
        title: 'Light Cardigan or Overshirt',
        detail: 'Handy for breezy evenings or air-conditioned transit.',
      }
    );
  }

  if (isValidNumber(minTemp) && minTemp <= 14) {
    layers.push({
      id: 'layer-woollen-socks',
      title: 'Warm Woollen Socks',
      detail: 'Keeps feet insulated during cool or cold mornings and nights.',
    });
  }

  if (isValidNumber(tempSwing) && tempSwing >= 10) {
    layers.push({
      id: 'layer-convertible',
      title: 'Zip-Up Layering',
      detail: `Expect a ${Math.round(tempSwing)}°C swing between day and night; choose front-zip layers.`,
    });
  }

  // 2. Essentials
  const essentials = [
    {
      id: 'ess-hydration',
      title: 'Reusable Insulated Bottle',
      detail: 'Keep warm water or fluids accessible in dry winter air.',
    },
    {
      id: 'ess-skin',
      title: 'Moisturizer & Lip Balm',
      detail: 'Prevents dry skin and chapped lips during low-humidity winter days.',
    },
  ];

  if (isValidNumber(minTemp) && minTemp <= 10) {
    essentials.push(
      {
        id: 'ess-beanie-gloves',
        title: 'Woollen Cap, Scarf & Gloves',
        detail: 'Protects ears, neck, and hands during cold mornings and nights.',
      },
      {
        id: 'ess-warm-socks',
        title: 'Thick Woollen Socks',
        detail: 'Retains warmth indoors and during early starts.',
      }
    );
  }

  if (isValidNumber(peakRainProb) && peakRainProb >= 35) {
    essentials.push({
      id: 'ess-rain-gear',
      title: 'Compact Umbrella or Rain Shell',
      detail: `Up to ${Math.round(peakRainProb)}% rain probability during the forecast window.`,
    });
  }

  if (hasSnowRisk) {
    essentials.push({
      id: 'ess-snow-grip',
      title: 'Waterproof Grip Footwear & Sunglasses',
      detail: 'Snowfall is in the forecast; protect against wet paths and snow glare.',
    });
  }

  // Activity-specific essentials
  if (activity === 'trekking') {
    essentials.push(
      {
        id: 'ess-trek-shoes',
        title: 'Ankle-Support Trekking Shoes',
        detail: 'Provides traction on cold, damp, or uneven mountain trails.',
      },
      {
        id: 'ess-trek-power',
        title: 'Headlamp & Power Bank',
        detail: 'Cold temperatures drain phone batteries faster on trails.',
      }
    );
  } else if (activity === 'work') {
    essentials.push({
      id: 'ess-work-sleeve',
      title: 'Weather-Resistant Laptop Sleeve',
      detail: 'Protects electronics during foggy or damp commutes.',
    });
  } else if (activity === 'travel') {
    essentials.push({
      id: 'ess-travel-kit',
      title: 'Torch, Power Bank & Neck Pillow',
      detail: 'Useful for winter highway fog delays or overnight train/bus journeys.',
    });
  } else {
    essentials.push({
      id: 'ess-sightseeing-bag',
      title: 'Compact Daypack & Sunscreen',
      detail: 'Carry removed layers during sunny afternoons and protect against UV.',
    });
  }

  // 3. Tickable packing checklist
  const checklist = [
    ...layers.map((l) => ({ id: `chk-${l.id}`, label: l.title, category: 'Clothing' })),
    ...essentials.map((e) => ({
      id: `chk-${e.id}`,
      label: e.title,
      category: 'Essentials',
    })),
    {
      id: 'chk-clothing-count',
      label: `${Math.min(days, 7)} sets of base tops & innerwear${days > 7 ? ' (plan mid-trip laundry)' : ''}`,
      category: 'Trip Duration',
    },
    {
      id: 'chk-id-meds',
      label: 'Personal ID, basic cold/fever medicines & charger',
      category: 'Documents & Care',
    },
  ];

  return {
    coveredDaysCount: coveredDays.length,
    minTemp,
    maxTemp,
    peakRainProb,
    hasSnowRisk,
    layers,
    essentials,
    checklist,
  };
}
