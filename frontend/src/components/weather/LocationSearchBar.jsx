import { LocateFixed, MapPin, Search, X } from 'lucide-react';
import { OSM_ATTRIBUTION_URL } from '../../services/geocodingApi';
import { formatLocationLabel } from '../../utils/weatherHelpers';
import Button from '../Button';
import Card from '../Card';

export default function LocationSearchBar({
  selectedLocation,
  isDefaultLocation,
  query,
  onQueryChange,
  onSearchSubmit,
  results,
  searching,
  searchError,
  hasSearched,
  onSelectLocation,
  onClearResults,
  onUseMyLocation,
  locating,
  locationNotice,
}) {
  return (
    <Card padding="p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
              <MapPin className="h-4 w-4 text-winter-blue" aria-hidden="true" />
              Showing weather for {formatLocationLabel(selectedLocation)}
            </span>
            {isDefaultLocation && (
              <span className="inline-flex items-center rounded-full bg-ice-blue px-2.5 py-0.5 text-xs font-medium text-navy">
                Default City
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Search any Indian village, taluka, town or city (press Enter or Search).
          </p>
        </div>

        <form
          onSubmit={onSearchSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto"
          role="search"
          aria-label="Search place in India"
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

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={searching || !query.trim()}
              className="flex-1 sm:flex-initial"
            >
              {searching ? 'Searching...' : 'Search'}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onUseMyLocation}
              disabled={locating}
              className="flex-1 sm:flex-initial"
            >
              <LocateFixed className="h-4 w-4" aria-hidden="true" />
              {locating ? 'Locating...' : 'Use my location'}
            </Button>
          </div>
        </form>
      </div>

      {locationNotice && (
        <div
          role="status"
          className="mt-3 rounded-xl border border-amber/40 bg-amber/15 px-3.5 py-2.5 text-xs sm:text-sm text-ink"
        >
          {locationNotice}
        </div>
      )}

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

      {hasSearched && !searching && !searchError && results.length === 0 && (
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
            onClick={onClearResults}
            className="text-xs font-medium text-winter-blue hover:underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {results.length > 0 && (
        <div className="mt-4 border-t border-frost-gray pt-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Select a location
            </span>
            <button
              type="button"
              onClick={onClearResults}
              aria-label="Close search results"
              className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Close
            </button>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {results.map((place) => {
              const subtitle = [place.taluka, place.district, place.state]
                .filter(Boolean)
                .join(', ');
              return (
                <li key={place.id}>
                  <button
                    type="button"
                    onClick={() => onSelectLocation(place)}
                    className="w-full text-left rounded-xl border border-frost-gray bg-snow px-3.5 py-2.5 text-sm transition-colors hover:border-winter-blue hover:bg-ice-blue/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue cursor-pointer"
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
    </Card>
  );
}
