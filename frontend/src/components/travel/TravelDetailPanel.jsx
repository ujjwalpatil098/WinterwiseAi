import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  ExternalLink,
  MapPin,
  RefreshCw,
  X,
} from 'lucide-react';
import { formatDayLabel, formatMetric } from '../../utils/weatherHelpers';
import Button from '../Button';
import DestinationPhoto from './DestinationPhoto';

export default function TravelDetailPanel({
  destination,
  liveWeather,
  forecast,
  forecastLoading,
  forecastError,
  onRetryForecast,
  onClose,
}) {
  useEffect(() => {
    if (!destination) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [destination, onClose]);

  if (!destination) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-navy/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="travel-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88vh] sm:max-h-full bg-white text-ink rounded-t-3xl sm:rounded-t-none sm:rounded-l-3xl shadow-2xl overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <DestinationPhoto destination={destination} className="h-52 sm:h-60" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close destination details"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-navy/80 text-white hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-winter-blue">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {destination.state}
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-ice-blue px-2.5 py-0.5 text-xs font-semibold text-navy">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                Best: {destination.bestMonths}
              </span>
            </div>
            <h2 id="travel-detail-title" className="mt-1.5 text-2xl font-bold text-ink">
              {destination.name}
            </h2>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              {destination.description}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-frost-gray bg-snow p-4">
            <div>
              <div className="text-xs text-ink-muted">Live Temperature</div>
              <div className="text-xl font-bold text-ink">
                {formatMetric(liveWeather?.temperature, '°C')}
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-muted">Feels Like</div>
              <div className="text-xl font-bold text-ink">
                {formatMetric(liveWeather?.feelsLike, '°C')}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-bold text-ink">Top Attractions</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                {destination.attractions.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-winter-blue" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">Winter Activities</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
                {destination.activities.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 5-day forecast preview */}
          <div>
            <h3 className="text-sm font-bold text-ink mb-2">5-Day Forecast</h3>
            {forecastLoading && (
              <div className="flex items-center gap-2 text-xs text-ink-muted" role="status">
                <RefreshCw className="h-4 w-4 animate-spin text-winter-blue" aria-hidden="true" />
                <span>Loading forecast...</span>
              </div>
            )}
            {!forecastLoading && forecastError && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-amber/50 bg-amber/15 px-3 py-2 text-xs text-ink">
                <span>{forecastError}</span>
                <Button type="button" variant="outline" size="sm" onClick={onRetryForecast}>
                  Retry
                </Button>
              </div>
            )}
            {!forecastLoading && !forecastError && forecast?.daily10 && (
              <ul className="divide-y divide-frost-gray rounded-xl border border-frost-gray bg-snow px-3.5">
                {forecast.daily10.slice(0, 5).map((day, idx) => (
                  <li key={day.date ?? idx} className="py-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">
                      {formatDayLabel(day.date, idx)}
                    </span>
                    <span className="text-ink-muted">
                      Rain {formatMetric(day.rainProbabilityMax, '%')}
                    </span>
                    <span className="font-semibold text-ink tabular-nums">
                      {formatMetric(day.tempMin, '°')} / {formatMetric(day.tempMax, '°C')}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-amber/50 bg-amber/15 px-3.5 py-2.5 text-xs text-ink flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Check local road conditions, fog advisories, and official weather
              warnings before travelling.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-frost-gray">
            <Button
              to="/preparation"
              state={{ destination }}
              variant="primary"
              className="flex-1"
            >
              Prepare my packing list
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            {destination.officialTourism && (
              <a
                href={destination.officialTourism.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-winter-blue hover:underline"
              >
                {destination.officialTourism.name}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
