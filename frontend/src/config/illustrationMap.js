/**
 * Single mapping from WinterWise item IDs, routes, or section keys
 * to custom SVG illustrations, with a neutral fallback ('checklist').
 */
const EXACT_ID_MAP = {
  // Preparation clothing layers
  'layer-thermal-base': { key: 'thermal', alt: 'Thermal base layer illustration' },
  'layer-breathable-base': { key: 'thermal', alt: 'Breathable base layer illustration' },
  'layer-light-base': { key: 'thermal', alt: 'Breathable day wear illustration' },
  'layer-fleece-mid': { key: 'sweater', alt: 'Insulated mid-layer sweater illustration' },
  'layer-sweater-mid': { key: 'sweater', alt: 'Sweater or light fleece illustration' },
  'layer-evening-shrug': { key: 'sweater', alt: 'Light cardigan illustration' },
  'layer-heavy-outer': { key: 'jacket', alt: 'Insulated winter jacket illustration' },
  'layer-windbreaker': { key: 'jacket', alt: 'Medium jacket or windcheater illustration' },
  'layer-convertible': { key: 'jacket', alt: 'Zip-up layered jacket illustration' },
  'layer-woollen-socks': { key: 'socks', alt: 'Warm woollen socks illustration' },

  // Preparation essentials
  'ess-hydration': { key: 'bottle', alt: 'Insulated water bottle illustration' },
  'ess-skin': { key: 'skincare', alt: 'Moisturizer and lip balm illustration' },
  'ess-beanie-gloves': { key: 'gloves', alt: 'Woollen cap and gloves illustration' },
  'ess-warm-socks': { key: 'socks', alt: 'Thick woollen socks illustration' },
  'ess-rain-gear': { key: 'umbrella', alt: 'Umbrella and rain shell illustration' },
  'ess-snow-grip': { key: 'boots', alt: 'Waterproof grip footwear illustration' },
  'ess-trek-shoes': { key: 'boots', alt: 'Trekking shoes illustration' },
  'ess-trek-power': { key: 'travel', alt: 'Trekking gear illustration' },
  'ess-work-sleeve': { key: 'checklist', alt: 'Work commute essentials illustration' },
  'ess-travel-kit': { key: 'travel', alt: 'Winter travel kit illustration' },
  'ess-sightseeing-bag': { key: 'travel', alt: 'Daypack and sightseeing illustration' },

  // Preparation checklist items (prefixed with chk-)
  'chk-clothing-count': { key: 'thermal', alt: 'Packed clothing sets illustration' },
  'chk-id-meds': { key: 'checklist', alt: 'Documents and care checklist illustration' },

  // Lifestyle sections & checklist
  'home-prep': { key: 'home', alt: 'Home preparation illustration' },
  'indoor-comfort': { key: 'sweater', alt: 'Indoor comfort illustration' },
  'daily-routine': { key: 'weather', alt: 'Daily winter routine illustration' },
  'seasonal-activities': { key: 'travel', alt: 'Seasonal activities illustration' },
  'energy-saving': { key: 'energy', alt: 'Energy saving illustration' },
  'life-curtains': { key: 'home', alt: 'Curtains and home warmth illustration' },
  'life-drafts': { key: 'home', alt: 'Window and door draft seal illustration' },
  'life-geyser': { key: 'energy', alt: 'Water heater energy safety illustration' },
  'life-layers': { key: 'sweater', alt: 'Daily winter layers illustration' },
  'life-sunlight': { key: 'energy', alt: 'Midday sunlight warmth illustration' },
  'life-entry-mat': { key: 'umbrella', alt: 'Entry mat and umbrella illustration' },

  // Wellness sections
  hydration: { key: 'bottle', alt: 'Hydration water bottle illustration' },
  'skin-care': { key: 'skincare', alt: 'Winter skin care illustration' },
  food: { key: 'food', alt: 'Warm winter meal illustration' },
  exercise: { key: 'exercise', alt: 'Indoor exercise illustration' },
  'cold-safety': { key: 'gloves', alt: 'Cold weather protection illustration' },
  'heating-safety': { key: 'heater', alt: 'Indoor heating and CO safety illustration' },

  // Home Explore feature routes
  '/weather': { key: 'weather', alt: 'Winter Weather forecast illustration' },
  '/radar': { key: 'radar', alt: 'Live Weather Radar illustration' },
  '/preparation': { key: 'checklist', alt: 'Winter Preparation checklist illustration' },
  '/lifestyle': { key: 'home', alt: 'Winter Lifestyle illustration' },
  '/wellness': { key: 'bottle', alt: 'Winter Wellness illustration' },
  '/travel': { key: 'travel', alt: 'Winter Travel illustration' },
  '/assistant': { key: 'assistant', alt: 'AI Assistant illustration' },
  '/account': { key: 'account', alt: 'My Account illustration' },

  // Assistant prompt keys
  'prompt-wear': { key: 'jacket', alt: 'Clothing recommendation illustration' },
  'prompt-rain': { key: 'umbrella', alt: 'Rain and cold drop illustration' },
  'prompt-pack': { key: 'socks', alt: 'Packing essentials illustration' },
  'prompt-travel': { key: 'travel', alt: 'Winter travel illustration' },
  'assistant-empty': { key: 'assistant', alt: 'WinterWise AI companion illustration' },
};

const FALLBACK_ILLUSTRATION = {
  key: 'checklist',
  alt: 'WinterWise item illustration',
};

export function getIllustrationForItem(idOrKey) {
  if (!idOrKey || typeof idOrKey !== 'string') {
    return FALLBACK_ILLUSTRATION;
  }

  if (EXACT_ID_MAP[idOrKey]) {
    return EXACT_ID_MAP[idOrKey];
  }

  if (idOrKey.startsWith('chk-')) {
    const baseId = idOrKey.slice(4);
    if (EXACT_ID_MAP[baseId]) {
      return EXACT_ID_MAP[baseId];
    }
  }

  return FALLBACK_ILLUSTRATION;
}
