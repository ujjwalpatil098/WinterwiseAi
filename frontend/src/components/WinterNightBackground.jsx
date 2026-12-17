export default function WinterNightBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #091728 0%, #122943 52%, #1D3E61 100%)',
      }}
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle night stars */}
        <g fill="#E0F2FE" opacity="0.65">
          <circle cx="140" cy="110" r="1.8" />
          <circle cx="290" cy="70" r="1.4" />
          <circle cx="430" cy="145" r="2" />
          <circle cx="620" cy="85" r="1.5" />
          <circle cx="790" cy="130" r="1.8" />
          <circle cx="960" cy="75" r="1.4" />
          <circle cx="1120" cy="140" r="2" />
          <circle cx="1310" cy="95" r="1.6" />
          <circle cx="210" cy="210" r="1.3" />
          <circle cx="520" cy="220" r="1.4" />
          <circle cx="880" cy="200" r="1.3" />
          <circle cx="1230" cy="215" r="1.5" />
        </g>

        {/* Soft crescent moon */}
        <g opacity="0.85">
          <circle cx="1220" cy="145" r="32" fill="#E0F2FE" />
          <circle cx="1233" cy="137" r="29" fill="#0F233A" />
        </g>

        {/* Distant snowy hill layer */}
        <path
          d="M0 640 Q260 540 540 610 T1060 590 T1440 620 L1440 900 L0 900 Z"
          fill="#173352"
        />

        {/* Mid snowy hill layer */}
        <path
          d="M0 700 Q320 620 680 690 T1440 660 L1440 900 L0 900 Z"
          fill="#214469"
        />

        {/* Foreground snow-covered slope */}
        <path
          d="M0 765 Q380 710 760 765 T1440 745 L1440 900 L0 900 Z"
          fill="#CBD5E1"
          opacity="0.22"
        />
        <path
          d="M0 785 Q380 735 760 785 T1440 765 L1440 900 L0 900 Z"
          fill="#E2E8F0"
          opacity="0.16"
        />

        {/* Pine trees (left cluster) */}
        <g fill="#0D2238">
          <polygon points="110,750 140,655 170,750" />
          <polygon points="118,715 140,635 162,715" />
          <polygon points="175,765 200,685 225,765" />
          <polygon points="181,735 200,670 219,735" />
          <polygon points="240,775 262,710 284,775" />
        </g>

        {/* Pine trees (right cluster) */}
        <g fill="#0D2238">
          <polygon points="1220,760 1248,668 1276,760" />
          <polygon points="1227,725 1248,650 1269,725" />
          <polygon points="1288,770 1320,660 1352,770" />
          <polygon points="1296,730 1320,642 1344,730" />
        </g>

        {/* Cozy house with warm lit windows */}
        <g transform="translate(1040, 682)">
          {/* Chimney */}
          <rect x="78" y="4" width="14" height="28" fill="#132A45" />
          {/* House body */}
          <rect x="14" y="34" width="92" height="54" rx="2" fill="#10243C" />
          {/* Snowy pitched roof */}
          <polygon points="4,38 60,4 116,38" fill="#E2E8F0" />
          <polygon points="10,38 60,9 110,38" fill="#1A3656" />
          {/* Warm lit windows */}
          <rect x="26" y="48" width="18" height="18" rx="2" fill="#F59E0B" />
          <rect x="28" y="50" width="14" height="14" rx="1" fill="#FDE68A" />
          <line x1="35" y1="48" x2="35" y2="66" stroke="#10243C" strokeWidth="1.5" />
          <line x1="26" y1="57" x2="44" y2="57" stroke="#10243C" strokeWidth="1.5" />

          <rect x="76" y="48" width="18" height="18" rx="2" fill="#F59E0B" />
          <rect x="78" y="50" width="14" height="14" rx="1" fill="#FDE68A" />
          <line x1="85" y1="48" x2="85" y2="66" stroke="#10243C" strokeWidth="1.5" />
          <line x1="76" y1="57" x2="94" y2="57" stroke="#10243C" strokeWidth="1.5" />

          {/* Warm door */}
          <rect x="52" y="56" width="16" height="32" rx="2" fill="#2563EB" />
          <circle cx="64" cy="72" r="1.5" fill="#FDE68A" />
        </g>
      </svg>
    </div>
  );
}
