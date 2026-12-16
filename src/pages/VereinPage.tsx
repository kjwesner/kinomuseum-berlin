import { useEffect } from 'react';
import { Download, ExternalLink } from 'lucide-react';
import { RedStroke } from '../components/RedStroke';
import { FilmstripDivider } from '../components/FilmstripDivider';
import { useSiteContent } from '../context/SiteContentContext';
import './SubPages.css';

export function VereinPage() {
  const { content } = useSiteContent();
  const MEMBERSHIP_BENEFITS = content.membershipBenefits;
  const VEREIN_INFO = content.vereinInfo;
  useEffect(() => {
    document.title = 'Der Verein & Mitgliedschaft | Kinomuseum Berlin e. V.';
  }, []);

  return (
    <>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <div className="page-masthead__eyebrow">
            <span className="page-masthead__eyebrow-rule" aria-hidden="true" />
            <span className="archive-code">
              {VEREIN_INFO.legal.nonProfitStatus} · {VEREIN_INFO.legal.registerNumber}
            </span>
          </div>
          <h1 className="page-masthead__title">DER VEREIN</h1>
          <p className="page-masthead__lead">
            Mitgliedschaft, Satzungszweck, ehrenamtliche Mitwirkung und Spendenmöglichkeiten zur
            Bewahrung der analogen Kinokultur in Berlin.
          </p>
        </div>
      </section>

      {/* Satzung & Vereinszweck */}
      <section className="surface-ivory editorial-section">
        <div className="container two-col-editorial">
          <div>
            <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
              SATZUNG &amp; AUFGABE (§ 2)
            </span>
            <h2
              className="display-title"
              style={{ fontSize: 'var(--text-2xl)', margin: '0.4rem 0 1rem' }}
            >
              ZIELSETZUNG DES VEREINS
            </h2>
            <div style={{ width: '90px', marginBottom: '1.4rem' }}>
              <RedStroke variant="short" />
            </div>
            <p>
              Gemäß der Vereinssatzung (3. Fassung vom 3. Februar 2013) widmet sich das Kinomuseum
              Berlin e. V. ausschließlich und unmittelbar gemeinnützigen Zwecken: der Sammlung,
              Pflege, Erforschung, Restaurierung und öffentlichen Präsentation von
              Kinobetriebsmitteln, Projektionstechnik, Bauplänen, Filmplakaten, Filmrollen,
              Kameras und Schneidetischen.
            </p>
            <p>
              Der Verein bewahrt das Filmtheatergedächtnis Berlins von 1895 bis heute, baut eine
              Kinomuseums-Bibliothek auf und kooperiert mit Kinos, Festivals und Hochschulen –
              darunter das Centrum Panorama Varnsdorf, das Neisse-Filmfestival, Filmrausch Moabit
              e. V., das Gartenbaukino Wien, die Astor Filmlounge und die Humboldt-Universität zu
              Berlin.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '2rem' }}>
              <a
                href={VEREIN_INFO.documents.membershipFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="kmb-btn kmb-btn--red-solid"
              >
                <Download size={16} aria-hidden="true" />
                <span>Beitrittserklärung (PDF)</span>
              </a>
              <a
                href={VEREIN_INFO.documents.statutesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="kmb-btn kmb-btn--dark"
              >
                <ExternalLink size={16} aria-hidden="true" />
                <span>Vereinssatzung (PDF)</span>
              </a>
            </div>
          </div>

          <aside className="ticket-box">
            <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
              VEREINSDATEN
            </span>
            <dl style={{ margin: '1rem 0 0', display: 'grid', gap: '0.85rem', fontSize: '0.92rem' }}>
              <div>
                <dt className="archive-code" style={{ color: 'var(--kmb-muted-on-light)' }}>
                  Vereinsregister
                </dt>
                <dd style={{ margin: 0 }}>
                  {VEREIN_INFO.legal.registerCourt} · {VEREIN_INFO.legal.registerNumber}
                </dd>
              </div>
              <div>
                <dt className="archive-code" style={{ color: 'var(--kmb-muted-on-light)' }}>
                  Vorstand / Verantwortlich
                </dt>
                <dd style={{ margin: 0 }}>{VEREIN_INFO.legal.boardNote}</dd>
              </div>
              <div>
                <dt className="archive-code" style={{ color: 'var(--kmb-muted-on-light)' }}>
                  Mitgliedsbeitrag
                </dt>
                <dd style={{ margin: 0, fontWeight: 700 }}>{VEREIN_INFO.bank.annualFee}</dd>
              </div>
              <div>
                <dt className="archive-code" style={{ color: 'var(--kmb-muted-on-light)' }}>
                  Mitgliedsformen (§ 4)
                </dt>
                <dd style={{ margin: 0 }}>
                  Aktive Mitglieder (ab 14 Jahren), fördernde Mitglieder (natürliche und juristische
                  Personen), Ehrenmitglieder.
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <FilmstripDivider direction="left" />

      {/* 8 Vorteile der Mitgliedschaft */}
      <section className="surface-dark film-grain editorial-section">
        <div className="container">
          <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
            MITGLIED WERDEN · {VEREIN_INFO.bank.annualFee}
          </span>
          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-2xl)', margin: '0.4rem 0 2rem' }}
          >
            VORZÜGE EINER MITGLIEDSCHAFT
          </h2>

          <ol className="numbered-list">
            {MEMBERSHIP_BENEFITS.map((benefit, idx) => (
              <li key={idx} className="numbered-list__item">
                <span className="numbered-list__num">{String(idx + 1).padStart(2, '0')}</span>
                <span>{benefit}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Ehrenamt & Spenden */}
      <section className="surface-ivory editorial-section">
        <div className="container two-col-editorial">
          <div>
            <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
              FREIWILLIGE &amp; PRAKTIKA
            </span>
            <h2
              className="display-title"
              style={{ fontSize: 'var(--text-2xl)', margin: '0.4rem 0 1rem' }}
            >
              EHRENAMTLICHE MITARBEIT
            </h2>
            <p>
              Das Kinomuseum Berlin begrüßt ehrenamtliche Mitarbeiterinnen und Mitarbeiter – zur
              Mitgestaltung der Ausstellungen, zur Aufsicht und Publikumskommunikation, zur
              Sortierung und Erforschung von Literatur, Archivalien, Fotos und Filmtechnik sowie in
              handwerklichen und kulturorganisatorischen Bereichen.
            </p>
            <p>
              Ein Engagement kann gerne auch als fundiertes Praktikum bescheinigt werden. Schreiben
              Sie uns formlos an{' '}
              <a
                href={`mailto:${VEREIN_INFO.contact.email}`}
                style={{ textDecoration: 'underline' }}
              >
                {VEREIN_INFO.contact.email}
              </a>
              .
            </p>
          </div>

          <div className="ticket-box">
            <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
              SPENDENKONTO
            </span>
            <h3
              className="display-title"
              style={{ fontSize: 'var(--text-xl)', margin: '0.4rem 0 0.85rem' }}
            >
              KINOMUSEUM &amp; CINÉMATHÈQUE UNTERSTÜTZEN
            </h3>
            <p style={{ margin: '0 0 1.25rem', fontSize: '0.92rem', color: 'var(--kmb-muted-on-light)' }}>
              Ihre Spende erhält unser Filmerbe und ermöglicht Bildung und Kultur. Jeder Beitrag
              zählt.
            </p>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.84rem',
                lineHeight: 1.85,
                paddingTop: '1rem',
                borderTop: '1px dashed var(--kmb-rule-dark-strong)',
              }}
            >
              <div>{VEREIN_INFO.bank.holder}</div>
              <div>{VEREIN_INFO.bank.bankName}</div>
              <div>IBAN: {VEREIN_INFO.bank.iban}</div>
              <div>BIC: {VEREIN_INFO.bank.bic}</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
