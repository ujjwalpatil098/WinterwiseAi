import { isValidNumber } from '../utils/weatherHelpers';

export const LIFESTYLE_STORAGE_KEY = 'winterwise_lifestyle_checklist_v1';

export const LIFESTYLE_THRESHOLDS = {
  COLD_MAX_C: 12,
  MILD_MAX_C: 22,
  DRY_HUMIDITY_MAX_PCT: 35,
  RAIN_PROB_MIN_PCT: 40,
};

export function classifyWeatherConditions(weather) {
  const current = weather?.current ?? {};
  const temp = isValidNumber(current.feelsLike)
    ? current.feelsLike
    : current.temperature;

  let tempBand = 'mild';
  if (isValidNumber(temp)) {
    if (temp <= LIFESTYLE_THRESHOLDS.COLD_MAX_C) {
      tempBand = 'cold';
    } else if (temp <= LIFESTYLE_THRESHOLDS.MILD_MAX_C) {
      tempBand = 'mild';
    } else {
      tempBand = 'warm';
    }
  }

  const isDryAir =
    isValidNumber(current.humidity) &&
    current.humidity <= LIFESTYLE_THRESHOLDS.DRY_HUMIDITY_MAX_PCT;

  const isRainy =
    (isValidNumber(current.rainProbability) &&
      current.rainProbability >= LIFESTYLE_THRESHOLDS.RAIN_PROB_MIN_PCT) ||
    (isValidNumber(current.precipitation) && current.precipitation > 0);

  return { tempBand, isDryAir, isRainy };
}

const BAND_LABELS = {
  cold: 'Cold Conditions (<= 12°C)',
  mild: 'Mild Winter (13°C – 22°C)',
  warm: 'Warm Daytime (> 22°C)',
};

export function buildLifestyleGuidance(weather) {
  const { tempBand, isDryAir, isRainy } = classifyWeatherConditions(weather);

  const sections = [
    {
      id: 'home-prep',
      title: 'Home Preparation',
      items:
        tempBand === 'cold'
          ? [
              'Check window frames and exterior doors for cold drafts and seal gaps with weatherstripping or door snakes.',
              'Switch ceiling fans off or keep heavy curtains drawn after sunset to hold indoor warmth.',
            ]
          : tempBand === 'mild'
            ? [
                'Open windows during sunny midday hours for fresh air, then close curtains before dusk to keep evenings comfortable.',
                'Inspect geysers and warm bedding so they are ready for cooler early mornings.',
              ]
            : [
                'Keep cross-ventilation open in the morning and late evening to prevent stuffy indoor air.',
                'Store heavy winter quilts in breathable covers until a cooler spell arrives.',
              ],
    },
    {
      id: 'indoor-comfort',
      title: 'Indoor Comfort',
      items:
        tempBand === 'cold'
          ? [
              'Use rugs or mats on tile and stone floors to reduce heat loss underfoot.',
              'Layer cotton sheets with a woollen or fleece blanket instead of relying on a single heavy cover.',
            ]
          : [
              'Keep a light throw blanket accessible in living areas for cooler late-night hours.',
              'Use soft, breathable cotton bedding to stay comfortable across day-to-night temperature swings.',
            ],
    },
    {
      id: 'daily-routine',
      title: 'Daily Routine',
      items:
        tempBand === 'cold'
          ? [
              'Schedule outdoor errands for late morning or early afternoon when sunshine peaks.',
              'Lay out thermal layers and warm socks the night before for early starts.',
            ]
          : tempBand === 'mild'
            ? [
                'Wear removable layers (shirt plus light sweater or jacket) for cool mornings and pleasant afternoons.',
                'Air out damp towels and footwear in midday sun.',
              ]
            : [
                'Wear breathable daytime clothing and carry a light overshirt only if you stay out past sunset.',
                'Plan outdoor walks in the morning or evening when UV intensity is lower.',
              ],
    },
    {
      id: 'seasonal-activities',
      title: 'Seasonal Activities',
      items:
        tempBand === 'cold'
          ? [
              'Enjoy warm rooftop or courtyard sun breaks around midday and indoor board games or reading after dark.',
              'Prepare hot seasonal drinks like ginger tea or spiced milk in the evening.',
            ]
          : [
              'Take advantage of crisp, pleasant afternoons for park walks, cycling, or local sightseeing.',
              'Visit local winter markets for fresh seasonal produce and warm street snacks.',
            ],
    },
    {
      id: 'energy-saving',
      title: 'Energy Saving',
      items:
        tempBand === 'cold'
          ? [
              'Use natural sunlight through south- and east-facing windows to warm rooms before turning on electric heaters.',
              'Run water heaters only shortly before use and keep bathroom doors closed to retain steam warmth.',
            ]
          : [
              'Rely on natural daylight and open windows instead of daytime artificial lighting or cooling.',
              'Set water geysers to a moderate temperature to save electricity during mild or warm winter days.',
            ],
    },
  ];

  if (isDryAir) {
    sections[1].items.push(
      'Air is dry right now—place a shallow bowl of water in heated rooms or air-dry damp laundry indoors carefully to add gentle moisture.'
    );
  }

  if (isRainy) {
    sections[0].items.push(
      'Rain is likely—keep umbrellas, waterproof mats near entrances, and a dry towel by the door.'
    );
    sections[3].items.push(
      'Keep indoor activities handy in case rain showers interrupt outdoor plans.'
    );
  }

  const checklist = [
    { id: 'life-curtains', label: 'Draw curtains at dusk to reduce chill', category: 'Home Comfort' },
    { id: 'life-drafts', label: 'Check door and window seals for drafts', category: 'Home Preparation' },
    { id: 'life-geyser', label: 'Test water heater thermostat and safety switch', category: 'Energy Saving' },
    { id: 'life-layers', label: 'Organize breathable + warm daily layers', category: 'Daily Routine' },
    { id: 'life-sunlight', label: 'Open blinds during midday sun hours', category: 'Energy Saving' },
    { id: 'life-entry-mat', label: 'Keep entrance mat and umbrella ready', category: 'Home Preparation' },
  ];

  if (tempBand === 'cold') {
    checklist.push({
      id: 'life-warm-socks',
      label: 'Keep warm woollen socks and cap ready for cold mornings',
      category: 'Cold Weather',
    });
  }

  if (isDryAir) {
    checklist.push({
      id: 'life-humidify',
      label: 'Place a shallow bowl of water in heated rooms for dry air',
      category: 'Dry Air Comfort',
    });
  }

  if (isRainy) {
    checklist.push({
      id: 'life-raincheck',
      label: 'Set up a drying spot for wet umbrellas and raincoats',
      category: 'Rain Readiness',
    });
  }

  return {
    summaryBadge: BAND_LABELS[tempBand],
    isDryAir,
    isRainy,
    sections,
    checklist,
  };
}
