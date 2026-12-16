import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import './SiteHeader.css';

const NAV_ITEMS = [
  { to: '/museum', label: 'Museum' },
  { to: '/sammlung', label: 'Sammlung' },
  { to: '/ausstellung', label: 'Ausstellung' },
  { to: '/veranstaltungen', label: 'Veranstaltungen' },
  { to: '/kinogeschichte', label: 'Kinogeschichte' },
  { to: '/verein', label: 'Verein' },
];

export function SiteHeader() {
  const { content } = useSiteContent();
  const VEREIN_INFO = content.vereinInfo;
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="site-header" role="banner">
      <div className="container site-header__inner">
        <Link
          to="/"
          className="site-header__brand"
          aria-label="Kinomuseum Berlin e. V. – Startseite"
        >
          <span className="site-header__logo-wrap">
            <img
              src="/images/logo-original.jpg"
              alt="Originales Vereinslogo Kinomuseum Berlin e. V."
              className="site-header__logo"
              width={64}
              height={46}
            />
          </span>
        </Link>

        <nav className="site-nav" aria-label="Hauptnavigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `site-nav__link ${isActive ? 'site-nav__link--active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to="/besuch"
            className={({ isActive }) =>
              `site-nav__visit ${isActive ? 'site-nav__visit--active' : ''}`
            }
          >
            Besuch
          </NavLink>
        </nav>

        <button
          type="button"
          className="site-header__toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          <span>{menuOpen ? 'Schließen' : 'Menü'}</span>
        </button>
      </div>

      {menuOpen && (
        <div id="mobile-navigation" className="mobile-menu" role="dialog" aria-label="Mobiles Menü">
          <ul className="mobile-menu__list">
            <li className="mobile-menu__item">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `mobile-menu__link ${isActive ? 'mobile-menu__link--active' : ''}`
                }
              >
                <span>Start</span>
                <span className="mobile-menu__index">00</span>
              </NavLink>
            </li>
            {[...NAV_ITEMS, { to: '/besuch', label: 'Besuch' }].map((item, idx) => (
              <li key={item.to} className="mobile-menu__item">
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `mobile-menu__link ${isActive ? 'mobile-menu__link--active' : ''}`
                  }
                >
                  <span>{item.label}</span>
                  <span className="mobile-menu__index">{String(idx + 1).padStart(2, '0')}</span>
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="mobile-menu__meta">
            <strong>
              {VEREIN_INFO.exhibitionLocation.venue} · {VEREIN_INFO.exhibitionLocation.floor}
            </strong>
            <span>
              {VEREIN_INFO.exhibitionLocation.street}, {VEREIN_INFO.exhibitionLocation.zipCity}
            </span>
            <span>
              {VEREIN_INFO.exhibitionLocation.hoursNote} · {VEREIN_INFO.exhibitionLocation.admission}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
