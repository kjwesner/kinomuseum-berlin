import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import './SubPages.css';

export function SammlungDetailPage() {
  const { content } = useSiteContent();
  const COLLECTION_ITEMS = content.collection;
  const { id } = useParams<{ id: string }>();
  const currentIndex = COLLECTION_ITEMS.findIndex((item) => item.id === id);
  const item = currentIndex >= 0 ? COLLECTION_ITEMS[currentIndex] : COLLECTION_ITEMS[0];
  const nextItem = COLLECTION_ITEMS[(currentIndex + 1) % COLLECTION_ITEMS.length];

  useEffect(() => {
    document.title = `${item.title} | Sammlung · Kinomuseum Berlin e. V.`;
  }, [item.title]);

  return (
    <>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <div style={{ marginBottom: '1.5rem' }}>
            <Link to="/sammlung" className="kmb-btn kmb-btn--light">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Zurück zur Sammlung</span>
            </Link>
          </div>
          <div className="page-masthead__eyebrow">
            <span className="page-masthead__eyebrow-rule" aria-hidden="true" />
            <span className="archive-code">
              {item.archiveNumber} · {item.category}
            </span>
          </div>
          <h1 className="page-masthead__title">{item.title}</h1>
          <p className="page-masthead__lead">{item.shortDescription}</p>
        </div>
      </section>

      <section className="surface-ivory editorial-section">
        <div className="container two-col-editorial">
          <figure style={{ margin: 0 }}>
            <img
              src={item.image}
              alt={item.imageAlt}
              style={{ width: '100%', maxHeight: '640px', objectFit: 'cover' }}
            />
            <figcaption className="caption-meta">
              <span>{item.imageAlt}</span>
              <span>{item.archiveNumber}</span>
            </figcaption>
          </figure>

          <div>
            <div className="ticket-box" style={{ marginBottom: '2rem' }}>
              <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
                ARCHIVDATEN
              </span>
              <dl style={{ margin: '1rem 0 0', display: 'grid', gap: '0.65rem', fontSize: '0.92rem' }}>
                <div>
                  <dt className="archive-code" style={{ color: 'var(--kmb-muted-on-light)' }}>
                    Signatur
                  </dt>
                  <dd style={{ margin: 0, fontWeight: 700 }}>{item.archiveNumber}</dd>
                </div>
                <div>
                  <dt className="archive-code" style={{ color: 'var(--kmb-muted-on-light)' }}>
                    Zeitraum
                  </dt>
                  <dd style={{ margin: 0 }}>{item.era}</dd>
                </div>
                <div>
                  <dt className="archive-code" style={{ color: 'var(--kmb-muted-on-light)' }}>
                    Formate &amp; Bestand
                  </dt>
                  <dd style={{ margin: 0 }}>{item.formatSpec}</dd>
                </div>
              </dl>
            </div>

            <h2 className="display-title" style={{ fontSize: 'var(--text-xl)', marginBottom: '1rem' }}>
              BESCHREIBUNG &amp; KONTEXT
            </h2>
            <ul className="numbered-list">
              {item.details.map((detail, idx) => (
                <li key={idx} className="numbered-list__item">
                  <span className="numbered-list__num">{String(idx + 1).padStart(2, '0')}</span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>

            <div style={{ marginTop: '2.25rem' }}>
              <Link to={`/sammlung/${nextItem.id}`} className="kmb-btn kmb-btn--dark">
                <span>Nächster Bereich: {nextItem.title}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
