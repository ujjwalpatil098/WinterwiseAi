import { classifyWeatherConditions } from './lifestyleConfig';

export const WELLNESS_SOURCES = {
  nhsKeepWarm: {
    label: 'NHS — Winter vaccinations and winter health',
    url: 'https://www.nhs.uk/live-well/seasonal-health/keep-warm-keep-well/',
  },
  nhsHydration: {
    label: 'NHS — Water, drinks and hydration',
    url: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/',
  },
  nhsCarbonMonoxide: {
    label: 'NHS — Carbon monoxide poisoning',
    url: 'https://www.nhs.uk/conditions/carbon-monoxide-poisoning/',
  },
  nhsHypothermia: {
    label: 'NHS — Hypothermia',
    url: 'https://www.nhs.uk/conditions/hypothermia/',
  },
  nhsFrostbite: {
    label: 'NHS — Frostbite',
    url: 'https://www.nhs.uk/conditions/frostbite/',
  },
};

export function buildWellnessGuidance(weather) {
  const { tempBand, isDryAir, isRainy } = classifyWeatherConditions(weather);

  const sections = [
    {
      id: 'hydration',
      title: 'Hydration',
      source: WELLNESS_SOURCES.nhsHydration,
      items:
        tempBand === 'warm'
          ? [
              'Drink water regularly throughout the day, even if winter breezes mask thirst.',
              'Carry a refillable water bottle when outdoors in warm daytime sun.',
            ]
          : [
              'Drink plenty of fluids—water, herbal teas, and warm drinks help maintain hydration even when you feel less thirsty in cooler weather.',
              'Limit excess alcohol, which can increase dehydration and heat loss in cold conditions.',
            ],
    },
    {
      id: 'skin-care',
      title: 'Skin Care',
      source: WELLNESS_SOURCES.nhsKeepWarm,
      items: isDryAir
        ? [
            'Low humidity can dry out skin—apply an unperfumed moisturiser or emollient regularly, especially after bathing.',
            'Use warm rather than very hot water for showers and avoid harsh scented soaps that strip natural skin oils.',
          ]
        : [
            'Keep skin comfortable with a gentle, unperfumed moisturiser if mornings or evenings feel crisp.',
            'Dry damp skin thoroughly after rain or washing to avoid irritation.',
          ],
    },
    {
      id: 'food',
      title: 'Food & Warm Meals',
      source: WELLNESS_SOURCES.nhsKeepWarm,
      items:
        tempBand === 'cold'
          ? [
              'Eat regular meals and aim for at least one hot meal a day to help maintain energy and body warmth.',
              'Include hot drinks such as soup, herbal tea, or warm milk during cold mornings and evenings.',
            ]
          : [
              'Maintain regular, balanced meals with seasonal fruits and vegetables.',
              'Enjoy warm drinks in the morning or evening if temperatures dip after sunset.',
            ],
    },
    {
      id: 'exercise',
      title: 'Indoor Exercise',
      source: WELLNESS_SOURCES.nhsKeepWarm,
      items:
        tempBand === 'cold' || isRainy
          ? [
              'Try not to sit still for more than an hour at a time—stand up, stretch, or walk indoors to keep blood circulating and stay warm.',
              'Do light indoor mobility or yoga routines if outdoor air is too cold or wet.',
            ]
          : [
              'Stay active daily with stretching, indoor workouts, or brisk walks during comfortable daylight hours.',
              'Break up long periods of sitting with short movement breaks every hour.',
            ],
    },
    {
      id: 'cold-safety',
      title: 'Cold Safety',
      source:
        tempBand === 'cold'
          ? WELLNESS_SOURCES.nhsHypothermia
          : WELLNESS_SOURCES.nhsKeepWarm,
      secondarySource:
        tempBand === 'cold' ? WELLNESS_SOURCES.nhsFrostbite : null,
      items:
        tempBand === 'cold'
          ? [
              'Wear several thin layers of clothing rather than one thick layer, and cover your head, neck, and hands outdoors.',
              'Watch for hypothermia signs such as persistent shivering, confusion, slurred speech, or unusual tiredness, and move to a warm indoor space immediately.',
              'In freezing conditions, watch for numb, pale, or waxy skin on fingers, toes, ears, or nose (frostbite); warm gently without rubbing and seek medical help.',
            ]
          : [
              'Even in mild or warm regions, carry a light layer for early-morning commutes or sudden evening breezes.',
              'Change out of wet clothes promptly if caught in winter rain.',
            ],
    },
  ];

  const heatingSafety = {
    title: 'Fire & Carbon Monoxide Safety for Indoor Heating',
    source: WELLNESS_SOURCES.nhsCarbonMonoxide,
    secondarySource: WELLNESS_SOURCES.nhsKeepWarm,
    points: [
      'Never use charcoal/gas grills, camp stoves, portable generators, or gas ovens to heat an indoor room—carbon monoxide (CO) is odourless and can be fatal.',
      'Ensure rooms using fuel-burning heaters have proper ventilation and that appliances and flues are serviced regularly by a qualified technician.',
      'Install and test smoke and carbon monoxide alarms near sleeping areas; move to fresh air immediately if an alarm sounds or anyone feels dizzy, nauseous, or unusually drowsy.',
      'Keep electric room heaters at a safe distance from curtains, bedding, furniture, and paper, and switch them off before sleeping or leaving the room.',
    ],
  };

  return {
    tempBand,
    isDryAir,
    isRainy,
    sections,
    heatingSafety,
  };
}
