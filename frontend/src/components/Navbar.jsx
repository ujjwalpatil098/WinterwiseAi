import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Snowflake, User, LogIn, LogOut, X } from 'lucide-react';
import { PRIMARY_NAV_LINKS } from '../config/navigation';
import { useAuth } from '../context/useAuth';

export default function Navbar({
  snowEnabled = true,
  onToggleSnow,
  reducedMotion = false,
}) {
  const [openPathname, setOpenPathname] = useState(null);
  const location = useLocation();
  const menuOpen = openPathname === location.pathname;
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenPathname(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const navLinkClass = ({ isActive }) =>
    `px-2 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
      isActive
        ? 'bg-ice-blue text-winter-blue font-semibold'
        : 'text-ink-muted hover:text-ink hover:bg-ice-blue/40'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-frost-gray">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ink-light"
      >
        Skip to content
      </a>

      <nav
        aria-label="Primary navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="flex h-16 items-center justify-between gap-2.5">
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-cyan shadow-sm">
              <Snowflake className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-navy">
              WinterWise AI
            </span>
          </Link>

          <div className="hidden xl:flex items-center gap-0.5">
            {PRIMARY_NAV_LINKS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden xl:flex items-center gap-2 shrink-0">
            {onToggleSnow && !reducedMotion && (
              <button
                type="button"
                onClick={onToggleSnow}
                aria-pressed={snowEnabled}
                aria-label={snowEnabled ? 'Turn snowfall off' : 'Turn snowfall on'}
                title={snowEnabled ? 'Snowfall: On' : 'Snowfall: Off'}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                  snowEnabled
                    ? 'border-winter-blue/40 bg-ice-blue text-navy'
                    : 'border-frost-gray bg-snow text-ink-muted hover:text-ink'
                }`}
              >
                <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{snowEnabled ? 'Snow On' : 'Snow Off'}</span>
              </button>
            )}
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-sm font-medium text-ink-muted hover:text-ink hover:bg-ice-blue/40 transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            ) : (
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                    isActive
                      ? 'bg-ice-blue text-winter-blue font-semibold'
                      : 'text-ink-muted hover:text-ink hover:bg-ice-blue/40'
                  }`
                }
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Login
              </NavLink>
            )}
            <NavLink
              to="/account"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                  isActive
                    ? 'bg-navy text-ink-light shadow-sm'
                    : 'bg-winter-blue text-ink-light hover:bg-winter-blue/90 shadow-sm'
                }`
              }
            >
              <User className="h-4 w-4" aria-hidden="true" />
              My Account
            </NavLink>
          </div>

          <div className="xl:hidden flex items-center gap-1.5">
            {onToggleSnow && !reducedMotion && (
              <button
                type="button"
                onClick={onToggleSnow}
                aria-pressed={snowEnabled}
                aria-label={snowEnabled ? 'Turn snowfall off' : 'Turn snowfall on'}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                  snowEnabled
                    ? 'border-winter-blue/40 bg-ice-blue text-navy'
                    : 'border-frost-gray bg-snow text-ink-muted'
                }`}
              >
                <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{snowEnabled ? 'Snow' : 'Off'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                setOpenPathname((prev) =>
                  prev === location.pathname ? null : location.pathname
                )
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex items-center justify-center rounded-xl p-2 text-ink-muted hover:bg-ice-blue/40 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue transition-colors"
            >
              {menuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div
            id="mobile-nav-menu"
            className="xl:hidden border-t border-frost-gray py-4 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {PRIMARY_NAV_LINKS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                      isActive
                        ? 'bg-ice-blue text-winter-blue font-semibold'
                        : 'text-ink-muted hover:text-ink hover:bg-ice-blue/40'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>

            <div className="pt-3 border-t border-frost-gray flex flex-col sm:flex-row gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setOpenPathname(null);
                    logout();
                  }}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-medium border border-frost-gray text-ink hover:bg-ice-blue/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue"
                >
                  Logout
                </button>
              ) : (
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                      isActive
                        ? 'bg-ice-blue text-winter-blue font-semibold'
                        : 'border border-frost-gray text-ink hover:bg-ice-blue/40'
                    }`
                  }
                >
                  Login / Sign Up
                </NavLink>
              )}
              <NavLink
                to="/account"
                className={({ isActive }) =>
                  `flex-1 text-center px-4 py-2.5 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-winter-blue ${
                    isActive
                      ? 'bg-navy text-ink-light'
                      : 'bg-winter-blue text-ink-light hover:bg-winter-blue/90'
                  }`
                }
              >
                My Account
              </NavLink>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
