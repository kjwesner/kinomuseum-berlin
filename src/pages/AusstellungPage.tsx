import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage, useLocalizedContent } from '../context/LanguageContext';
import { FilmstripDivider } from '../components/FilmstripDivider';
import { EditableText } from '../components/EditableText';
import './SubPages.css';

export function AusstellungPage() {
  const content = useLocalizedContent();
  const { t } = useLanguage();
  const EXHIBITIONS = content.exhibitions;
  const VEREIN_INFO = content.vereinInfo;
  useEffect(() => {
    document.title = 'Ausstellungen | Kinomuseum Berlin e. V.';
  }, []);

  const permanent = EXHIBITIONS[0];
  const planned = EXHIBITIONS[1];
  const archive = EXHIBITIONS.slice(2);

  return (
    <>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <h1 className="page-masthead__title">{t('AUSSTELLUNGEN', 'EXHIBITIONS')}</h1>
          <p className="page-masthead__lead">
            {t(
              'Aktuelle Dauerausstellung im ALEXA Shopping Center, laufende Ausstellungsplanungen sowie dokumentierte Ausstellungen aus der Vereinsgeschichte seit 2010.',
              'Current permanent exhibition at ALEXA Shopping Center, upcoming exhibition plans, and documented exhibitions from the association’s history since 2010.',
            )}
          </p>
        </div>
      </section>

      {/* Dauerausstellung */}
      <section className="surface-ivory editorial-section">
        <div className="container exhibition-lead-spread">
          <figure style={{ margin: 0 }}>
            <img
              src={permanent.image}
              alt={permanent.imageAlt}
              style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover' }}
            />
            <figcaption className="caption-meta">
              <span>{permanent.location}</span>
              <span>{permanent.period}</span>
            </figcaption>
          </figure>

          <div>
            <span className="exhibition-status">{permanent.status}</span>
            <h2
              className="display-title"
              style={{ fontSize: 'var(--text-2xl)', marginBottom: '1rem' }}
            >
              <EditableText path="exhibitions.0.title" value={permanent.title} />
            </h2>
            <EditableText as="p" multiline path="exhibitions.0.description" value={permanent.description} />

            <ul className="numbered-list" style={{ marginBlock: '1.5rem 2rem' }}>
              {permanent.highlights.map((h, i) => (
                <li key={i} className="numbered-list__item">
                  <span className="numbered-list__num">{String(i + 1).padStart(2, '0')}</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <div className="ticket-box">
              <strong className="cond-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
                {t('Besuchsinformationen', 'Visitor Information')}
              </strong>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.92rem' }}>
                {VEREIN_INFO.exhibitionLocation.hoursNote} ·{' '}
                <strong>{VEREIN_INFO.exhibitionLocation.admission}</strong>
              </p>
              <Link to="/besuch" className="kmb-btn kmb-btn--red-solid">
                <span>{t('Besuch planen', 'Plan your visit')}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FilmstripDivider direction="right" />

      {/* In Planung */}
      <section className="surface-dark film-grain editorial-section">
        <div className="container two-col-editorial--reverse two-col-editorial">
          <div>
            <span className="exhibition-status">{planned.status} · {planned.period}</span>
            <h2
              className="display-title"
              style={{ fontSize: 'var(--text-2xl)', marginBottom: '1rem' }}
            >
              <EditableText path="exhibitions.1.title" value={planned.title} />
            </h2>
            <EditableText
              as="p"
              multiline
              path="exhibitions.1.description"
              value={planned.description}
              style={{ color: 'var(--kmb-paper-gray)' }}
            />
            <ul className="numbered-list" style={{ marginTop: '1.5rem' }}>
              {planned.highlights.map((h, i) => (
                <li key={i} className="numbered-list__item">
                  <span className="numbered-list__num">0{i + 1}</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <figure style={{ margin: 0 }}>
            <img
              src={planned.image}
              alt={planned.imageAlt}
              style={{ width: '100%', maxHeight: '520px', objectFit: 'cover' }}
              loading="lazy"
            />
            <figcaption className="caption-meta">
              <span>{planned.imageAlt}</span>
              <span>ARCHIVTAFEL</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Ausstellungsarchiv */}
      <section className="surface-ivory editorial-section">
        <div className="container">
          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-2xl)', margin: '0 0 2.25rem' }}
          >
            {t('VERGANGENE AUSSTELLUNGEN', 'PAST EXHIBITIONS')}
          </h2>

          <div>
            {archive.map((ex, i) => {
              const exIdx = i + 2;
              return (
              <article key={ex.id} className="exhibition-archive-row">
                <img
                  src={ex.image}
                  alt={ex.imageAlt}
                  className="exhibition-archive-row__img"
                  loading="lazy"
                />
                <div>
                  <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
                    <EditableText path={`exhibitions.${exIdx}.period`} value={ex.period} /> ·{' '}
                    <EditableText path={`exhibitions.${exIdx}.location`} value={ex.location} />
                  </span>
                  <h3
                    className="display-title"
                    style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.35rem)', margin: '0.35rem 0 0.75rem' }}
                  >
                    <EditableText path={`exhibitions.${exIdx}.title`} value={ex.title} />
                  </h3>
                  <EditableText
                    as="p"
                    multiline
                    path={`exhibitions.${exIdx}.description`}
                    value={ex.description}
                    style={{ margin: 0, color: 'var(--kmb-muted-on-light)', maxWidth: '64ch' }}
                  />
                </div>
              </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
