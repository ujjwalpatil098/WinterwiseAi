import { Info } from 'lucide-react';
import { buildWinterImpactSummary } from '../../utils/weatherHelpers';
import Card from '../Card';

export default function WinterImpactSummaryCard({ weather }) {
  const sentences = buildWinterImpactSummary(weather);

  return (
    <Card>
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-ice-blue text-winter-blue">
          <Info className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-ink">Winter Impact Summary</h2>
          <p className="text-xs text-ink-muted">
            Rule-based outlook from current and 24-hour forecast data
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm sm:text-base text-ink leading-relaxed">
        {sentences.join(' ')}
      </p>
    </Card>
  );
}
