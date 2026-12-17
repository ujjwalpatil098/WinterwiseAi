import { ArrowRight, CloudOff, Flame, MapPin, RefreshCw, Snowflake } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  formatMetric,
  getWeatherInfo,
  isValidNumber,
} from '../../utils/weatherHelpers';
import Button from '../Button';
import Card from '../Card';
import WeatherIcon from '../weather/WeatherIcon';

function pickColdestAndWarmest(items) {
  const valid = (items ?? []).filter((item) => isValidNumber(item.temperature));
  const sortedCold = [...valid].sort((a, b) => a.temperature - b.temperature);
  const coldest = sortedCold.slice(0, 4);
  const coldestIds = new Set(coldest.map((item) => item.city.id));
  const warmest = [...valid]
    .filter((item) => !coldestIds.has(item.city.id))
    .sort((a, b) => b.temperature - a.temperature)
    .slice(0, 2);

  return { coldest, warmest };
}

function CityHighlightCard({ item, badgeLabel, badgeClass }) {
  const condition = getWeatherInfo(item.weatherCode);

  return (
    <Link
      to="/weather"
      className="block rounded-2xl border border-frost-gray bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:border-winter-blue/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold mb-2 ${badgeClass}`}
          >
            {badgeLabel}
          </span>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-winter-blue" aria-hidden="true" />
            <h3 className="text-base font-bold text-ink truncate">
              {item.city.name}
            </h3>
          </div>
          <p className="text-xs text-ink-muted truncate mt-0.5">
            {item.city.admin1}
          </p>
        </div>

        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ice-blue text-winter-blue">
          <WeatherIcon code={item.weatherCode} className="h-5 w-5" />
        </span>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className="text-2xl font-bold text-ink">
          {formatMetric(item.temperature, '°C')}
        </span>
        <span className="text-xs font-medium text-ink-muted">
          Feels like {formatMetric(item.feelsLike, '°C')}
        </span>
      </div>

      <div className="mt-1.5 text-xs font-medium text-navy">{condition.label}</div>
    </Link>
  );
}

export default function IndiaHighlightsSection({
  items,
  loading,
  error,
  onRetry,
}) {
  const { coldest, warmest } = pickColdestAndWarmest(items);

  return (
    <section aria-labelledby="home-india-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h2 id="home-india-heading" className="text-xl sm:text-2xl font-bold text-ink-light">
            Winter across India
          </h2>
          <p className="text-sm text-ice-blue">
            Live snapshot of the 4 coldest and 2 warmest cities from our all-India network.
          </p>
        </div>
        <Button to="/weather" variant="outline" size="sm" className="bg-white/95 hover:bg-white">
          View all 13 cities
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      {loading && (
        <Card>
          <div className="flex items-center gap-3 text-ink-muted" role="status">
            <RefreshCw
              className="h-5 w-5 animate-spin text-winter-blue"
              aria-hidden="true"
            />
            <span className="text-sm font-medium">
              Loading coldest and warmest cities across India...
            </span>
          </div>
        </Card>
      )}

      {!loading && error && (
        <Card>
          <div
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            role="alert"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber text-ink">
                <CloudOff className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-bold text-ink">
                  Unable to load Winter across India
                </h3>
                <p className="mt-1 text-sm text-ink-muted">{error}</p>
              </div>
            </div>
            <Button type="button" variant="primary" onClick={onRetry}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry
            </Button>
          </div>
        </Card>
      )}

      {!loading && !error && (coldest.length > 0 || warmest.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ice-blue">
              <Snowflake className="h-3.5 w-3.5 text-cyan" aria-hidden="true" />
              4 Coldest Cities
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {coldest.map((item) => (
                <CityHighlightCard
                  key={item.city.id}
                  item={item}
                  badgeLabel="Coldest"
                  badgeClass="bg-ice-blue text-navy"
                />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ice-blue">
              <Flame className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
              2 Warmest Cities
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {warmest.map((item) => (
                <CityHighlightCard
                  key={item.city.id}
                  item={item}
                  badgeLabel="Warmest"
                  badgeClass="bg-amber text-ink"
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
