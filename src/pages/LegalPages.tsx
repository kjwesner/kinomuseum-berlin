import { useEffect } from 'react';
import { useLanguage, useLocalizedContent } from '../context/LanguageContext';
import './SubPages.css';

export function ImpressumPage() {
  const content = useLocalizedContent();
  const { t } = useLanguage();
  const VEREIN_INFO = content.vereinInfo;
  useEffect(() => {
    document.title = t(
      'Impressum & Bildnachweise | Kinomuseum Berlin e. V.',
      'Legal Notice & Credits | Kinomuseum Berlin e. V.',
    );
  }, [t]);

  return (
    <>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <h1 className="page-masthead__title">{t('IMPRESSUM', 'LEGAL NOTICE')}</h1>
          <p className="page-masthead__lead">
            Angaben gemäß § 5 DDG sowie Bildnachweise und Lizenzangaben.
          </p>
        </div>
      </section>

      <section className="surface-ivory editorial-section">
        <div className="container" style={{ maxWidth: '820px', marginInline: 'auto' }}>
          <h2 className="display-title" style={{ fontSize: 'var(--text-xl)', marginBottom: '1rem' }}>
            ANBIETER &amp; VEREINSANGABEN
          </h2>
          <p>
            <strong>{VEREIN_INFO.name}</strong>
            <br />
            Postadresse: {VEREIN_INFO.postalAddress.street}, {VEREIN_INFO.postalAddress.zipCity},{' '}
            {VEREIN_INFO.postalAddress.country}
            <br />
            Ausstellungsstandort: {VEREIN_INFO.exhibitionLocation.venue} (
            {VEREIN_INFO.exhibitionLocation.floor}), {VEREIN_INFO.exhibitionLocation.street},{' '}
            {VEREIN_INFO.exhibitionLocation.zipCity}
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--kmb-muted-on-light)' }}>
            {VEREIN_INFO.postalAddress.formAddressNote}
          </p>

          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-xl)', margin: '2.5rem 0 1rem' }}
          >
            VERTRETUNG &amp; REGISTER
          </h2>
          <p>
            Verantwortlich i. S. d. P.: {VEREIN_INFO.legal.chairperson}
            <br />
            Vereinsregister: {VEREIN_INFO.legal.registerCourt}, Registernummer{' '}
            <strong>{VEREIN_INFO.legal.registerNumber}</strong>
            <br />
            Vereins-Steuernummer: {VEREIN_INFO.legal.taxNumber}
          </p>

          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-xl)', margin: '2.5rem 0 1rem' }}
          >
            KONTAKT
          </h2>
          <p>
            Telefon: {VEREIN_INFO.contact.phone}
            <br />
            E-Mail:{' '}
            <a href={`mailto:${VEREIN_INFO.contact.email}`} style={{ textDecoration: 'underline' }}>
              {VEREIN_INFO.contact.email}
            </a>
          </p>

          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-xl)', margin: '2.5rem 0 1rem' }}
          >
            ENTWICKLUNG &amp; TECHNISCHE BETREUUNG
          </h2>
          <p>
            Diese Website wurde von <strong>Karl Johann Wesner</strong> konzipiert, gestaltet und
            entwickelt und wird weiterhin technisch betreut.
            <br />
            Website:{' '}
            <a
              href="https://karljohann.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline' }}
            >
              karljohann.com
            </a>
            <br />
            E-Mail:{' '}
            <a href="mailto:contact@karljohann.com" style={{ textDecoration: 'underline' }}>
              contact@karljohann.com
            </a>
          </p>

          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-xl)', margin: '2.5rem 0 1rem' }}
          >
            BILDNACHWEISE &amp; URHEBERRECHT
          </h2>
          <p>
            Vereinslogo, Ausstellungsfotografien, Archivtafeln und Veranstaltungsdokumentationen:
            Kinomuseum Berlin e. V. (soweit nicht gesondert ausgewiesen).
          </p>
          <p>
            Historischer 35mm-Filmprojektor auf der Startseite (Hero-Bereich):{' '}
            <em>ERNEMANN VIIIB.jpg</em>, Fotograf: 113 zehn, Wikimedia Commons, Lizenz:{' '}
            <a
              href="https://creativecommons.org/licenses/by-sa/3.0/deed.de"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline' }}
            >
              CC BY-SA 3.0
            </a>{' '}
            (farblich in Schwarz-Weiß überführt und im Bildausschnitt angepasst).
          </p>
        </div>
      </section>
    </>
  );
}

