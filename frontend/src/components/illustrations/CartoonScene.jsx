import { useEffect, useRef, useState } from 'react';

function DollBase({
  cx = 80,
  cy = 58,
  sweaterColor = '#2563EB',
  hat = false,
  scarf = false,
  armsUp = false,
  armWave = false,
}) {
  return (
    <g>
      {/* Legs */}
      <rect x={cx - 10} y={cy + 20} width="7" height="16" rx="3.5" fill="#1E293B" />
      <rect x={cx + 3} y={cy + 20} width="7" height="16" rx="3.5" fill="#1E293B" />
      {/* Warm socks/shoes */}
      <rect x={cx - 12} y={cy + 33} width="10" height="5" rx="2.5" fill="#F59E0B" />
      <rect x={cx + 2} y={cy + 33} width="10" height="5" rx="2.5" fill="#F59E0B" />

      {/* Torso / Sweater */}
      <rect
        x={cx - 14}
        y={cy - 2}
        width="28"
        height="24"
        rx="9"
        fill={sweaterColor}
        stroke="#0B1F33"
        strokeWidth="2"
      />

      {/* Left arm */}
      <path
        d={
          armsUp
            ? `M${cx - 13} ${cy + 4} L${cx - 24} ${cy - 12}`
            : `M${cx - 13} ${cy + 4} L${cx - 21} ${cy + 16}`
        }
        stroke={sweaterColor}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle
        cx={armsUp ? cx - 24 : cx - 21}
        cy={armsUp ? cy - 12 : cy + 16}
        r="3.5"
        fill="#FDBA74"
        stroke="#0B1F33"
        strokeWidth="1.5"
      />

      {/* Right arm */}
      <g className={armWave ? 'ww-anim-arm' : ''}>
        <path
          d={
            armsUp
              ? `M${cx + 13} ${cy + 4} L${cx + 24} ${cy - 12}`
              : `M${cx + 13} ${cy + 4} L${cx + 22} ${cy + 13}`
          }
          stroke={sweaterColor}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle
          cx={armsUp ? cx + 24 : cx + 22}
          cy={armsUp ? cy - 12 : cy + 13}
          r="3.5"
          fill="#FDBA74"
          stroke="#0B1F33"
          strokeWidth="1.5"
        />
      </g>

      {/* Scarf */}
      {scarf && (
        <g>
          <rect
            x={cx - 11}
            y={cy - 5}
            width="22"
            height="6"
            rx="3"
            fill="#F59E0B"
            stroke="#0B1F33"
            strokeWidth="1.5"
          />
          <rect
            x={cx + 3}
            y={cy - 1}
            width="6"
            height="12"
            rx="2.5"
            fill="#F59E0B"
            stroke="#0B1F33"
            strokeWidth="1.5"
          />
        </g>
      )}

      {/* Doll Head */}
      <circle
        cx={cx}
        cy={cy - 18}
        r="14"
        fill="#FED7AA"
        stroke="#0B1F33"
        strokeWidth="2"
      />
      {/* Hair */}
      <path
        d={`M${cx - 13} ${cy - 20} C${cx - 13} ${cy - 33}, ${cx + 13} ${cy - 33}, ${cx + 13} ${cy - 20} C${cx + 7} ${cy - 26}, ${cx - 7} ${cy - 26}, ${cx - 13} ${cy - 20} Z`}
        fill="#1E293B"
      />
      {/* Eyes & Smile */}
      <circle cx={cx - 5} cy={cy - 18} r="1.8" fill="#0B1F33" />
      <circle cx={cx + 5} cy={cy - 18} r="1.8" fill="#0B1F33" />
      <circle cx={cx - 8} cy={cy - 14} r="2" fill="#FB7185" opacity="0.45" />
      <circle cx={cx + 8} cy={cy - 14} r="2" fill="#FB7185" opacity="0.45" />
      <path
        d={`M${cx - 4} ${cy - 12} Q${cx} ${cy - 9} ${cx + 4} ${cy - 12}`}
        stroke="#0B1F33"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />

      {/* Winter Cap */}
      {hat && (
        <g>
          <path
            d={`M${cx - 14} ${cy - 22} C${cx - 14} ${cy - 36}, ${cx + 14} ${cy - 36}, ${cx + 14} ${cy - 22} Z`}
            fill="#2563EB"
            stroke="#0B1F33"
            strokeWidth="1.8"
          />
          <rect
            x={cx - 15}
            y={cy - 24}
            width="30"
            height="5"
            rx="2.5"
            fill="#FFFFFF"
            stroke="#0B1F33"
            strokeWidth="1.5"
          />
          <circle cx={cx} cy={cy - 36} r="3.5" fill="#F59E0B" stroke="#0B1F33" strokeWidth="1.5" />
        </g>
      )}
    </g>
  );
}

