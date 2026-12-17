import { ExternalLink, ShieldAlert } from 'lucide-react';
import { IMD_ADVISORY_URL } from '../../config/weatherConfig';
import { formatMetric, getColdAdvisory } from '../../utils/weatherHelpers';
import Card from '../Card';

export default function ColdAdvisoryCard({ feelsLike }) {
  const advisory = getColdAdvisory(feelsLike);

  return (
    <Card className="flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-winter-blue" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink">Cold Advisory</h2>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${advisory.badgeClass}`}
          >
            {advisory.level}
          </span>
        </div>

        <p className="mt-3 text-sm text-ink-muted">
          Based on feels-like temperature:{' '}
          <span className="font-semibold text-ink">
            {formatMetric(feelsLike, '°C')}
          </span>
        </p>

        <p className="mt-2 text-sm text-ink leading-relaxed">
          {advisory.guidance}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-frost-gray flex flex-col gap-2">
        <p className="text-xs font-medium text-ink-muted">
          WinterWise guidance, not an official warning.
        </p>
        <a
          href={IMD_ADVISORY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-winter-blue hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue rounded"
        >
          Check official IMD weather warnings
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </Card>
  );
}