export function DatenschutzPage() {
  const content = useLocalizedContent();
  const { t } = useLanguage();
  const VEREIN_INFO = content.vereinInfo;
  useEffect(() => {
    document.title = t('Datenschutz | Kinomuseum Berlin e. V.', 'Privacy Policy | Kinomuseum Berlin e. V.');
  }, [t]);

  return (
    <>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <h1 className="page-masthead__title">{t('DATENSCHUTZ', 'PRIVACY POLICY')}</h1>
          <p className="page-masthead__lead">
            Informationen zur Verarbeitung personenbezogener Daten gemäß Datenschutz-Grundverordnung
            (DSGVO).
          </p>
        </div>
      </section>

      <section className="surface-ivory editorial-section">
        <div className="container" style={{ maxWidth: '820px', marginInline: 'auto' }}>
          <div className="notice-box" style={{ marginBottom: '2.25rem' }}>
            <strong className="cond-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
              Redaktioneller Hinweis
            </strong>
            Auf der bisherigen Website des Kinomuseum Berlin e. V. war keine eigene
            Datenschutzerklärung veröffentlicht. Diese neue Website wurde von Grund auf
            datensparsam umgesetzt: Es werden keine externen Google-Fonts-Server, keine
            Werbe-Tracker, keine Cookies zu Analysezwecken und keine eingebetteten Drittanbieter-Karten
            oder Chat-Widgets geladen. Vor Produktivbetrieb sollte diese Erklärung durch den
            Vereinsvorstand final geprüft werden.
          </div>

          <h2 className="display-title" style={{ fontSize: 'var(--text-xl)', marginBottom: '0.85rem' }}>
            1. VERANTWORTLICHE STELLE
          </h2>
          <p>
            {VEREIN_INFO.name}, {VEREIN_INFO.postalAddress.street},{' '}
            {VEREIN_INFO.postalAddress.zipCity}
            <br />
            Vertreten durch: {VEREIN_INFO.legal.chairperson}
            <br />
            E-Mail: {VEREIN_INFO.contact.email} · Telefon: {VEREIN_INFO.contact.phone}
          </p>

          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-xl)', margin: '2.25rem 0 0.85rem' }}
          >
            2. HOSTING &amp; SERVER-LOGDATEIEN
          </h2>
          <p>
            Beim Aufruf dieser statischen Website verarbeitet der Hosting-Anbieter (z. B. Cloudflare
            Pages) technisch erforderliche Zugriffsdaten (IP-Adresse, Datum und Uhrzeit des Abrufs,
            aufgerufene URL, Browsertyp), um die Auslieferung und Sicherheit der Website zu
            gewährleisten (Art. 6 Abs. 1 lit. f DSGVO).
          </p>

          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-xl)', margin: '2.25rem 0 0.85rem' }}
          >
            3. LOKALE SCHRIFTARTEN &amp; KEINE TRACKING-COOKIES
          </h2>
          <p>
            Alle verwendeten Schriftarten (Anton, Barlow Condensed, Libre Baskerville, IBM Plex
            Mono) werden lokal mit dieser Website ausgeliefert. Es erfolgt keine Verbindung zu
            externen Font-Anbietern. Es werden keine Tracking- oder Marketing-Cookies gesetzt.
          </p>

          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-xl)', margin: '2.25rem 0 0.85rem' }}
          >
            4. KONTAKTAUFNAHME PER E-MAIL
          </h2>
          <p>
            Wenn Sie uns per E-Mail kontaktieren, werden Ihre Angaben zur Bearbeitung der Anfrage
            und für eventuelle Anschlussfragen gespeichert (Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO).
          </p>

          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-xl)', margin: '2.25rem 0 0.85rem' }}
          >
            5. IHRE RECHTE
          </h2>
          <p>
            Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der
            Verarbeitung, Datenübertragbarkeit sowie Widerspruch gegen die Verarbeitung Ihrer
            personenbezogenen Daten sowie ein Beschwerderecht bei der zuständigen
            Datenschutz-Aufsichtsbehörde (Berliner Beauftragte für Datenschutz und
            Informationsfreiheit).
          </p>
        </div>
      </section>
    </>
  );
}
