import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { useLanguage, useLocalizedContent } from '../context/LanguageContext';
import './SiteFooter.css';

export function SiteFooter() {
  const content = useLocalizedContent();
  const { t } = useLanguage();
  const VEREIN_INFO = content.vereinInfo;
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <img
              src="/images/logo-original.jpg"
              alt={t(
                'Originales Vereinslogo Kinomuseum Berlin e. V.',
                'Original Kinomuseum Berlin e. V. logo',
              )}
              className="site-footer__logo"
              width={80}
              height={58}
              loading="lazy"
            />
            <p className="site-footer__org">{VEREIN_INFO.name}</p>
            <p className="site-footer__desc">
              {t(
                `${VEREIN_INFO.legal.nonProfitStatus} (seit ${VEREIN_INFO.foundedYear}). Bewahrung und Vermittlung analoger Kinotechnik, historischer Filmformate (8–70 mm), Filmplakate und Berliner Filmtheatergeschichte.`,
                `${VEREIN_INFO.legal.nonProfitStatus} (since ${VEREIN_INFO.foundedYear}). Preserving and sharing analog cinema technology, historical film formats (8–70 mm), movie posters, and Berlin cinema history.`,
              )}
            </p>
            <div className="site-footer__socials">
              <a
                href={VEREIN_INFO.contact.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="kmb-btn kmb-btn--light"
              >
                <span>Facebook</span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
              <a
                href={VEREIN_INFO.contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="kmb-btn kmb-btn--light"
              >
                <span>Instagram</span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
              {VEREIN_INFO.contact.letterboxd && VEREIN_INFO.contact.letterboxd.trim() && (
                <a
                  href={VEREIN_INFO.contact.letterboxd}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kmb-btn kmb-btn--light"
                >
                  <span>Letterboxd</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h2 className="site-footer__heading">Navigation</h2>
            <ul className="site-footer__list">
              <li>
                <Link to="/museum" className="site-footer__link">
                  {t('Das Museum', 'The Museum')}
                </Link>
              </li>
              <li>
                <Link to="/sammlung" className="site-footer__link">
                  {t('Historische Sammlung', 'Historical Collection')}
                </Link>
              </li>
              <li>
                <Link to="/ausstellung" className="site-footer__link">
                  {t('Ausstellungen', 'Exhibitions')}
                </Link>
              </li>
              <li>
                <Link to="/veranstaltungen" className="site-footer__link">
                  {t('Veranstaltungen & Chronik', 'Events & Chronicle')}
                </Link>
              </li>
              <li>
                <Link to="/kinogeschichte" className="site-footer__link">
                  {t('Berliner Kinogeschichte', 'Berlin Cinema History')}
                </Link>
              </li>
              <li>
                <Link to="/verein" className="site-footer__link">
                  {t('Verein & Mitgliedschaft', 'Association & Membership')}
                </Link>
              </li>
              <li>
                <Link to="/besuch" className="site-footer__link">
                  {t('Besuch & Kontakt', 'Visit & Contact')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="site-footer__heading">{t('Ausstellung', 'Exhibition')}</h2>
            <address className="site-footer__address">
              <div>
                <strong>{VEREIN_INFO.exhibitionLocation.venue}</strong>
                {VEREIN_INFO.exhibitionLocation.floor}
                <br />
                {VEREIN_INFO.exhibitionLocation.street}
                <br />
                {VEREIN_INFO.exhibitionLocation.zipCity}
              </div>
              <div>
                <strong>{t('Öffnungszeiten', 'Opening Hours')}</strong>
                {VEREIN_INFO.exhibitionLocation.hoursNote}
                <br />
                {VEREIN_INFO.exhibitionLocation.admission}
              </div>
            </address>
          </div>

          <div>
            <h2 className="site-footer__heading">{t('Kontakt & Post', 'Contact & Mail')}</h2>
            <address className="site-footer__address">
              <div>
                <strong>{t('Postanschrift', 'Postal Address')}</strong>
                {VEREIN_INFO.postalAddress.line1}
                <br />
                {VEREIN_INFO.postalAddress.street}
                <br />
                {VEREIN_INFO.postalAddress.zipCity}
              </div>
              <div>
                <strong>{t('Direktkontakt', 'Direct Contact')}</strong>
                <a href={`mailto:${VEREIN_INFO.contact.email}`} className="site-footer__link">
                  {VEREIN_INFO.contact.email}
                </a>
                <br />
                <a href={VEREIN_INFO.contact.phoneHref} className="site-footer__link">
                  {t('Tel.', 'Phone')} {VEREIN_INFO.contact.phone}
                </a>
              </div>
            </address>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>
            © {VEREIN_INFO.name} · {t('Vereinsregister', 'Registry')}{' '}
            {VEREIN_INFO.legal.registerNumber} ({VEREIN_INFO.legal.registerCourt})
          </span>
          <div className="site-footer__legal">
            <Link to="/impressum">{t('Impressum & Bildnachweise', 'Legal Notice & Credits')}</Link>
            <Link to="/datenschutz">{t('Datenschutz', 'Privacy Policy')}</Link>
            <span className="site-footer__credit">
              {t('Entwickelt von', 'Developed by')}{' '}
              <a href="https://karljohann.com/" target="_blank" rel="noopener noreferrer">
                Karl Johann
              </a>
            </span>
          </div>
        </div>
      </div>

      <div className="site-footer__wordmark" aria-hidden="true">
        <span className="site-footer__wordmark-text">KINOMUSEUM BERLIN</span>
      </div>
    </footer>
  );
}
