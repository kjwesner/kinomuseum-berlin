import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import './SiteFooter.css';

export function SiteFooter() {
  const { content } = useSiteContent();
  const VEREIN_INFO = content.vereinInfo;
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container">
        <div className="site-footer__grid">
          <div>
            <img
              src="/images/logo-original.jpg"
              alt="Originales Vereinslogo Kinomuseum Berlin e. V."
              className="site-footer__logo"
              width={80}
              height={58}
              loading="lazy"
            />
            <p className="site-footer__org">{VEREIN_INFO.name}</p>
            <p className="site-footer__desc">
              {VEREIN_INFO.legal.nonProfitStatus} (seit {VEREIN_INFO.foundedYear}). Bewahrung und
              Vermittlung analoger Kinotechnik, historischer Filmformate (8–70 mm), Filmplakate und
              Berliner Filmtheatergeschichte.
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
                  Das Museum
                </Link>
              </li>
              <li>
                <Link to="/sammlung" className="site-footer__link">
                  Historische Sammlung
                </Link>
              </li>
              <li>
                <Link to="/ausstellung" className="site-footer__link">
                  Ausstellungen
                </Link>
              </li>
              <li>
                <Link to="/veranstaltungen" className="site-footer__link">
                  Veranstaltungen & Chronik
                </Link>
              </li>
              <li>
                <Link to="/kinogeschichte" className="site-footer__link">
                  Berliner Kinogeschichte
                </Link>
              </li>
              <li>
                <Link to="/verein" className="site-footer__link">
                  Verein & Mitgliedschaft
                </Link>
              </li>
              <li>
                <Link to="/besuch" className="site-footer__link">
                  Besuch & Kontakt
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="site-footer__heading">Ausstellung</h2>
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
                <strong>Öffnungszeiten</strong>
                {VEREIN_INFO.exhibitionLocation.hoursNote}
                <br />
                {VEREIN_INFO.exhibitionLocation.admission}
              </div>
            </address>
          </div>

          <div>
            <h2 className="site-footer__heading">Kontakt & Post</h2>
            <address className="site-footer__address">
              <div>
                <strong>Postanschrift</strong>
                {VEREIN_INFO.postalAddress.line1}
                <br />
                {VEREIN_INFO.postalAddress.street}
                <br />
                {VEREIN_INFO.postalAddress.zipCity}
              </div>
              <div>
                <strong>Direktkontakt</strong>
                <a href={`mailto:${VEREIN_INFO.contact.email}`} className="site-footer__link">
                  {VEREIN_INFO.contact.email}
                </a>
                <br />
                <a href={VEREIN_INFO.contact.phoneHref} className="site-footer__link">
                  Tel. {VEREIN_INFO.contact.phone}
                </a>
              </div>
            </address>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>
            © {VEREIN_INFO.name} · Vereinsregister {VEREIN_INFO.legal.registerNumber} (
            {VEREIN_INFO.legal.registerCourt})
          </span>
          <div className="site-footer__legal">
            <Link to="/impressum">Impressum & Bildnachweise</Link>
            <Link to="/datenschutz">Datenschutz</Link>
            <span className="site-footer__credit">
              Entwickelt von{' '}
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
