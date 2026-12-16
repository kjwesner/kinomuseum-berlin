import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FilmstripDivider } from '../components/FilmstripDivider';
import { EditableText } from '../components/EditableText';
import { useSiteContent } from '../context/SiteContentContext';
import './SubPages.css';

gsap.registerPlugin(ScrollTrigger);

export function KinogeschichtePage() {
  const { content } = useSiteContent();
  const HISTORY_CHAPTERS = content.historyChapters;
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'Kinogeschichte | Kinomuseum Berlin e. V.';
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.history-chapter__year').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef}>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <div className="page-masthead__eyebrow">
            <span className="page-masthead__eyebrow-rule" aria-hidden="true" />
            <span className="archive-code">DIGITALE AUSSTELLUNG · 1895 BIS HEUTE</span>
          </div>
          <h1 className="page-masthead__title">BERLINER KINOGESCHICHTE</h1>
          <p className="page-masthead__lead">
            Von den Brüdern Skladanowsky über die großen Filmpaläste der 1920er Jahre und die
            70mm-Breitwand-Ära bis zur Bewahrung des analogen Filmerbes im Kinomuseum Berlin e. V.
          </p>
        </div>
      </section>

      {HISTORY_CHAPTERS.map((chapter, idx) => (
        <div key={chapter.year}>
          <section
            className={`history-chapter ${
              chapter.theme === 'dark' ? 'surface-dark film-grain' : 'surface-ivory'
            }`}
            aria-labelledby={`chapter-${chapter.year}`}
          >
            <div
              className={`container history-chapter__grid ${
                idx % 2 === 1 ? 'history-chapter__grid--reverse' : ''
              }`}
            >
              <div className="history-chapter__text">
                <span className="history-chapter__year">
                  <EditableText path={`historyChapters.${idx}.year`} value={chapter.year} />
                </span>
                <span
                  className="archive-code"
                  style={{
                    color:
                      chapter.theme === 'dark' ? 'var(--kmb-paper-gray)' : 'var(--kmb-muted-on-light)',
                  }}
                >
                  <EditableText path={`historyChapters.${idx}.eraLabel`} value={chapter.eraLabel} />
                </span>
                <h2
                  id={`chapter-${chapter.year}`}
                  className="display-title"
                  style={{ fontSize: 'var(--text-2xl)', margin: '0.45rem 0 1.25rem' }}
                >
                  <EditableText path={`historyChapters.${idx}.title`} value={chapter.title} />
                </h2>
                <EditableText
                  as="p"
                  multiline
                  path={`historyChapters.${idx}.summary`}
                  value={chapter.summary}
                  className="serif-lead"
                  style={{ marginBottom: '1rem' }}
                />
                <EditableText
                  as="p"
                  multiline
                  path={`historyChapters.${idx}.details`}
                  value={chapter.details}
                  style={{
                    margin: 0,
                    color:
                      chapter.theme === 'dark' ? 'var(--kmb-paper-gray)' : 'var(--kmb-muted-on-light)',
                  }}
                />
              </div>

              <figure className="history-chapter__media" style={{ margin: 0 }}>
                <img
                  src={chapter.image}
                  alt={chapter.imageAlt}
                  className="history-chapter__img"
                  loading="lazy"
                />
                <figcaption className="caption-meta">
                  <span>{chapter.imageCaption}</span>
                  <span>{chapter.year}</span>
                </figcaption>
              </figure>
            </div>
          </section>
          {idx < HISTORY_CHAPTERS.length - 1 && (
            <FilmstripDivider direction={idx % 2 === 0 ? 'left' : 'right'} />
          )}
        </div>
      ))}
    </div>
  );
}
