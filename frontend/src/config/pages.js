import {
  Bot,
  CloudSnow,
  Compass,
  HeartPulse,
  Info,
  LogIn,
  Radar,
  ShieldCheck,
  Snowflake,
  Sparkles,
  User,
} from 'lucide-react';

export const PAGES = [
  {
    path: '/',
    title: 'WinterWise AI',
    description:
      'Your Intelligent Winter Companion for weather, preparation, and seasonal living across India.',
    badge: 'Your Intelligent Winter Companion',
    icon: Snowflake,
    isHome: true,
  },
  {
    path: '/about',
    title: 'About Us',
    description:
      'Learn about the student-built mission behind WinterWise AI for Indian winters.',
    badge: 'Our Story',
    icon: Info,
  },
  {
    path: '/weather',
    title: 'Winter Weather',
    description:
      'Regional winter forecasts, cold wave alerts, and temperature trends across India.',
    badge: 'Weather',
    icon: CloudSnow,
  },
  {
    path: '/radar',
    title: 'Live Weather Radar',
    description:
      'Interactive radar views for fog, snowfall, and winter precipitation tracking.',
    badge: 'Radar',
    icon: Radar,
  },
  {
    path: '/preparation',
    title: 'Winter Preparation',
    description:
      'Practical checklists and home readiness guides for cold snaps and dense fog.',
    badge: 'Preparation',
    icon: ShieldCheck,
  },
  {
    path: '/lifestyle',
    title: 'Winter Lifestyle',
    description:
      'Seasonal layering, comfort routines, and everyday winter living tips.',
    badge: 'Lifestyle',
    icon: Sparkles,
  },
  {
    path: '/wellness',
    title: 'Winter Wellness',
    description:
      'Cold-weather health, hydration, and air-quality wellness guidance.',
    badge: 'Wellness',
    icon: HeartPulse,
  },
  {
    path: '/travel',
    title: 'Winter Travel',
    description:
      'Hill-station road conditions, fog advisories, and safe winter trip planning.',
    badge: 'Travel',
    icon: Compass,
  },
  {
    path: '/assistant',
    title: 'AI Assistant',
    description:
      'Ask personalized winter weather, packing, and travel questions in one place.',
    badge: 'AI Companion',
    icon: Bot,
  },
  {
    path: '/login',
    title: 'Login / Sign Up',
    description:
      'Sign in or create your WinterWise AI account to save preferences and locations.',
    badge: 'Account Access',
    icon: LogIn,
  },
  {
    path: '/account',
    title: 'My Account',
    description:
      'Manage your saved Indian cities, winter alerts, and personal profile settings.',
    badge: 'Profile',
    icon: User,
  },
];
