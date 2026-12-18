import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, ExternalLink, MapPin, Ticket } from 'lucide-react';
import { useLanguage, useLocalizedContent } from '../context/LanguageContext';
import { EN_CATEGORY_LABELS } from '../data/translationsEn';
import { EditableText } from '../components/EditableText';
import { RedStroke } from '../components/RedStroke';
import './SubPages.css';

export function VeranstaltungDetailPage() {
  const { id } = useParams<{ id: string }>();
  const content = useLocalizedContent();
  const { isEn, t } = useLanguage();
  const events = content.chronicleEvents;
  const idx = events.findIndex((e) => e.id === id);
  const event = idx >= 0 ? events[idx] : undefined;

  useEffect(() => {
    document.title = event
      ? `${event.title} | Kinomuseum Berlin e. V.`
      : 'Veranstaltung | Kinomuseum Berlin e. V.';
  }, [event]);

  if (!event) {
    return (
      <section className="surface-ivory editorial-section">
        <div className="container">
          <h1 className="display-title" style={{ fontSize: 'var(--text-3xl)' }}>
            VERANSTALTUNG NICHT GEFUNDEN
          </h1>
          <p style={{ marginTop: '1rem', color: 'var(--kmb-muted-on-light)' }}>
            Der gesuchte Eintrag konnte in der Veranstaltungschronik nicht gefunden werden.
          </p>
          <p style={{ marginTop: '1.5rem' }}>
            <Link to="/veranstaltungen" className="kmb-btn kmb-btn--dark">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Zurück zu allen Veranstaltungen</span>
            </Link>
          </p>
        </div>
      </section>
    );
  }

  const prevEvent = idx > 0 ? events[idx - 1] : null;
  const nextEvent = idx < events.length - 1 ? events[idx + 1] : null;

  return (
    <>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <p style={{ margin: '0 0 1.4rem' }}>
            <Link
              to="/veranstaltungen"
              className="archive-code"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--kmb-paper-gray)',
              }}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>{t('Alle Veranstaltungen', 'All Events')}</span>
            </Link>
          </p>

          <div style={{ marginBottom: '0.85rem' }}>
            <span className="exhibition-status" style={{ marginBottom: 0 }}>
              {isEn ? EN_CATEGORY_LABELS[event.category] || event.category : event.category}
            </span>
          </div>

          <h1 className="page-masthead__title" style={{ maxWidth: '22ch' }}>
            <EditableText path={`chronicleEvents.${idx}.title`} value={event.title} />
          </h1>

          <div style={{ marginTop: '1.25rem', width: 'clamp(110px, 16vw, 180px)' }}>
            <RedStroke variant="short" />
          </div>
        </div>
      </section>

      <section className="surface-ivory editorial-section">
        <div className="container two-col-editorial">
          {/* Left: Event Photo / Poster OR Typographic Date Block */}
          <div>
            {event.image && event.image.trim() ? (
              <figure style={{ margin: 0 }}>
                <img
                  src={event.image}
                  alt={event.imageCaption || event.title}
                  style={{
                    width: '100%',
                    display: 'block',
                    border: '1px solid var(--kmb-black)',
                    background: 'var(--kmb-black)',
                  }}
                />
                {event.imageCaption && event.imageCaption.trim() && (
                  <figcaption
                    className="archive-code"
                    style={{ marginTop: '0.75rem', color: 'var(--kmb-muted-on-light)' }}
                  >
                    {event.imageCaption}
                  </figcaption>
                )}
              </figure>
            ) : (
              <div
                className="ticket-box"
                style={{
                  background: 'var(--kmb-black)',
                  color: 'var(--kmb-ivory)',
                  borderColor: 'var(--kmb-black)',
                  padding: '2.5rem 2rem',
                }}
              >
                <div
                  className="archive-code"
                  style={{ color: 'var(--kmb-red)', marginBottom: '0.75rem' }}
                >
                  {event.category} · {event.year}
                </div>
                <div
                  className="display-title"
                  style={{ fontSize: 'var(--text-3xl)', lineHeight: 1.02, color: 'var(--kmb-ivory)' }}
                >
                  {event.dateLabel}
                </div>
                {event.timeLabel && event.timeLabel.trim() && (
                  <div
                    className="archive-code"
                    style={{ color: 'var(--kmb-paper-gray)', marginTop: '0.75rem' }}
                  >
                    {event.timeLabel}
                  </div>
                )}
                <div
                  style={{
                    marginTop: '1.75rem',
                    paddingTop: '1.25rem',
                    borderTop: '1px solid rgba(240, 237, 228, 0.2)',
                    fontSize: '0.92rem',
                    color: 'var(--kmb-paper-gray)',
                  }}
                >
                  {event.location}
                  {event.city && event.city.trim() ? ` · ${event.city}` : ''}
                </div>
              </div>
            )}
          </div>

          {/* Right: Structured Metadata + Full Editorial Text */}
          <div>
            <div className="ticket-box" style={{ marginBottom: '2rem' }}>
              <dl style={{ margin: 0, display: 'grid', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <Calendar size={17} style={{ color: 'var(--kmb-red)', marginTop: '0.2rem', flexShrink: 0 }} aria-hidden="true" />
                  <div>
                    <dt className="cond-label" style={{ color: 'var(--kmb-red)' }}>
                      Datum
                    </dt>
                    <dd style={{ margin: '0.15rem 0 0', fontWeight: 700 }}>
                      <EditableText path={`chronicleEvents.${idx}.dateLabel`} value={event.dateLabel} />
                    </dd>
                  </div>
                </div>

                {event.timeLabel && event.timeLabel.trim() && (
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <Clock size={17} style={{ color: 'var(--kmb-red)', marginTop: '0.2rem', flexShrink: 0 }} aria-hidden="true" />
                    <div>
                      <dt className="cond-label" style={{ color: 'var(--kmb-red)' }}>
                        Uhrzeit
                      </dt>
                      <dd style={{ margin: '0.15rem 0 0' }}>
                        <EditableText path={`chronicleEvents.${idx}.timeLabel`} value={event.timeLabel} />
                      </dd>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <MapPin size={17} style={{ color: 'var(--kmb-red)', marginTop: '0.2rem', flexShrink: 0 }} aria-hidden="true" />
                  <div>
                    <dt className="cond-label" style={{ color: 'var(--kmb-red)' }}>
                      Veranstaltungsort
                    </dt>
                    <dd style={{ margin: '0.15rem 0 0' }}>
                      <EditableText path={`chronicleEvents.${idx}.location`} value={event.location} />
                      {event.city && event.city.trim() && (
                        <>
                          {' · '}
                          <EditableText path={`chronicleEvents.${idx}.city`} value={event.city} />
                        </>
                      )}
                    </dd>
                  </div>
                </div>

                {event.admission && event.admission.trim() && (
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <Ticket size={17} style={{ color: 'var(--kmb-red)', marginTop: '0.2rem', flexShrink: 0 }} aria-hidden="true" />
                    <div>
                      <dt className="cond-label" style={{ color: 'var(--kmb-red)' }}>
                        Eintritt / Hinweis
                      </dt>
                      <dd style={{ margin: '0.15rem 0 0' }}>
                        <EditableText path={`chronicleEvents.${idx}.admission`} value={event.admission} />
                      </dd>
                    </div>
                  </div>
                )}
              </dl>
            </div>

            {event.description && event.description.trim() && (
              <div style={{ marginBottom: '1.5rem' }}>
                <EditableText
                  as="p"
                  multiline
                  path={`chronicleEvents.${idx}.description`}
                  value={event.description}
                  style={{ fontSize: '1.08rem', lineHeight: 1.72, margin: 0 }}
                />
              </div>
            )}

            {event.details && event.details.trim() && (
              <div style={{ marginBottom: '2rem', color: 'var(--kmb-muted-on-light)' }}>
                <EditableText
                  as="div"
                  multiline
                  path={`chronicleEvents.${idx}.details`}
                  value={event.details}
                  style={{ lineHeight: 1.75 }}
                />
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginTop: '2rem' }}>
              {event.linkUrl && event.linkUrl.trim() && (
                <a
                  href={event.linkUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kmb-btn kmb-btn--red"
                >
                  <span>{event.linkLabel?.trim() || 'Mehr erfahren / Tickets'}</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              )}
              <Link to="/besuch" className="kmb-btn kmb-btn--dark">
                <span>{t('Fragen & Anmeldung', 'Questions & Registration')}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Previous / Next Event Navigation */}
        {(prevEvent || nextEvent) && (
          <div className="container" style={{ marginTop: '4rem' }}>
            <div
              style={{
                borderTop: '2px solid var(--kmb-black)',
                paddingTop: '1.75rem',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: '1.5rem',
              }}
            >
              <div>
                {prevEvent && (
                  <Link to={`/veranstaltungen/${prevEvent.id}`} className="kmb-btn kmb-btn--dark">
                    <ArrowLeft size={15} aria-hidden="true" />
                    <span>{prevEvent.dateLabel}</span>
                  </Link>
                )}
              </div>
              <div>
                {nextEvent && (
                  <Link to={`/veranstaltungen/${nextEvent.id}`} className="kmb-btn kmb-btn--dark">
                    <span>{nextEvent.dateLabel}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
