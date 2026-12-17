import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from 'lucide-react';
import { getWeatherInfo } from '../../utils/weatherHelpers';

const ICON_MAP = {
  clear: Sun,
  cloudy: CloudSun,
  fog: CloudFog,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
  unknown: Cloud,
};

export default function WeatherIcon({ code, className = 'h-5 w-5' }) {
  const { category } = getWeatherInfo(code);
  const Icon = ICON_MAP[category] ?? Cloud;
  return <Icon className={className} aria-hidden="true" />;
}
