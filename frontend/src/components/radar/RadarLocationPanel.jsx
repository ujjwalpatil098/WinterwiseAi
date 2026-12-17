import {
  CloudOff,
  CloudRain,
  MapPin,
  RefreshCw,
  Search,
  Snowflake,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import { OSM_ATTRIBUTION_URL } from '../../services/geocodingApi';
import {
  formatLocationLabel,
  formatMetric,
  getWeatherInfo,
} from '../../utils/weatherHelpers';
import Button from '../Button';
import Card from '../Card';

function formatSelectedPointTitle(point) {
  if (!point) return 'No location selected';
  if (point.name) {
    return formatLocationLabel(point);
  }
  return `Point (${point.latitude.toFixed(2)}°N, ${point.longitude.toFixed(2)}°E)`;
}

export default function RadarLocationPanel({
  selectedPoint,
  pointWeather,
  pointLoading,
  pointError,
  onRetryPoint,
  query,
  onQueryChange,
  onSearchSubmit,
  searchResults,
  searching,
  searchError,
  hasSearched,
  onSelectCity,
  onClearSearch,
}) {
  const condition = getWeatherInfo(pointWeather?.weatherCode);

  const metrics = [
    {
      label: 'Temperature',
      value: formatMetric(pointWeather?.temperature, '°C'),
      icon: Thermometer,
    },
    {
      label: 'Feels Like',
      value: formatMetric(pointWeather?.feelsLike, '°C'),
      icon: Thermometer,
    },
    {
      label: 'Rain',
      value: formatMetric(pointWeather?.rain, ' mm', 1),
      icon: CloudRain,
    },
    {
      label: 'Snowfall',
      value: formatMetric(pointWeather?.snowfall, ' cm', 1),
      icon: Snowflake,
    },
    {
      label: 'Wind',
      value: formatMetric(pointWeather?.windSpeed, ' km/h'),
      icon: Wind,
    },
  ];

  return (
    <Card padding="p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-frost-gray pb-5">
        <div>
          <div className="flex items-center gap-1.5 text-sm font-bold text-navy">
            <MapPin className="h-4 w-4 text-winter-blue shrink-0" aria-hidden="true" />
            <span>{formatSelectedPointTitle(selectedPoint)}</span>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Search an Indian village, taluka, or city, or click the map for
            point conditions.
          </p>
        </div>

        <form
          onSubmit={onSearchSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto"
          role="search"
          aria-label="Search place in India on radar"
        >
          <div className="relative flex-1 sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Village, taluka, town or city"
              aria-label="Indian village, town, or city name"
              className="w-full rounded-xl border border-frost-gray bg-snow pl-9 pr-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-winter-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-winter-blue/30"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={searching || !query.trim()}
          >
            {searching ? 'Searching...' : 'Search'}
          </Button>
        </form>
      </div>

      {searchError && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber/50 bg-amber/15 px-3.5 py-2.5 text-sm text-ink"
        >
          <span>{searchError}</span>
          <Button type="button" variant="outline" size="sm" onClick={onSearchSubmit}>
            Retry search
          </Button>
        </div>
      )}

      {hasSearched && !searching && !searchError && searchResults.length === 0 && (
        <div
          role="status"
          className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm text-ink-muted"
        >
          <span>
            No matching place found in India. Try searching its taluka or a
            nearby town.
          </span>
          <button
            type="button"
            onClick={onClearSearch}
            className="text-xs font-medium text-winter-blue hover:underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {searchResults.length > 0 && (
        <div className="mt-4 pb-4 border-b border-frost-gray">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Select a place in India
            </span>
            <button
              type="button"
              onClick={onClearSearch}
              className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Close
            </button>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {searchResults.map((place) => {
              const subtitle = [place.taluka, place.district, place.state]
                .filter(Boolean)
                .join(', ');
              return (
                <li key={place.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCity(place)}
                    className="w-full text-left rounded-xl border border-frost-gray bg-snow px-3.5 py-2 text-sm hover:border-winter-blue hover:bg-ice-blue/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue cursor-pointer"
                  >
                    <div className="font-semibold text-ink">{place.name}</div>
                    {subtitle && (
                      <div className="text-xs text-ink-muted truncate">
                        {subtitle}
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-2.5 text-[11px] text-ink-muted">
            Place search by{' '}
            <a
              href={OSM_ATTRIBUTION_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-winter-blue hover:underline"
            >
              © OpenStreetMap contributors
            </a>
          </p>
        </div>
      )}

      <div className="mt-5">
        {pointLoading && (
          <div className="flex items-center gap-2.5 text-sm text-ink-muted" role="status">
            <RefreshCw
              className="h-4 w-4 animate-spin text-winter-blue"
              aria-hidden="true"
            />
            <span>Loading point weather...</span>
          </div>
        )}

        {!pointLoading && pointError && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber/50 bg-amber/15 p-3.5 text-sm text-ink"
            role="alert"
          >
            <div className="flex items-center gap-2">
              <CloudOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{pointError}</span>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onRetryPoint}>
              Retry
            </Button>
          </div>
        )}

        {!pointLoading && !pointError && pointWeather && (
          <div className="space-y-3">
            <div className="text-xs text-ink-muted">
              Condition: <span className="font-semibold text-ink">{condition.label}</span>
              <span className="mx-2 text-frost-gray">|</span>
              <span>Weather is an area estimate and radar is regional.</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {metrics.map((metric) => {
                const MetricIcon = metric.icon;
                return (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-frost-gray bg-snow p-3"
                  >
                    <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                      <MetricIcon
                        className="h-3.5 w-3.5 text-winter-blue"
                        aria-hidden="true"
                      />
                      {metric.label}
                    </div>
                    <div className="mt-1 text-base font-bold text-ink">
                      {metric.value}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
