import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Footer from './Footer';
import Navbar from './Navbar';
import Snowfall from './Snowfall';
import WinterNightBackground from './WinterNightBackground';

export default function Layout({ children }) {
  const location = useLocation();
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [snowEnabled, setSnowEnabled] = useState(() => !reducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => {
      setReducedMotion(event.matches);
      if (event.matches) {
        setSnowEnabled(false);
      }
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const isRadarRoute = location.pathname === '/radar';
  const showSnow = snowEnabled && !reducedMotion && !isRadarRoute;

  return (
    <div className="relative min-h-screen flex flex-col text-ink">
      <WinterNightBackground />
      <Snowfall enabled={showSnow} />
      <div className="relative z-20">
        <Navbar
          snowEnabled={snowEnabled && !reducedMotion}
          onToggleSnow={() => setSnowEnabled((prev) => !prev)}
          reducedMotion={reducedMotion}
        />
      </div>
      <main id="main-content" className="relative z-10 flex-1">
        {children}
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
