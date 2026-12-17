import { Droplets } from 'lucide-react';
import {
  formatDayLabel,
  formatMetric,
  getWeatherInfo,
} from '../../utils/weatherHelpers';
import Card from '../Card';
import WeatherIcon from './WeatherIcon';

export default function DailyForecastList({ daily10 }) {
  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-lg font-bold text-ink">10-Day Forecast</h2>
        <p className="text-xs text-ink-muted">
          Daily temperature range and peak rain probability
        </p>
      </div>

      {!daily10 || daily10.length === 0 ? (
        <p className="text-sm text-ink-muted">
          10-day forecast is not available.
        </p>
      ) : (
        <ul className="divide-y divide-frost-gray">
          {daily10.map((day, idx) => {
            const info = getWeatherInfo(day.weatherCode);
            return (
              <li
                key={day.date ?? idx}
                className="py-3 first:pt-0 last:pb-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-[140px]">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ice-blue/60 text-winter-blue">
                    <WeatherIcon code={day.weatherCode} className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-ink">
                      {formatDayLabel(day.date, idx)}
                    </div>
                    <div className="text-xs text-ink-muted">{info.label}</div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <Droplets className="h-3.5 w-3.5 text-winter-blue" aria-hidden="true" />
                  <span>{formatMetric(day.rainProbabilityMax, '%')}</span>
                </div>

                <div className="text-sm font-semibold text-ink tabular-nums">
                  <span className="text-ink-muted font-normal">
                    {formatMetric(day.tempMin, '°')}
                  </span>{' '}
                  / <span>{formatMetric(day.tempMax, '°C')}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
