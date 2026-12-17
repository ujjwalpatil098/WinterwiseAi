import { CloudOff, MapPin, RefreshCw } from 'lucide-react';
import { formatMetric, getWeatherInfo } from '../../utils/weatherHelpers';
import Button from '../Button';
import Card from '../Card';
import WeatherIcon from './WeatherIcon';

export default function WinterAcrossIndia({
  items,
  loading,
  error,
  onRetry,
  onSelectCity,
  selectedCityName,
}) {
  return (
    <section aria-labelledby="winter-across-india-heading" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h2
            id="winter-across-india-heading"
            className="text-xl sm:text-2xl font-bold text-ink-light"
          >
            Winter across India
          </h2>
          <p className="text-sm text-ice-blue">
            Select any city to view its full forecast, hourly outlook, and cold advisory.
          </p>
        </div>
      </div>

      {loading && (
        <Card>
          <div className="flex items-center gap-3 text-ink-muted" role="status">
            <RefreshCw
              className="h-5 w-5 animate-spin text-winter-blue"
              aria-hidden="true"
            />
            <span className="text-sm font-medium">
              Loading live winter conditions across India...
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

      {!loading && !error && items && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item) => {
            const condition = getWeatherInfo(item.weatherCode);
            const isSelected =
              selectedCityName?.toLowerCase() === item.city.name.toLowerCase();

            return (
              <button
                key={item.city.id}
                type="button"
                onClick={() => onSelectCity(item.city)}
                aria-pressed={isSelected}
                className={`text-left rounded-2xl border p-5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue cursor-pointer ${
                  isSelected
                    ? 'border-winter-blue bg-ice-blue/40 shadow-md'
                    : 'border-frost-gray bg-white shadow-sm hover:shadow-md hover:border-winter-blue/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-winter-blue"
                        aria-hidden="true"
                      />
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

                <div className="mt-2 text-xs font-medium text-navy">
                  {condition.label}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
