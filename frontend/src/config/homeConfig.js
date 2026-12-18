import {
  Bot,
  CloudSnow,
  Compass,
  HeartPulse,
  Radar,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';

export const EXPLORE_FEATURES = [
  {
    title: 'Winter Weather',
    description: 'Live city forecasts, 10-day outlook, and cold guidance across India.',
    path: '/weather',
    icon: CloudSnow,
    comingSoon: false,
  },
  {
    title: 'Live Radar',
    description: 'Track fog, winter rain, and Himalayan snowfall patterns.',
    path: '/radar',
    icon: Radar,
    comingSoon: false,
  },
  {
    title: 'Preparation',
    description: 'Home readiness and cold-snap checklists for Indian winters.',
    path: '/preparation',
    icon: ShieldCheck,
    comingSoon: false,
  },
  {
    title: 'Lifestyle',
    description: 'Everyday winter layering, comfort, and seasonal routines.',
    path: '/lifestyle',
    icon: Sparkles,
    comingSoon: false,
  },
  {
    title: 'Wellness',
    description: 'Cold-weather hydration, skin care, and air-quality habits.',
    path: '/wellness',
    icon: HeartPulse,
    comingSoon: false,
  },
  {
    title: 'Travel',
    description: 'Hill-station road conditions, fog advisories, and trip planning.',
    path: '/travel',
    icon: Compass,
    comingSoon: false,
  },
  {
    title: 'AI Assistant',
    description: 'Ask winter packing, weather, and travel questions in one place.',
    path: '/assistant',
    icon: Bot,
    comingSoon: false,
  },
  {
    title: 'My Account',
    description: 'Save your preferred Indian cities and winter alert settings.',
    path: '/account',
    icon: User,
    comingSoon: false,
  },
];

export const WINTER_TIPS = [
  'Layer with a breathable inner layer, a warm mid-layer, and a windproof outer jacket so you can adjust easily from cool mornings to mild afternoons.',
  'Check morning visibility before early highway or train travel, as dense winter fog can form quickly across northern and central plains.',
  'Drink warm fluids regularly even when you do not feel thirsty—dry winter air increases hydration loss.',
  'Keep windows slightly ventilated during sunny afternoon hours to reduce indoor dampness, then seal drafts before sunset.',
  'Moisturize skin right after a warm shower and keep lip balm handy to prevent dryness in low winter humidity.',
  'If you are heading to hill stations, pack waterproof footwear, woollen socks, and gloves for sudden evening temperature drops.',
  'Keep a torch, power bank, and light blanket in your vehicle during winter road trips in case fog slows down traffic.',
];

const TODAY = new Date();

export function getWinterTipOfTheDay() {
  const startOfYear = new Date(TODAY.getFullYear(), 0, 0);
  const diffMs = TODAY - startOfYear;
  const dayOfYear = Math.floor(diffMs / 86400000);
  return {
    tip: WINTER_TIPS[dayOfYear % WINTER_TIPS.length],
    dateLabel: TODAY.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    }),
  };
}
