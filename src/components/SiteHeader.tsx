import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useLanguage, useLocalizedContent } from '../context/LanguageContext';
import './SiteHeader.css';

const NAV_ITEMS = [
  { to: '/museum', de: 'Museum', en: 'Museum' },
  { to: '/sammlung', de: 'Sammlung', en: 'Collection' },
  { to: '/ausstellung', de: 'Ausstellung', en: 'Exhibitions' },
  { to: '/veranstaltungen', de: 'Veranstaltungen', en: 'Events' },
  { to: '/kinogeschichte', de: 'Kinogeschichte', en: 'Cinema History' },
  { to: '/verein', de: 'Verein', en: 'Association' },
];

export function SiteHeader() {
  const content = useLocalizedContent();
  const { lang, setLang, t } = useLanguage();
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

  const langSwitcher = (
    <div className="site-lang" role="group" aria-label={t('Sprache wählen', 'Select language')}>
      <button
        type="button"
        className={`site-lang__btn ${lang === 'de' ? 'site-lang__btn--active' : ''}`}
        aria-pressed={lang === 'de'}
        onClick={() => setLang('de')}
      >
        DE
      </button>
      <span className="site-lang__sep" aria-hidden="true">
        /
      </span>
      <button
        type="button"
        className={`site-lang__btn ${lang === 'en' ? 'site-lang__btn--active' : ''}`}
        aria-pressed={lang === 'en'}
        onClick={() => setLang('en')}
      >
        EN
      </button>
    </div>
  );

  return (
    <header className="site-header" role="banner">
      <div className="container site-header__inner">
        <Link
          to="/"
          className="site-header__brand"
          aria-label={t('Kinomuseum Berlin e. V. – Startseite', 'Kinomuseum Berlin e. V. – Home')}
        >
          <span className="site-header__logo-wrap">
            <img
              src="/images/logo-original.jpg"
              alt={t(
                'Originales Vereinslogo Kinomuseum Berlin e. V.',
                'Original Kinomuseum Berlin e. V. logo',
              )}
              className="site-header__logo"
              width={64}
              height={46}
            />
          </span>
        </Link>

        <nav className="site-nav" aria-label={t('Hauptnavigation', 'Main navigation')}>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `site-nav__link ${isActive ? 'site-nav__link--active' : ''}`
              }
            >
              {t(item.de, item.en)}
            </NavLink>
          ))}
          <NavLink
            to="/besuch"
            className={({ isActive }) =>
              `site-nav__visit ${isActive ? 'site-nav__visit--active' : ''}`
            }
          >
            {t('Besuch', 'Visit')}
          </NavLink>
          {langSwitcher}
        </nav>

        <div className="site-header__mobile-actions">
          {langSwitcher}
          <button
            type="button"
            className="site-header__toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            <span>{menuOpen ? t('Schließen', 'Close') : t('Menü', 'Menu')}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="mobile-menu"
          role="dialog"
          aria-label={t('Mobiles Menü', 'Mobile menu')}
        >
          <ul className="mobile-menu__list">
            <li className="mobile-menu__item">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `mobile-menu__link ${isActive ? 'mobile-menu__link--active' : ''}`
                }
              >
                <span>{t('Start', 'Home')}</span>
                <span className="mobile-menu__index">00</span>
              </NavLink>
            </li>
            {[...NAV_ITEMS, { to: '/besuch', de: 'Besuch', en: 'Visit' }].map((item, idx) => (
              <li key={item.to} className="mobile-menu__item">
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `mobile-menu__link ${isActive ? 'mobile-menu__link--active' : ''}`
                  }
                >
                  <span>{t(item.de, item.en)}</span>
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