const SCENE_ALT_MAP = {
  hydration: 'Animated winter character drinking water from an insulated bottle',
  'skin-care': 'Animated winter character applying moisturizing cream',
  food: 'Animated winter character enjoying a warm bowl of steaming soup',
  exercise: 'Animated winter character doing a gentle indoor stretch',
  'cold-safety': 'Animated character dressed in warm layers, cap, and scarf',
  'heating-safety':
    'Animated safety scene showing open window ventilation, safe heater clearance, and a CO alarm',
  'life-curtains': 'Animated character drawing curtains closed at dusk',
  'life-drafts': 'Animated character checking a door seal for cold drafts',
  'life-geyser': 'Animated character checking a water heater switch safely',
  'life-layers': 'Animated character organizing a warm sweater and woollen socks',
  'life-sunlight': 'Animated character opening blinds to let midday sunlight in',
  'life-entry-mat': 'Animated character placing an umbrella and mat by the door',
  'life-humidify': 'Animated character placing a water bowl to ease dry indoor air',
  'life-raincheck': 'Animated character drying a raincoat and umbrella indoors',
  'life-warm-socks': 'Animated character putting on warm woollen socks',
};

function renderSceneBody(sceneKey) {
  switch (sceneKey) {
    case 'hydration':
      return (
        <>
          <g className="ww-anim-bob">
            <DollBase cx={74} cy={58} sweaterColor="#38BDF8" armWave />
          </g>
          <g className="ww-anim-arm">
            <rect x="95" y="54" width="12" height="22" rx="4" fill="#2563EB" stroke="#0B1F33" strokeWidth="1.8" />
            <rect x="98" y="50" width="6" height="4" rx="1.5" fill="#0B1F33" />
          </g>
        </>
      );

    case 'skin-care':
      return (
        <>
          <g className="ww-anim-bob">
            <DollBase cx={76} cy={58} sweaterColor="#38BDF8" armWave />
          </g>
          <rect x="108" y="72" width="18" height="16" rx="4" fill="#FFFFFF" stroke="#0B1F33" strokeWidth="1.8" />
          <rect x="110" y="68" width="14" height="5" rx="2" fill="#2563EB" />
          <circle cx="117" cy="80" r="3" fill="#38BDF8" />
        </>
      );

    case 'food':
      return (
        <>
          <g className="ww-anim-bob">
            <DollBase cx={74} cy={58} sweaterColor="#2563EB" />
          </g>
          <path d="M92 70H122C122 80 115 86 107 86C99 86 92 80 92 70Z" fill="#F59E0B" stroke="#0B1F33" strokeWidth="1.8" />
          <g className="ww-anim-steam" stroke="#2563EB" strokeWidth="2" strokeLinecap="round">
            <path d="M101 64C101 60 103 58 101 55" />
            <path d="M108 64C108 60 110 58 108 55" />
            <path d="M115 64C115 60 117 58 115 55" />
          </g>
        </>
      );

    case 'exercise':
      return (
        <g className="ww-anim-stretch">
          <DollBase cx={80} cy={60} sweaterColor="#2563EB" armsUp />
        </g>
      );

    case 'cold-safety':
      return (
        <g className="ww-anim-bob">
          <DollBase cx={80} cy={60} sweaterColor="#1D4ED8" hat scarf />
        </g>
      );

    case 'heating-safety':
      return (
        <>
          {/* Open window for fresh ventilation */}
          <rect x="18" y="20" width="38" height="40" rx="4" fill="#BAE6FD" stroke="#0B1F33" strokeWidth="2" />
          <line x1="37" y1="20" x2="37" y2="60" stroke="#0B1F33" strokeWidth="1.5" />
          <path d="M24 34H48" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" className="ww-anim-steam" />
          {/* Safe electric heater with clear space */}
          <rect x="108" y="64" width="34" height="24" rx="5" fill="#FFFFFF" stroke="#0B1F33" strokeWidth="2" />
          <rect x="115" y="71" width="20" height="10" rx="2" fill="#F59E0B" opacity="0.85" />
          {/* CO detector on wall */}
          <circle cx="125" cy="28" r="8" fill="#FFFFFF" stroke="#0B1F33" strokeWidth="1.8" />
          <circle cx="125" cy="28" r="3" fill="#22C55E" />
          <g className="ww-anim-bob">
            <DollBase cx={78} cy={60} sweaterColor="#2563EB" />
          </g>
        </>
      );

    case 'life-curtains':
      return (
        <>
          <rect x="26" y="18" width="54" height="46" rx="4" fill="#0B1F33" stroke="#0B1F33" strokeWidth="2" />
          <circle cx="66" cy="30" r="5" fill="#E0F2FE" />
          <rect x="26" y="18" width="26" height="46" rx="2" fill="#2563EB" className="ww-anim-curtain" />
          <g className="ww-anim-bob">
            <DollBase cx={108} cy={60} sweaterColor="#38BDF8" armWave />
          </g>
        </>
      );

    case 'life-drafts':
      return (
        <>
          <rect x="22" y="18" width="36" height="72" rx="3" fill="#FFFFFF" stroke="#0B1F33" strokeWidth="2" />
          <rect x="20" y="85" width="40" height="6" rx="3" fill="#F59E0B" stroke="#0B1F33" strokeWidth="1.5" />
          <g className="ww-anim-bob">
            <DollBase cx={96} cy={58} sweaterColor="#2563EB" armWave />
          </g>
        </>
      );

    case 'life-geyser':
      return (
        <>
          <rect x="28" y="24" width="26" height="36" rx="6" fill="#FFFFFF" stroke="#0B1F33" strokeWidth="2" />
          <circle cx="41" cy="48" r="3.5" fill="#F59E0B" />
          <g className="ww-anim-bob">
            <DollBase cx={94} cy={58} sweaterColor="#2563EB" armWave />
          </g>
        </>
      );

    case 'life-layers':
      return (
        <>
          <g className="ww-anim-bob">
            <DollBase cx={74} cy={58} sweaterColor="#2563EB" scarf />
          </g>
          <path
            d="M112 52H124V72L133 78C136 80 136 85 132 87C128 89 123 87 120 84L112 77V52Z"
            fill="#F59E0B"
            stroke="#0B1F33"
            strokeWidth="1.8"
          />
        </>
      );

    case 'life-sunlight':
      return (
        <>
          <rect x="24" y="18" width="52" height="46" rx="4" fill="#BAE6FD" stroke="#0B1F33" strokeWidth="2" />
          <circle cx="50" cy="36" r="10" fill="#F59E0B" className="ww-anim-sun" />
          <g className="ww-anim-bob">
            <DollBase cx={108} cy={60} sweaterColor="#38BDF8" armsUp />
          </g>
        </>
      );

    case 'life-entry-mat':
      return (
        <>
          <rect x="26" y="84" width="44" height="8" rx="3" fill="#2563EB" stroke="#0B1F33" strokeWidth="1.6" />
          <path d="M28 54C28 44 36 38 45 38C54 38 62 44 62 54H28Z" fill="#F59E0B" stroke="#0B1F33" strokeWidth="1.8" />
          <line x1="45" y1="54" x2="45" y2="82" stroke="#0B1F33" strokeWidth="2" />
          <g className="ww-anim-bob">
            <DollBase cx={104} cy={58} sweaterColor="#2563EB" />
          </g>
        </>
      );

    case 'life-humidify':
      return (
        <>
          <g className="ww-anim-bob">
            <DollBase cx={74} cy={58} sweaterColor="#38BDF8" />
          </g>
          <path d="M102 74H130C130 82 124 87 116 87C108 87 102 82 102 74Z" fill="#38BDF8" stroke="#0B1F33" strokeWidth="1.8" />
          <path d="M116 66C116 62 118 60 116 56" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" className="ww-anim-steam" />
        </>
      );

    case 'life-raincheck':
      return (
        <>
          <path d="M26 48C26 38 34 32 43 32C52 32 60 38 60 48H26Z" fill="#2563EB" stroke="#0B1F33" strokeWidth="1.8" />
          <line x1="43" y1="48" x2="43" y2="84" stroke="#0B1F33" strokeWidth="2" />
          <g className="ww-anim-bob">
            <DollBase cx={102} cy={58} sweaterColor="#F59E0B" />
          </g>
        </>
      );

    case 'life-warm-socks':
      return (
        <>
          <g className="ww-anim-bob">
            <DollBase cx={74} cy={58} sweaterColor="#2563EB" hat />
          </g>
          <path
            d="M110 52H122V72L131 78C134 80 134 85 130 87C126 89 121 87 118 84L110 77V52Z"
            fill="#F59E0B"
            stroke="#0B1F33"
            strokeWidth="1.8"
          />
        </>
      );

    default:
      return (
        <g className="ww-anim-bob">
          <DollBase cx={80} cy={58} sweaterColor="#2563EB" />
        </g>
      );
  }
}

export default function CartoonScene({ sceneKey, className = 'w-full h-36' }) {
  const containerRef = useRef(null);
  const [onScreen, setOnScreen] = useState(
    () => typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !containerRef.current) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setOnScreen(entry.isIntersecting);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const alt = SCENE_ALT_MAP[sceneKey] ?? 'Animated WinterWise companion scene';

  return (
    <div
      ref={containerRef}
      className={`rounded-2xl bg-gradient-to-b from-[#DCEEFF] to-[#F8FAFC] border border-frost-gray/80 overflow-hidden flex items-center justify-center ${
        onScreen ? 'ww-scene-active' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 160 104"
        className="w-full h-full max-w-[220px]"
        role="img"
        aria-label={alt}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle floor */}
        <rect x="0" y="88" width="160" height="16" fill="#E2E8F0" opacity="0.65" />
        {renderSceneBody(sceneKey)}
      </svg>
    </div>
  );
}
