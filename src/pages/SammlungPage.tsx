import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { type CollectionItem } from '../data/museumData';
import { useLanguage, useLocalizedContent } from '../context/LanguageContext';
import { EN_CATEGORY_LABELS } from '../data/translationsEn';
import { EditableText } from '../components/EditableText';
import './SubPages.css';

const CATEGORIES: Array<'Alle' | CollectionItem['category']> = [
  'Alle',
  'Projektionstechnik',
  'Filmformate',
  'Filmtheater-Archiv',
  'Plakatkunst & Literatur',
];

export function SammlungPage() {
  const content = useLocalizedContent();
  const { isEn, t } = useLanguage();
  const COLLECTION_ITEMS = content.collection;
  const [activeCategory, setActiveCategory] = useState<'Alle' | CollectionItem['category']>('Alle');

  useEffect(() => {
    document.title = 'Sammlung | Kinomuseum Berlin e. V.';
  }, []);

  const filtered =
    activeCategory === 'Alle'
      ? COLLECTION_ITEMS
      : COLLECTION_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <h1 className="page-masthead__title">{t('DIE SAMMLUNG', 'THE COLLECTION')}</h1>
          <p className="page-masthead__lead">
            {t(
              'Dokumentierte Sammlungsschwerpunkte des Kinomuseum Berlin e. V.: analoge und digitale Projektionstechnik, 70mm-Filmarchiv, Berliner Filmtheater-Fotografien, Filmplakatkunst und Filmliteratur.',
              'Documented core collections of Kinomuseum Berlin e. V.: analog and digital projection technology, 70mm film archive, Berlin movie theater photography, film posters, and cinema literature.',
            )}
          </p>
        </div>
      </section>

      <section className="surface-ivory editorial-section">
        <div className="container">
          <div className="filter-bar" role="group" aria-label="Sammlungsbereiche filtern">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-btn ${activeCategory === cat ? 'filter-btn--active' : ''}`}
                aria-pressed={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
              >
                {isEn ? EN_CATEGORY_LABELS[cat] || cat : cat}
              </button>
            ))}
          </div>

          <div className="archive-spread">
            {filtered.map((item, idx) => (
              <article
                key={item.id}
                className={`archive-entry ${idx % 2 === 1 ? 'archive-entry--alt' : ''}`}
              >
                <div className="archive-entry__media">
                  <Link to={`/sammlung/${item.id}`}>
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      className={`archive-entry__img archive-entry__img--${item.aspect}`}
                      loading="lazy"
                    />
                  </Link>
                  <div className="caption-meta">
                    <span>{item.archiveNumber}</span>
                    <span>{item.formatSpec}</span>
                  </div>
                </div>

                <div>
                  <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
                    {item.category} · {item.era}
                  </span>
                  <h2 className="archive-entry__title">
                    <Link to={`/sammlung/${item.id}`}>
                      <EditableText
                        path={`collection.${COLLECTION_ITEMS.indexOf(item)}.title`}
                        value={item.title}
                      />
                    </Link>
                  </h2>
                  <EditableText
                    as="p"
                    multiline
                    path={`collection.${COLLECTION_ITEMS.indexOf(item)}.shortDescription`}
                    value={item.shortDescription}
                    style={{ margin: '0 0 1.5rem', color: 'var(--kmb-muted-on-light)' }}
                  />
                  <Link to={`/sammlung/${item.id}`} className="kmb-btn kmb-btn--dark">
                    <span>{t('Archivblatt öffnen', 'Open archive sheet')}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="notice-box" style={{ marginTop: '4rem' }}>
            <strong className="cond-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
              Hinweis zum digitalen Bestandsverzeichnis
            </strong>
            Das vollständige Einzelobjekt-Inventar des Kinomuseum Berlin e. V. wird fortlaufend
            durch ehrenamtliche Mitglieder im vereinsinternen Intranet erschlossen und ist
            Mitgliedern sowie nach Vereinbarung vor Ort zugänglich. Wer über historische Fotos zu
            Berliner Filmtheatern verfügt, kann das Archiv im Austausch unterstützen.
          </div>
        </div>
      </section>
    </>
  );
}
