import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { type ChronicleEvent } from '../data/museumData';
import { useLanguage, useLocalizedContent } from '../context/LanguageContext';
import { EN_CATEGORY_LABELS } from '../data/translationsEn';
import { EditableText } from '../components/EditableText';
import './SubPages.css';

const EVENT_CATEGORIES: Array<'Alle' | ChronicleEvent['category']> = [
  'Alle',
  '70mm-Festival',
  'Vorführung',
  'Ausstellung',
  'Workshop',
  'Kooperation',
];

export function VeranstaltungenPage() {
  const content = useLocalizedContent();
  const { isEn, t } = useLanguage();
  const CHRONICLE_EVENTS = content.chronicleEvents;
  const VEREIN_INFO = content.vereinInfo;
  const [selectedCategory, setSelectedCategory] = useState<'Alle' | ChronicleEvent['category']>(
    'Alle',
  );

  useEffect(() => {
    document.title = t(
      'Veranstaltungen & Chronik | Kinomuseum Berlin e. V.',
      'Events & Chronicle | Kinomuseum Berlin e. V.',
    );
  }, [t]);

  const filteredEvents =
    selectedCategory === 'Alle'
      ? CHRONICLE_EVENTS
      : CHRONICLE_EVENTS.filter((e) => e.category === selectedCategory);

  return (
    <>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <h1 className="page-masthead__title">{t('VERANSTALTUNGEN', 'EVENTS')}</h1>
          <p className="page-masthead__lead">
            {t(
              'Aktuelle Treffen sowie die dokumentierte Veranstaltungschronik des Kinomuseum Berlin e. V. von 2010 bis 2025 – von 70mm-Festivals bis zu Workshops und Ausstellungen.',
              'Current gatherings and the documented event chronicle of Kinomuseum Berlin e. V. — from 70mm film festivals to hands-on workshops and exhibitions.',
            )}
          </p>
        </div>
      </section>

      {/* Aktuelle Termine / Zurückhaltender Leerzustand + wöchentliches Treffen */}
      <section className="surface-ivory editorial-section" style={{ paddingBottom: '2.5rem' }}>
        <div className="container">
          <div className="ticket-box" style={{ marginBottom: '3.5rem' }}>
            <h2
              className="display-title"
              style={{ fontSize: 'var(--text-2xl)', margin: '0 0 1rem' }}
            >
              {t('REGELMÄSSIGES SAMSTAGSTREFFEN', 'WEEKLY SATURDAY MEETING')}
            </h2>
            <EditableText
              as="p"
              multiline
              path="vereinInfo.exhibitionLocation.saturdayMeeting"
              value={VEREIN_INFO.exhibitionLocation.saturdayMeeting}
              style={{ margin: '0 0 1rem', maxWidth: '68ch' }}
            />
            <div className="ticket-box__stub">
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--kmb-muted-on-light)' }}>
                <strong>Hinweis zu Einzelterminen:</strong> Derzeit sind keine neuen datierten
                Sonderveranstaltungen mit festem Ticketverkauf veröffentlicht. Für aktuelle
                Ankündigungen und Voranmeldungen wenden Sie sich bitte per E-Mail an{' '}
                <a
                  href={`mailto:${VEREIN_INFO.contact.email}`}
                  style={{ textDecoration: 'underline', color: 'var(--kmb-black)' }}
                >
                  {VEREIN_INFO.contact.email}
                </a>{' '}
                oder folgen Sie der Vereinsseite auf{' '}
                <a
                  href={VEREIN_INFO.contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'underline', color: 'var(--kmb-black)' }}
                >
                  Facebook
                </a>
                .
              </p>
            </div>
          </div>

          {/* Veranstaltungschronik */}
          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-2xl)', margin: '0 0 1.75rem' }}
          >
            {t('VERANSTALTUNGS\u00ADCHRONIK', 'EVENT CHRONICLE')}
          </h2>

          <div className="filter-bar" role="group" aria-label={t('Chronik nach Kategorie filtern', 'Filter events by category')}>
            {EVENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-btn ${selectedCategory === cat ? 'filter-btn--active' : ''}`}
                aria-pressed={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
              >
                {isEn ? EN_CATEGORY_LABELS[cat] || cat : cat}
              </button>
            ))}
          </div>

          <div style={{ borderTop: '2px solid var(--kmb-black)' }}>
            {filteredEvents.map((ev) => (
              <article key={ev.id} className="chronicle-item">
                <div className="chronicle-item__grid">
                  <div>
                    <div className="chronicle-item__date">
                      <EditableText
                        path={`chronicleEvents.${CHRONICLE_EVENTS.indexOf(ev)}.dateLabel`}
                        value={ev.dateLabel}
                      />
                    </div>
                    {ev.timeLabel && ev.timeLabel.trim() && (
                      <div className="archive-code" style={{ color: 'var(--kmb-muted-on-light)', marginTop: '0.25rem' }}>
                        <EditableText
                          path={`chronicleEvents.${CHRONICLE_EVENTS.indexOf(ev)}.timeLabel`}
                          value={ev.timeLabel}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="chronicle-item__title">
                      <Link
                        to={`/veranstaltungen/${ev.id}`}
                        style={{ color: 'inherit', textDecoration: 'none' }}
                      >
                        <EditableText
                          path={`chronicleEvents.${CHRONICLE_EVENTS.indexOf(ev)}.title`}
                          value={ev.title}
                        />
                      </Link>
                    </h3>
                    <div className="archive-code" style={{ color: 'var(--kmb-red)' }}>
                      <EditableText
                        path={`chronicleEvents.${CHRONICLE_EVENTS.indexOf(ev)}.location`}
                        value={ev.location}
                      />
                      {ev.city && ev.city.trim() && (
                        <>
                          {' · '}
                          <EditableText
                            path={`chronicleEvents.${CHRONICLE_EVENTS.indexOf(ev)}.city`}
                            value={ev.city}
                          />
                        </>
                      )}
                    </div>
                    {ev.description && (
                      <EditableText
                        as="p"
                        multiline
                        path={`chronicleEvents.${CHRONICLE_EVENTS.indexOf(ev)}.description`}
                        value={ev.description}
                        className="chronicle-item__desc"
                      />
                    )}
                    <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                      <Link
                        to={`/veranstaltungen/${ev.id}`}
                        className="kmb-btn kmb-btn--dark"
                        style={{ padding: '0.5rem 1.05rem', fontSize: '0.82rem' }}
                      >
                        <span>{t('Details & Infos', 'Details & Info')}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                      {ev.linkUrl && ev.linkUrl.trim() && (
                        <a
                          href={ev.linkUrl.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="kmb-btn kmb-btn--red"
                          style={{ padding: '0.5rem 1.05rem', fontSize: '0.82rem' }}
                        >
                          <span>{ev.linkLabel?.trim() || 'Tickets / Link'}</span>
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>

                  <span className="exhibition-status" style={{ marginBottom: 0 }}>
                    {ev.category}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
