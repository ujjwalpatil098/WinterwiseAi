import { Droplets } from 'lucide-react';
import { formatHourLabel, formatMetric } from '../../utils/weatherHelpers';
import Card from '../Card';
import WeatherIcon from './WeatherIcon';

export default function HourlyForecastStrip({ hourly24 }) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-lg font-bold text-ink">Next 24 Hours</h2>
          <p className="text-xs text-ink-muted">
            Hour-by-hour temperature and rain probability
          </p>
        </div>
      </div>

      {!hourly24 || hourly24.length === 0 ? (
        <p className="text-sm text-ink-muted">
          Hourly forecast is not available.
        </p>
      ) : (
        <div
          className="flex gap-3 overflow-x-auto pb-2"
          tabIndex={0}
          aria-label="Next 24 hours forecast"
        >
          {hourly24.map((hour, idx) => (
            <div
              key={hour.time ?? idx}
              className={`min-w-[104px] shrink-0 rounded-xl border p-3 text-center transition-colors ${
                idx === 0
                  ? 'border-winter-blue bg-ice-blue/50'
                  : 'border-frost-gray bg-snow'
              }`}
            >
              <div className="text-xs font-semibold text-ink-muted">
                {idx === 0 ? 'Now' : formatHourLabel(hour.time)}
              </div>
              <div className="my-2.5 flex justify-center text-winter-blue">
                <WeatherIcon code={hour.weatherCode} className="h-6 w-6" />
              </div>
              <div className="text-base font-bold text-ink">
                {formatMetric(hour.temperature, '°C')}
              </div>
              <div className="mt-1 inline-flex items-center gap-1 text-xs text-ink-muted">
                <Droplets className="h-3 w-3 text-winter-blue" aria-hidden="true" />
                {formatMetric(hour.rainProbability, '%')}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
