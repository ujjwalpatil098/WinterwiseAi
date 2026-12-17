import { Link } from 'react-router-dom';
import { Snowflake } from 'lucide-react';
import { FOOTER_SECTIONS } from '../config/navigation';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="bg-navy text-ink-light border-t border-navy">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-winter-blue/30 text-cyan">
                <Snowflake className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight text-ink-light">
                WinterWise AI
              </span>
            </Link>
            <p className="mt-3 text-sm text-ice-blue/80 leading-relaxed max-w-xs">
              Your Intelligent Winter Companion — built for winter weather and
              seasonal living across India.
            </p>
          </div>

          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan">
                {section.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      className="text-sm text-ice-blue/80 hover:text-ink-light transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ice-blue/70">
          <p>© {CURRENT_YEAR} WinterWise AI. All rights reserved.</p>
          <p>Stage 1 Foundation — Built for Indian Winters</p>
        </div>
      </div>
    </footer>
  );
}
