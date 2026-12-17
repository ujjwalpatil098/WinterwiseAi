import { Cloud, CloudRain, Droplets, Thermometer, Wind } from 'lucide-react';
import {
  formatLastUpdated,
  formatMetric,
  getWeatherInfo,
} from '../../utils/weatherHelpers';
import Card from '../Card';
import WeatherIcon from './WeatherIcon';

export default function CurrentWeatherCard({ weather }) {
  const { current, today, timezoneAbbreviation } = weather;
  const condition = getWeatherInfo(current.weatherCode);

  const stats = [
    {
      label: 'Feels Like',
      value: formatMetric(current.feelsLike, '°C'),
      icon: Thermometer,
    },
    {
      label: "Today's Min / Max",
      value:
        today.tempMin !== null && today.tempMax !== null
          ? `${formatMetric(today.tempMin, '°C')} / ${formatMetric(today.tempMax, '°C')}`
          : 'Not available',
      icon: Thermometer,
    },
    {
      label: 'Humidity',
      value: formatMetric(current.humidity, '%'),
      icon: Droplets,
    },
    {
      label: 'Wind Speed',
      value: formatMetric(current.windSpeed, ' km/h'),
      icon: Wind,
    },
    {
      label: 'Cloud Cover',
      value: formatMetric(current.cloudCover, '%'),
      icon: Cloud,
    },
    {
      label: 'Rain Probability',
      value: formatMetric(current.rainProbability, '%'),
      icon: CloudRain,
    },
  ];

  return (
    <Card>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-frost-gray pb-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-ice-blue text-winter-blue">
            <WeatherIcon code={current.weatherCode} className="h-8 w-8" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Current Conditions
            </p>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-4xl sm:text-5xl font-bold tracking-tight text-ink">
                {formatMetric(current.temperature, '°C')}
              </span>
              <span className="text-base font-medium text-ink-muted">
                {condition.label}
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs text-ink-muted sm:text-right">
          <span className="font-medium text-ink">Last updated:</span>{' '}
          {formatLastUpdated(current.time, timezoneAbbreviation)}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const StatIcon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-frost-gray/80 bg-snow p-3.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <StatIcon className="h-3.5 w-3.5 text-winter-blue" aria-hidden="true" />
                {stat.label}
              </div>
              <div className="mt-1.5 text-base sm:text-lg font-semibold text-ink">
                {stat.value}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
