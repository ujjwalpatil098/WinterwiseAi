function SvgFrame({ children, alt, className = 'w-10 h-10' }) {
  const a11yProps = alt
    ? { role: 'img', 'aria-label': alt }
    : { 'aria-hidden': 'true' };

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...a11yProps}
    >
      <rect width="64" height="64" rx="16" fill="#DCEEFF" />
      {children}
    </svg>
  );
}

const ILLUSTRATION_COMPONENTS = {
  thermal: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path
        d="M22 16L12 24L17 31L22 27V48H42V27L47 31L52 24L42 16L36 19C34 20 30 20 28 19L22 16Z"
        fill="#FFFFFF"
        stroke="#0B1F33"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M26 26H38M26 33H38" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
    </SvgFrame>
  ),
  sweater: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path
        d="M21 15L11 25L16 32L21 28V49H43V28L48 32L53 25L43 15H21Z"
        fill="#38BDF8"
        stroke="#0B1F33"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M21 34H43M21 40H43" stroke="#0B1F33" strokeWidth="2" strokeDasharray="3 3" />
    </SvgFrame>
  ),
  jacket: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path
        d="M22 14L11 24L16 33L21 29V50H43V29L48 33L53 24L42 14H22Z"
        fill="#2563EB"
        stroke="#0B1F33"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <line x1="32" y1="14" x2="32" y2="50" stroke="#FFFFFF" strokeWidth="2.2" />
      <path d="M24 34H29M35 34H40" stroke="#DCEEFF" strokeWidth="2" strokeLinecap="round" />
    </SvgFrame>
  ),
  socks: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path
        d="M23 14H35V34L44 41C47 43 47 48 43 50C39 52 34 50 31 47L23 40V14Z"
        fill="#F59E0B"
        stroke="#0B1F33"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M23 20H35" stroke="#FFFFFF" strokeWidth="2.4" />
      <path d="M23 25H35" stroke="#0B1F33" strokeWidth="1.8" />
    </SvgFrame>
  ),
  gloves: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path
        d="M22 25C22 18 27 13 33 13C39 13 44 18 44 25V29H22V25Z"
        fill="#2563EB"
        stroke="#0B1F33"
        strokeWidth="2.2"
      />
      <rect x="20" y="28" width="26" height="6" rx="3" fill="#FFFFFF" stroke="#0B1F33" strokeWidth="2" />
      <path
        d="M22 40C22 37 25 35 28 35C31 35 34 37 34 40V49H22V40Z"
        fill="#F59E0B"
        stroke="#0B1F33"
        strokeWidth="2"
      />
      <circle cx="33" cy="11" r="3" fill="#FFFFFF" stroke="#0B1F33" strokeWidth="2" />
    </SvgFrame>
  ),
  umbrella: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path
        d="M14 33C14 23 22 16 32 16C42 16 50 23 50 33H14Z"
        fill="#2563EB"
        stroke="#0B1F33"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M32 16V45C32 48 35 50 38 48"
        stroke="#0B1F33"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="22" cy="13" r="1.5" fill="#38BDF8" />
      <circle cx="44" cy="13" r="1.5" fill="#38BDF8" />
    </SvgFrame>
  ),
  boots: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path
        d="M20 18H34V36L46 40C49 41 50 44 50 48H18V18H20Z"
        fill="#0B1F33"
        stroke="#0B1F33"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M18 45H50" stroke="#F59E0B" strokeWidth="3" />
      <path d="M23 24H31M23 29H31" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
    </SvgFrame>
  ),
  bottle: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <rect x="27" y="12" width="10" height="5" rx="2" fill="#0B1F33" />
      <rect
        x="22"
        y="18"
        width="20"
        height="33"
        rx="6"
        fill="#38BDF8"
        stroke="#0B1F33"
        strokeWidth="2.2"
      />
      <path d="M22 30H42" stroke="#FFFFFF" strokeWidth="2.2" />
      <circle cx="32" cy="39" r="3.5" fill="#FFFFFF" />
    </SvgFrame>
  ),
  skincare: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <rect x="25" y="13" width="14" height="6" rx="2" fill="#2563EB" stroke="#0B1F33" strokeWidth="2" />
      <rect
        x="20"
        y="20"
        width="24"
        height="30"
        rx="6"
        fill="#FFFFFF"
        stroke="#0B1F33"
        strokeWidth="2.2"
      />
      <path d="M32 28C32 28 27 33 27 37C27 40 29.2 42 32 42C34.8 42 37 40 37 37C37 33 32 28 32 28Z" fill="#38BDF8" />
    </SvgFrame>
  ),
  home: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path
        d="M14 31L32 15L50 31V49H14V31Z"
        fill="#FFFFFF"
        stroke="#0B1F33"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect x="26" y="34" width="12" height="15" rx="2" fill="#2563EB" stroke="#0B1F33" strokeWidth="2" />
      <path d="M11 32L32 14L53 32" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
    </SvgFrame>
  ),
  heater: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <rect
        x="16"
        y="24"
        width="32"
        height="24"
        rx="5"
        fill="#FFFFFF"
        stroke="#0B1F33"
        strokeWidth="2.2"
      />
      <path d="M24 38C24 33 28 30 28 27C31 29 33 33 33 37C34 35 36 33 36 31C39 33 40 36 40 39C40 42 36.5 44 32 44C27.5 44 24 41.5 24 38Z" fill="#F59E0B" />
      <path d="M22 17H42" stroke="#0B1F33" strokeWidth="2.2" strokeLinecap="round" />
    </SvgFrame>
  ),
  energy: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <circle cx="32" cy="27" r="10" fill="#F59E0B" stroke="#0B1F33" strokeWidth="2.2" />
      <path
        d="M32 11V14M32 40V43M16 27H19M45 27H48M21 16L23 18M41 36L43 38M43 16L41 18M23 36L21 38"
        stroke="#0B1F33"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect x="20" y="45" width="24" height="5" rx="2.5" fill="#2563EB" />
    </SvgFrame>
  ),
  exercise: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <circle cx="32" cy="17" r="5" fill="#2563EB" stroke="#0B1F33" strokeWidth="2" />
      <path
        d="M18 28L32 25L46 28M32 25V39L24 50M32 39L40 50"
        stroke="#0B1F33"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgFrame>
  ),
  food: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path
        d="M15 33H49C49 42 41.5 48 32 48C22.5 48 15 42 15 33Z"
        fill="#F59E0B"
        stroke="#0B1F33"
        strokeWidth="2.2"
      />
      <path
        d="M24 26C24 23 26 21 24 18M32 26C32 23 34 21 32 18M40 26C40 23 42 21 40 18"
        stroke="#2563EB"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </SvgFrame>
  ),
  travel: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path d="M12 46L26 22L36 36L43 27L52 46H12Z" fill="#2563EB" stroke="#0B1F33" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M22 29L26 22L30 29H22Z" fill="#FFFFFF" />
      <circle cx="44" cy="18" r="4" fill="#F59E0B" />
    </SvgFrame>
  ),
  weather: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <path
        d="M22 39H43C47 39 50 36 50 32C50 28.5 47.2 25.5 43.8 25.2C42.5 19.9 37.7 16 32 16C25.4 16 20 21.4 20 28C16.7 28.5 14 31.3 14 34.7C14 37.1 17.6 39 22 39Z"
        fill="#FFFFFF"
        stroke="#0B1F33"
        strokeWidth="2.2"
      />
      <circle cx="25" cy="46" r="2" fill="#2563EB" />
      <circle cx="33" cy="48" r="2" fill="#38BDF8" />
      <circle cx="41" cy="46" r="2" fill="#2563EB" />
    </SvgFrame>
  ),
  radar: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <circle cx="32" cy="32" r="18" fill="#0B1F33" />
      <circle cx="32" cy="32" r="12" stroke="#38BDF8" strokeWidth="1.6" />
      <circle cx="32" cy="32" r="6" stroke="#38BDF8" strokeWidth="1.6" />
      <path d="M32 32L44 20" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="32" r="2.5" fill="#FFFFFF" />
    </SvgFrame>
  ),
  assistant: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <rect x="17" y="20" width="30" height="24" rx="8" fill="#2563EB" stroke="#0B1F33" strokeWidth="2.2" />
      <circle cx="26" cy="31" r="3" fill="#FFFFFF" />
      <circle cx="38" cy="31" r="3" fill="#FFFFFF" />
      <path d="M27 38H37" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M32 13V20" stroke="#0B1F33" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="32" cy="12" r="2.5" fill="#F59E0B" />
    </SvgFrame>
  ),
  account: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <circle cx="32" cy="24" r="8" fill="#2563EB" stroke="#0B1F33" strokeWidth="2.2" />
      <path
        d="M18 48C18 40 24 35 32 35C40 35 46 40 46 48"
        fill="#FFFFFF"
        stroke="#0B1F33"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </SvgFrame>
  ),
  checklist: ({ alt, className }) => (
    <SvgFrame alt={alt} className={className}>
      <rect x="18" y="14" width="28" height="36" rx="5" fill="#FFFFFF" stroke="#0B1F33" strokeWidth="2.2" />
      <path d="M24 25L27 28L32 22" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M35 25H41M24 34H41M24 41H37" stroke="#0B1F33" strokeWidth="2" strokeLinecap="round" />
    </SvgFrame>
  ),
};

export default function WinterSvg({ iconKey, alt, className }) {
  const Component =
    ILLUSTRATION_COMPONENTS[iconKey] ?? ILLUSTRATION_COMPONENTS.checklist;
  return <Component alt={alt} className={className} />;
}
