import { useState } from 'react';
import { ArrowUpDown, ChevronDown, ChevronUp, X } from 'lucide-react';
import { formatMetric, getWeatherInfo } from '../../utils/weatherHelpers';
import Button from '../Button';

export default function TravelCompareBar({
  selectedDestinations,
  weatherById,
  onRemove,
  onClear,
}) {
  const [expanded, setExpanded] = useState(false);

  if (!selectedDestinations || selectedDestinations.length === 0) return null;

  return (
    <div className="sticky bottom-3 z-30">
      <div className="rounded-2xl border border-winter-blue/40 bg-navy text-ink-light shadow-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan">
              <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
              Compare ({selectedDestinations.length}/3)
            </span>
            {selectedDestinations.map((dest) => (
              <span
                key={dest.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-ink-light"
              >
                {dest.name}
                <button
                  type="button"
                  onClick={() => onRemove(dest.id)}
                  aria-label={`Remove ${dest.name} from compare`}
                  className="hover:text-cyan cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="cyan"
              size="sm"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? (
                <>
                  Hide Compare
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </>
              ) : (
                <>
                  Compare Now
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
            <button
              type="button"
              onClick={onClear}
              className="text-xs text-ice-blue hover:text-white underline cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>

        {expanded && (
          <div className="mt-4 overflow-x-auto rounded-xl bg-white text-ink p-4">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-frost-gray text-ink-muted">
                  <th className="py-2 pr-4 font-semibold">Metric</th>
                  {selectedDestinations.map((dest) => (
                    <th key={dest.id} className="py-2 px-3 font-bold text-ink">
                      {dest.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-frost-gray">
                <tr>
                  <td className="py-2 pr-4 font-medium text-ink-muted">State / UT</td>
                  {selectedDestinations.map((dest) => (
                    <td key={dest.id} className="py-2 px-3">{dest.state}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium text-ink-muted">Live Temp</td>
                  {selectedDestinations.map((dest) => (
                    <td key={dest.id} className="py-2 px-3 font-semibold">
                      {formatMetric(weatherById[dest.id]?.temperature, '°C')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium text-ink-muted">Feels Like</td>
                  {selectedDestinations.map((dest) => (
                    <td key={dest.id} className="py-2 px-3">
                      {formatMetric(weatherById[dest.id]?.feelsLike, '°C')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium text-ink-muted">Condition</td>
                  {selectedDestinations.map((dest) => (
                    <td key={dest.id} className="py-2 px-3">
                      {getWeatherInfo(weatherById[dest.id]?.weatherCode).label}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium text-ink-muted">Best Months</td>
                  {selectedDestinations.map((dest) => (
                    <td key={dest.id} className="py-2 px-3">{dest.bestMonths}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium text-ink-muted">Ideal Trip</td>
                  {selectedDestinations.map((dest) => (
                    <td key={dest.id} className="py-2 px-3">
                      {dest.recommendedDays} days
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
