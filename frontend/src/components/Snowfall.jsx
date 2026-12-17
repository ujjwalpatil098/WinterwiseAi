const FLAKES = Array.from({ length: 28 }, (_, index) => {
  const left = ((index * 37 + 7) % 96) + 2;
  const size = 4 + (index % 4) * 2;
  const duration = 9 + (index % 6) * 2.2;
  const delay = -((index * 1.7) % 12);
  const drift = index % 2 === 0 ? `${14 + (index % 5) * 4}px` : `-${14 + (index % 5) * 4}px`;
  const mobileHidden = index >= 12;

  return {
    id: index,
    left: `${left}%`,
    size: `${size}px`,
    duration: `${duration}s`,
    delay: `${delay}s`,
    drift,
    mobileHidden,
  };
});

export default function Snowfall({ enabled }) {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className={`winterwise-snowflake absolute top-0 rounded-full bg-white ${
            flake.mobileHidden ? 'hidden sm:block' : ''
          }`}
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            '--snow-drift': flake.drift,
            boxShadow: '0 0 6px rgba(11, 31, 51, 0.25)',
          }}
        />
      ))}
    </div>
  );
}
