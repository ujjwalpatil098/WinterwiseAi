import { useId } from 'react';

const PALETTES = {
  girl: {
    sweaterMain: '#E11D48',
    sweaterDark: '#9F1239',
    sweaterLight: '#FB7185',
    sweaterPattern: '#FEF3C7',
    hatMain: '#2563EB',
    hatDark: '#1E40AF',
    hatTrim: '#F8FAFC',
    scarfMain: '#F59E0B',
    scarfDark: '#D97706',
    pantsMain: '#1E293B',
    pantsDark: '#0F172A',
    bootMain: '#78350F',
    bootDark: '#451A03',
    sockCuff: '#FDE68A',
  },
  boy: {
    sweaterMain: '#2563EB',
    sweaterDark: '#1E40AF',
    sweaterLight: '#60A5FA',
    sweaterPattern: '#E0F2FE',
    hatMain: '#0D9488',
    hatDark: '#115E59',
    hatTrim: '#F8FAFC',
    scarfMain: '#F59E0B',
    scarfDark: '#D97706',
    pantsMain: '#1E293B',
    pantsDark: '#0F172A',
    bootMain: '#7C2D12',
    bootDark: '#431407',
    sockCuff: '#BAE6FD',
  },
};

function Eye({ cx, cy, expression, gradId }) {
  if (expression === 'relaxed') {
    return (
      <g>
        <path
          d={`M${cx - 5.5} ${cy + 1} Q${cx} ${cy + 5} ${cx + 5.5} ${cy + 1}`}
          stroke="#1E1B18"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M${cx - 4.5} ${cy + 3.5} L${cx - 5.8} ${cy + 5} M${cx + 4.5} ${cy + 3.5} L${cx + 5.8} ${cy + 5}`}
          stroke="#1E1B18"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    );
  }

  const rY = expression === 'surprised' ? 6.6 : 5.8;
  const rX = expression === 'surprised' ? 5.6 : 5.2;

  return (
    <g>
      {/* Sclera */}
      <ellipse cx={cx} cy={cy} rx={rX} ry={rY} fill="#FFFFFF" />
      {/* Rich dark-brown iris */}
      <ellipse
        cx={cx}
        cy={cy + 0.4}
        rx={rX - 1.2}
        ry={rY - 1.2}
        fill={`url(#${gradId})`}
      />
      {/* Pupil */}
      <circle cx={cx} cy={cy + 0.6} r={expression === 'surprised' ? 2.1 : 2.3} fill="#0F0D0B" />
      {/* Big & small catchlights */}
      <circle cx={cx - 1.7} cy={cy - 1.8} r="1.7" fill="#FFFFFF" />
      <circle cx={cx + 1.5} cy={cy + 1.8} r="0.85" fill="#FFFFFF" opacity="0.9" />
      {/* Upper lash line */}
      <path
        d={`M${cx - rX} ${cy - 0.5} Q${cx} ${cy - rY - 1.5} ${cx + rX} ${cy - 0.5}`}
        stroke="#1E1B18"
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

function HandWithFingers({ x, y, flip = false, skinGradId }) {
  const dir = flip ? -1 : 1;
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Palm */}
      <ellipse
        cx={0}
        cy={0}
        rx="4.8"
        ry="4.4"
        fill={`url(#${skinGradId})`}
        stroke="#6B3A1E"
        strokeWidth="1.2"
      />
      {/* Thumb */}
      <ellipse
        cx={-3.4 * dir}
        cy={-1.6}
        rx="2"
        ry="2.6"
        transform={`rotate(${-25 * dir} ${-3.4 * dir} -1.6)`}
        fill={`url(#${skinGradId})`}
        stroke="#6B3A1E"
        strokeWidth="1"
      />
      {/* Three rounded fingers */}
      <ellipse cx={-1.5 * dir} cy={4} rx="1.35" ry="2.2" fill={`url(#${skinGradId})`} stroke="#6B3A1E" strokeWidth="0.9" />
      <ellipse cx={0.8 * dir} cy={4.3} rx="1.35" ry="2.4" fill={`url(#${skinGradId})`} stroke="#6B3A1E" strokeWidth="0.9" />
      <ellipse cx={3.1 * dir} cy={3.6} rx="1.25" ry="2" fill={`url(#${skinGradId})`} stroke="#6B3A1E" strokeWidth="0.9" />
    </g>
  );
}

/**
 * Polished storybook Indian child character with soft 3D gradients,
 * expressive face variants, knitted sweater, pom-pom cap, scarf, socks & boots,
 * and cleanly grouped SVG parts for future animation.
 */
export default function StorybookChild({
  variant = 'girl',
  expression = 'happy',
  hat = true,
  scarf = true,
  armsUp = false,
  armWave = false,
  showShadow = true,
}) {
  const uid = useId().replace(/:/g, '');
  const p = PALETTES[variant] ?? PALETTES.girl;

  const skinGrad = `${uid}-skin`;
  const skinShade = `${uid}-skin-shade`;
  const hairGrad = `${uid}-hair`;
  const eyeGrad = `${uid}-eye`;
  const sweaterGrad = `${uid}-sweater`;
  const hatGrad = `${uid}-hat`;
  const scarfGrad = `${uid}-scarf`;
  const bootGrad = `${uid}-boot`;

  return (
    <g>
      <defs>
        <radialGradient id={skinGrad} cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F5C6A5" />
          <stop offset="65%" stopColor="#DF9F73" />
          <stop offset="100%" stopColor="#C47D50" />
        </radialGradient>
        <linearGradient id={skinShade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C47D50" />
          <stop offset="100%" stopColor="#A9643B" />
        </linearGradient>
        <radialGradient id={hairGrad} cx="35%" cy="25%" r="70%">
          <stop offset="0%" stopColor="#3B2F2F" />
          <stop offset="55%" stopColor="#1E1818" />
          <stop offset="100%" stopColor="#0F0C0C" />
        </radialGradient>
        <radialGradient id={eyeGrad} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#5C3A21" />
          <stop offset="100%" stopColor="#1C110A" />
        </radialGradient>
        <linearGradient id={sweaterGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.sweaterLight} />
          <stop offset="48%" stopColor={p.sweaterMain} />
          <stop offset="100%" stopColor={p.sweaterDark} />
        </linearGradient>
        <linearGradient id={hatGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.hatMain} />
          <stop offset="100%" stopColor={p.hatDark} />
        </linearGradient>
        <linearGradient id={scarfGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="50%" stopColor={p.scarfMain} />
          <stop offset="100%" stopColor={p.scarfDark} />
        </linearGradient>
        <linearGradient id={bootGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.bootMain} />
          <stop offset="100%" stopColor={p.bootDark} />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      {showShadow && (
        <ellipse cx="100" cy="186" rx="34" ry="7" fill="#0B1F33" opacity="0.16" />
      )}

      {/* LEGS, SOCKS & BOOTS */}
      <g data-part="legs">
        {/* Left leg */}
        <rect
          x="81"
          y="142"
          width="15"
          height="24"
          rx="7"
          fill={p.pantsMain}
          stroke={p.pantsDark}
          strokeWidth="1.5"
        />
        {/* Right leg */}
        <rect
          x="104"
          y="142"
          width="15"
          height="24"
          rx="7"
          fill={p.pantsMain}
          stroke={p.pantsDark}
          strokeWidth="1.5"
        />
        {/* Warm knitted sock cuffs */}
        <rect
          x="79.5"
          y="159"
          width="18"
          height="7"
          rx="3"
          fill={p.sockCuff}
          stroke="#0B1F33"
          strokeWidth="1.2"
        />
        <rect
          x="102.5"
          y="159"
          width="18"
          height="7"
          rx="3"
          fill={p.sockCuff}
          stroke="#0B1F33"
          strokeWidth="1.2"
        />
        {/* Winter boots */}
        <g data-part="boots">
          <path
            d="M78 164 H97 V174 C97 179 93 182 86 182 H75 C71 182 69 178 71 174 L78 164 Z"
            fill={`url(#${bootGrad})`}
            stroke="#291205"
            strokeWidth="1.5"
          />
          <rect x="70" y="179" width="27" height="4.5" rx="2.2" fill="#1E293B" />
          <path d="M77 170 Q84 168 90 170" stroke="#F8FAFC" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />

          <path
            d="M103 164 H122 L129 174 C131 178 129 182 125 182 H114 C107 182 103 179 103 174 V164 Z"
            fill={`url(#${bootGrad})`}
            stroke="#291205"
            strokeWidth="1.5"
          />
          <rect x="103" y="179" width="27" height="4.5" rx="2.2" fill="#1E293B" />
          <path d="M110 170 Q116 168 123 170" stroke="#F8FAFC" strokeWidth="1.4" strokeLinecap="round" opacity="0.45" />
        </g>
      </g>

      {/* BACK HAIR (for girl twin braids / hair behind shoulders) */}
      {variant === 'girl' && (
        <g data-part="hair-back">
          <ellipse cx="69" cy="86" rx="9" ry="12" fill={`url(#${hairGrad})`} />
          <ellipse cx="131" cy="86" rx="9" ry="12" fill={`url(#${hairGrad})`} />
          {/* Hair ties */}
          <circle cx="71" cy="79" r="3" fill="#F59E0B" stroke="#0B1F33" strokeWidth="1" />
          <circle cx="129" cy="79" r="3" fill="#F59E0B" stroke="#0B1F33" strokeWidth="1" />
        </g>
      )}

      {/* ARMS & HANDS */}
      <g data-part="arms">
        {/* Left arm */}
        <g>
          <path
            d={
              armsUp
                ? 'M78 100 C66 90 58 76 56 64'
                : 'M78 100 C66 108 60 120 59 131'
            }
            stroke={`url(#${sweaterGrad})`}
            strokeWidth="15"
            strokeLinecap="round"
            fill="none"
          />
          {/* Left cuff */}
          <ellipse
            cx={armsUp ? 56.5 : 59.5}
            cy={armsUp ? 66 : 129}
            rx="8.2"
            ry="4"
            transform={armsUp ? 'rotate(-18 56.5 66)' : 'rotate(12 59.5 129)'}
            fill={p.hatTrim}
            stroke={p.sweaterDark}
            strokeWidth="1.2"
          />
          <g data-part="hands">
            <HandWithFingers
              x={armsUp ? 55 : 58.5}
              y={armsUp ? 58 : 136}
              skinGradId={skinGrad}
            />
          </g>
        </g>

        {/* Right arm */}
        <g className={armWave ? 'ww-anim-arm' : ''}>
          <path
            d={
              armsUp
                ? 'M122 100 C134 90 142 76 144 64'
                : 'M122 100 C134 108 140 120 141 131'
            }
            stroke={`url(#${sweaterGrad})`}
            strokeWidth="15"
            strokeLinecap="round"
            fill="none"
          />
          {/* Right cuff */}
          <ellipse
            cx={armsUp ? 143.5 : 140.5}
            cy={armsUp ? 66 : 129}
            rx="8.2"
            ry="4"
            transform={armsUp ? 'rotate(18 143.5 66)' : 'rotate(-12 140.5 129)'}
            fill={p.hatTrim}
            stroke={p.sweaterDark}
            strokeWidth="1.2"
          />
          <g data-part="hands">
            <HandWithFingers
              x={armsUp ? 145 : 141.5}
              y={armsUp ? 58 : 136}
              flip
              skinGradId={skinGrad}
            />
          </g>
        </g>
      </g>

      {/* TORSO / KNITTED SWEATER */}
      <g data-part="clothes">
        <path
          d="M73 97 C73 89 84 86 100 86 C116 86 127 89 127 97 L130 137 C130 145 120 149 100 149 C80 149 70 145 70 137 Z"
          fill={`url(#${sweaterGrad})`}
          stroke={p.sweaterDark}
          strokeWidth="1.8"
        />
        {/* Soft 3D sweater highlight */}
        <ellipse cx="90" cy="112" rx="11" ry="18" fill="#FFFFFF" opacity="0.14" />
        {/* Knitted winter diamond & dot pattern */}
        <g stroke={p.sweaterPattern} strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.9">
          <path d="M80 116 L86 110 L92 116 L86 122 Z" />
          <path d="M94 116 L100 110 L106 116 L100 122 Z" />
          <path d="M108 116 L114 110 L120 116 L114 122 Z" />
          <line x1="77" y1="129" x2="123" y2="129" strokeDasharray="3 4" />
        </g>
        {/* Ribbed hem */}
        <rect
          x="70.5"
          y="139"
          width="59"
          height="9"
          rx="4.5"
          fill={p.sweaterDark}
          opacity="0.9"
        />
      </g>

      {/* SCARF */}
      {scarf && (
        <g data-part="scarf">
          {/* Hanging scarf tail */}
          <path
            d="M106 96 H120 L123 128 C123 130 121 131 119 131 H108 C106 131 105 130 105 128 Z"
            fill={`url(#${scarfGrad})`}
            stroke="#92400E"
            strokeWidth="1.4"
          />
          <line x1="108" y1="124" x2="120" y2="124" stroke="#FEF3C7" strokeWidth="2" />
          {/* Neck wrap */}
          <rect
            x="76"
            y="84"
            width="48"
            height="15"
            rx="7.5"
            fill={`url(#${scarfGrad})`}
            stroke="#92400E"
            strokeWidth="1.5"
          />
          <path d="M83 89 H115" stroke="#FEF3C7" strokeWidth="1.6" strokeLinecap="round" opacity="0.65" />
        </g>
      )}

      {/* HEAD GROUP */}
      <g data-part="head">
        {/* Neck */}
        <rect x="92" y="76" width="16" height="14" rx="6" fill={`url(#${skinShade})`} />

        {/* Ears */}
        <circle cx="66" cy="57" r="6.5" fill={`url(#${skinGrad})`} stroke="#8C5230" strokeWidth="1.2" />
        <circle cx="66" cy="57" r="3" fill="#B86B43" opacity="0.45" />
        <circle cx="134" cy="57" r="6.5" fill={`url(#${skinGrad})`} stroke="#8C5230" strokeWidth="1.2" />
        <circle cx="134" cy="57" r="3" fill="#B86B43" opacity="0.45" />

        {/* Large rounded storybook head */}
        <ellipse
          cx="100"
          cy="55"
          rx="34"
          ry="32"
          fill={`url(#${skinGrad})`}
          stroke="#8C5230"
          strokeWidth="1.6"
        />

        {/* Soft forehead highlight */}
        <ellipse cx="90" cy="39" rx="12" ry="6" fill="#FFF7ED" opacity="0.35" />

        {/* Glossy Hair (front) */}
        <g data-part="hair">
          {variant === 'girl' ? (
            <>
              <path
                d="M65 53 C64 31 80 19 100 19 C120 19 136 31 135 53 C128 38 116 33 102 36 C90 39 76 37 65 53 Z"
                fill={`url(#${hairGrad})`}
              />
              {/* Glossy hair shine */}
              <path
                d="M78 30 Q95 23 114 29"
                stroke="#78716C"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
                opacity="0.5"
              />
            </>
          ) : (
            <>
              <path
                d="M66 52 C65 30 81 19 100 19 C119 19 135 30 134 52 C127 39 118 35 108 35 C98 35 90 30 82 36 C74 40 69 44 66 52 Z"
                fill={`url(#${hairGrad})`}
              />
              <path
                d="M80 28 Q98 22 115 28"
                stroke="#78716C"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
                opacity="0.5"
              />
            </>
          )}
        </g>

        {/* Eyebrows */}
        <g data-part="eyebrows">
          <path
            d={
              expression === 'surprised'
                ? 'M78 40 Q84 35 90 39'
                : 'M78 43 Q84 39.5 90 42.5'
            }
            stroke="#1E1818"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={
              expression === 'surprised'
                ? 'M110 39 Q116 35 122 40'
                : 'M110 42.5 Q116 39.5 122 43'
            }
            stroke="#1E1818"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Eyes */}
        <g data-part="eyes">
          <Eye cx={84} cy={53} expression={expression} gradId={eyeGrad} />
          <Eye cx={116} cy={53} expression={expression} gradId={eyeGrad} />
        </g>

        {/* Rosy cheeks */}
        <ellipse cx="76" cy="63" rx="6" ry="3.6" fill="#FB7185" opacity="0.42" />
        <ellipse cx="124" cy="63" rx="6" ry="3.6" fill="#FB7185" opacity="0.42" />

        {/* Cute nose */}
        <path
          d="M98.5 59 Q100 61.5 101.5 59"
          stroke="#8C5230"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />

        {/* Mouth */}
        <g data-part="mouth">
          {expression === 'surprised' ? (
            <ellipse
              cx="100"
              cy="70"
              rx="4.6"
              ry="5.5"
              fill="#7F1D1D"
              stroke="#450A0A"
              strokeWidth="1.2"
            />
          ) : expression === 'relaxed' ? (
            <path
              d="M93 69 Q100 73.5 107 69"
              stroke="#5C2B1B"
              strokeWidth="2.1"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <>
              <path
                d="M91 67.5 Q100 77 109 67.5 Z"
                fill="#991B1B"
                stroke="#5C2B1B"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path d="M94 68.5 Q100 70 106 68.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            </>
          )}
        </g>

        {/* POM-POM WINTER CAP */}
        {hat && (
          <g data-part="hat">
            <path
              d="M65 40 C66 17 82 9 100 9 C118 9 134 17 135 40 Z"
              fill={`url(#${hatGrad})`}
              stroke={p.hatDark}
              strokeWidth="1.6"
            />
            {/* Cap ribs */}
            <path
              d="M84 13 Q80 25 79 36 M100 10 V36 M116 13 Q120 25 121 36"
              stroke="#FFFFFF"
              strokeWidth="1.4"
              opacity="0.22"
              fill="none"
            />
            {/* Fluffy white brim */}
            <rect
              x="62"
              y="35"
              width="76"
              height="11"
              rx="5.5"
              fill={p.hatTrim}
              stroke="#CBD5E1"
              strokeWidth="1.4"
            />
            {/* Fluffy pom-pom */}
            <circle cx="100" cy="8" r="7.5" fill={p.hatTrim} stroke="#CBD5E1" strokeWidth="1.4" />
            <circle cx="97.5" cy="6" r="2.2" fill="#FFFFFF" />
          </g>
        )}
      </g>
    </g>
  );
}
