import { ArrowRight, CloudSnow, ShieldCheck, Snowflake } from 'lucide-react';
import Button from '../Button';

export default function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-navy/80 via-navy/65 to-winter-blue/70 border-b border-white/15 text-ink-light">
      {/* Subtle decorative winter SVG/CSS shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 bottom-0 h-56 w-56 rounded-full bg-ice-blue/10 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="pointer-events-none absolute right-8 top-8 hidden sm:block h-28 w-28 text-cyan/15"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <line x1="60" y1="8" x2="60" y2="112" />
        <line x1="8" y1="60" x2="112" y2="60" />
        <line x1="23" y1="23" x2="97" y2="97" />
        <line x1="97" y1="23" x2="23" y2="97" />
        <circle cx="60" cy="60" r="14" />
      </svg>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-cyan">
            <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
            Built for Indian Winters
          </span>

          <h1 className="mt-4 text-3xl sm:text-5xl font-bold tracking-tight text-ink-light">
            WinterWise AI
          </h1>
          <p className="mt-2 text-lg sm:text-xl font-medium text-cyan">
            Your Intelligent Winter Companion
          </p>
          <p className="mt-4 text-sm sm:text-base text-ice-blue/90 leading-relaxed">
            Track live winter conditions from Himalayan valleys to coastal cities
            across India, with clear cold guidance and seasonal planning in one
            place.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/weather" variant="cyan" size="lg">
              <CloudSnow className="h-5 w-5" aria-hidden="true" />
              Explore Weather
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              to="/preparation"
              variant="outline"
              size="lg"
              className="border-white/30 bg-white/10 text-ink-light hover:bg-white/20"
            >
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              Winter Preparation
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
