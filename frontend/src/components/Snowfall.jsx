const FLAKES = Array.from({ length: 36 }, (_, index) => {
  const left = ((index * 31 + 5) % 96) + 2;
  const size = 3 + (index % 5) * 1.6;
  const duration = 7.5 + (index % 7) * 1.8;
  const delay = -((index * 1.3) % 14);
  const drift =
    index % 2 === 0
      ? `${16 + (index % 4) * 6}px`
      : `-${16 + (index % 4) * 6}px`;
  const mobileHidden = index >= 14;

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
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className={`winterwise-snowflake absolute -top-4 rounded-full bg-white ${
            flake.mobileHidden ? 'hidden sm:block' : ''
          }`}
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            '--snow-drift': flake.drift,
            boxShadow: '0 0 8px rgba(255, 255, 255, 0.75)',
          }}
        />
      ))}
    </div>
  );
}
