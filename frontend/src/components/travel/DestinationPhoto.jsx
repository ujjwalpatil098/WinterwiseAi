import { ExternalLink, Mountain } from 'lucide-react';

export default function DestinationPhoto({
  destination,
  className = 'h-48',
  showCredit = true,
}) {
  const { photo, name, state } = destination;

  if (!photo) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-gradient-to-br from-[#0F2744] via-[#1D4ED8] to-[#38BDF8] flex flex-col items-center justify-center text-ink-light p-4 ${className}`}
      >
        <Mountain className="h-10 w-10 text-ice-blue/80 mb-1.5" aria-hidden="true" />
        <span className="text-sm font-bold tracking-tight">{name}</span>
        <span className="text-xs text-ice-blue/80">{state}</span>
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden bg-navy ${className}`}>
      <img
        src={photo.src}
        alt={`${name}, ${state}`}
        loading="lazy"
        className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
      />
      {showCredit && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 py-1.5 text-[10px] text-white/90">
          <span>
            Photo: {photo.author} ({photo.license}) ·{' '}
          </span>
          <a
            href={photo.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-0.5 underline hover:text-cyan"
          >
            Wikimedia Commons
            <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
