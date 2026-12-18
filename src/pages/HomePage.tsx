import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ExternalLink } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RedStroke } from '../components/RedStroke';
import { FilmstripDivider } from '../components/FilmstripDivider';
import { EditableText } from '../components/EditableText';
import { useSiteContent, type HomeSectionId } from '../context/SiteContentContext';
import { useLanguage, useLocalizedContent } from '../context/LanguageContext';
import './HomePage.css';

gsap.registerPlugin(ScrollTrigger);

const SECTION_LABELS: Record<HomeSectionId, string> = {
  hero: 'Hero-Bereich',
  museum: 'Das Museum',
  pillars: 'Kino zum Anfassen',
  collection: 'Die Sammlung',
  program: 'Vorführungen & Chronik',
  visit: 'Besuch & Spende',
};

export function HomePage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { studioEditMode, studioSelectedBlock, selectStudioBlock } = useSiteContent();
  const content = useLocalizedContent();
  const { t } = useLanguage();
  const { home, vereinInfo, collection, chronicleEvents } = content;

  useEffect(() => {
    if (!studioEditMode) {
      document.title = 'Kinomuseum Berlin e. V. – Kino ist Geschichte.';
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current || studioEditMode) return;

    const ctx = gsap.context(() => {
      // 1. Hero-Choreografie (analoges Kino-Opening)
      if (rootRef.current?.querySelector('.hero__announcement')) {
        gsap.from('.hero__announcement', {
          y: -12,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      }

      gsap.from('.hero__headline-line', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.13,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero__stroke-wrap', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.65,
        delay: 0.16,
        ease: 'power2.out',
      });

      gsap.from('.hero__subtitle', {
        y: 16,
        opacity: 0,
        duration: 0.7,
        delay: 0.24,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero__projector-img', {
        scale: 1.07,
        opacity: 0.72,
        duration: 1.35,
        ease: 'power2.out',
        clearProps: 'opacity',
      });

      gsap.to('.hero__light-beam', {
        opacity: 0.68,
        rotation: 1.4,
        duration: 3.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.hero__scroll-cue', {
        y: 6,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // 2. Abschnitt „Das Museum“ – Blenden-Reveal & Druckflächen-Parallax
      if (rootRef.current?.querySelector('.museum-spread')) {
        gsap.from('.museum-spread__photo-frame', {
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.95,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: '.museum-spread',
            start: 'top 78%',
            once: true,
          },
        });

        gsap.from('.museum-spread__photo', {
          scale: 1.09,
          duration: 1.15,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.museum-spread',
            start: 'top 78%',
            once: true,
          },
        });

        gsap.from('.museum-spread__red-block', {
          x: -24,
          opacity: 0,
          duration: 0.85,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.museum-spread',
            start: 'top 80%',
            once: true,
          },
        });

        gsap.from('.museum-spread__stroke', {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.museum-spread__text-col',
            start: 'top 82%',
            once: true,
          },
        });

        gsap.from('.museum-spread__heading, .museum-spread__body, .museum-spread__text-col .kmb-btn', {
          y: 24,
          opacity: 0,
          duration: 0.72,
          stagger: 0.11,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.museum-spread__text-col',
            start: 'top 82%',
            once: true,
          },
        });
      }

      // 3. Drei Säulen („Kino zum Anfassen“)
      if (rootRef.current?.querySelector('.pillars-section')) {
        gsap.from('.pillar-card', {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.13,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.pillars-grid',
            start: 'top 84%',
            once: true,
          },
        });

        gsap.from('.pillars-panorama', {
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: '.pillars-panorama',
            start: 'top 86%',
            once: true,
          },
        });
      }

      // 4. Sammlung-Vorschau
      if (rootRef.current?.querySelector('.collection-preview')) {
        gsap.from('.collection-feature, .collection-mini', {
          y: 28,
          opacity: 0,
          duration: 0.75,
          stagger: 0.14,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.collection-asymmetric',
            start: 'top 84%',
            once: true,
          },
        });
      }

      // 5. Programm & Chronik Zeilen
      if (rootRef.current?.querySelector('.program-list')) {
        gsap.from('.program-row', {
          x: -20,
          opacity: 0,
          duration: 0.62,
          stagger: 0.09,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.program-list',
            start: 'top 86%',
            once: true,
          },
        });
      }

      // 6. Besuch & Spende
      if (rootRef.current?.querySelector('.visit-support__grid')) {
        gsap.from('.visit-support__grid > *', {
          y: 24,
          opacity: 0,
          duration: 0.72,
          stagger: 0.14,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.visit-support__grid',
            start: 'top 86%',
            once: true,
          },
        });
      }

      // 7. Subtiler Desktop-Parallax (Projektor + Filmstreifen + Rote Druckfläche)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1101px)', () => {
        gsap.to('.hero__projector-stage', {
          y: 44,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });

        gsap.to('.museum-spread__film-edge', {
          y: -44,
          ease: 'none',
          scrollTrigger: {
            trigger: '.museum-spread',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        });

        gsap.to('.museum-spread__red-block', {
          y: -26,
          ease: 'none',
          scrollTrigger: {
            trigger: '.museum-spread',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [studioEditMode]);

  const featuredCollection = collection[0];
  const sideCollection = [collection[1], collection[3]].filter(Boolean);
  const recentChronicle = chronicleEvents.slice(0, 4);

  const wrapBlock = (id: HomeSectionId, node: ReactNode) => {
    if (!studioEditMode) return node;
    const isSelected = studioSelectedBlock === id;
    return (
      <div
        key={id}
        className={`studio-block studio-block--editable ${isSelected ? 'studio-block--selected' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          selectStudioBlock(id);
        }}
      >
        <span className="studio-block__badge">Bearbeiten: {SECTION_LABELS[id]}</span>
        {node}
      </div>
    );
  };

  const renderSection = (id: HomeSectionId) => {
    if (home.hiddenSections.includes(id)) return null;

    switch (id) {
      case 'hero':
        return wrapBlock(
          'hero',
          <section className="hero film-grain" aria-labelledby="hero-heading">
            <div className="hero__projector-stage" aria-hidden="true">
              <img
                src={home.hero.projectorImage}
                alt=""
                className="hero__projector-img"
                width={1500}
                height={2100}
              />
              <div className="hero__light-beam" />
              <div className="hero__vignette" />
            </div>

            <div className="container">
              <div className="hero__content">
                {home.hero.announcementText && home.hero.announcementText.trim() && (() => {
                  const url = home.hero.announcementLinkUrl?.trim() || '';
                  const isInternal = url.startsWith('/');
                  const inner = (
                    <>
                      <span className="hero__announcement-tag">{t('AKTUELL', 'NEWS')}</span>
                      <span className="hero__announcement-text">
                        <EditableText
                          path="home.hero.announcementText"
                          value={home.hero.announcementText}
                        />
                      </span>
                      {url && (
                        <span className="hero__announcement-arrow" aria-hidden="true">
                          {isInternal ? <ArrowRight size={15} /> : <ExternalLink size={14} />}
                        </span>
                      )}
                    </>
                  );

                  if (url && !studioEditMode) {
                    return isInternal ? (
                      <Link
                        to={url}
                        className="hero__announcement hero__announcement--clickable"
                        aria-label={`Aktuelle Ankündigung: ${home.hero.announcementText}`}
                      >
                        {inner}
                      </Link>
                    ) : (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hero__announcement hero__announcement--clickable"
                        aria-label={`Aktuelle Ankündigung: ${home.hero.announcementText}`}
                      >
                        {inner}
                      </a>
                    );
                  }

                  return (
                    <div className="hero__announcement" role="region" aria-label="Aktuelle Ankündigung">
                      {inner}
                    </div>
                  );
                })()}

                <h1 id="hero-heading" className="hero__headline">
                  <EditableText
                    path="home.hero.line1"
                    value={home.hero.line1}
                    className="hero__headline-line"
                  />
                  <EditableText
                    path="home.hero.line2"
                    value={home.hero.line2}
                    className="hero__headline-line"
                  />
                </h1>

                <div className="hero__stroke-wrap">
                  <RedStroke variant="hero" />
                </div>

                <p className="hero__subtitle">
                  <EditableText path="home.hero.subtitleLine1" value={home.hero.subtitleLine1} />
                  <br />
                  <EditableText path="home.hero.subtitleLine2" value={home.hero.subtitleLine2} />
                </p>
              </div>
            </div>

            <a
              href="#das-museum"
              className="hero__scroll-cue"
              aria-label="Zum Abschnitt Das Museum scrollen"
            >
              <ChevronDown size={30} strokeWidth={1.35} aria-hidden="true" />
            </a>
          </section>,
        );

      case 'museum':
        return wrapBlock(
          'museum',
          <>
            <section
              id="das-museum"
              className="surface-ivory museum-spread"
              aria-labelledby="museum-heading"
            >
              <div className="container">
                <div className="museum-spread__grid">
                  <div className="museum-spread__photo-col">
                    <div className="red-print-block museum-spread__red-block" aria-hidden="true" />
                    <figure className="museum-spread__photo-frame" style={{ margin: 0 }}>
                      <img
                        src={home.museumSpread.photoImage}
                        alt={home.museumSpread.photoAlt}
                        className="museum-spread__photo"
                        width={620}
                        height={406}
                      />
                    </figure>
                  </div>

                  <div className="museum-spread__text-col">
                    <h2 id="museum-heading" className="museum-spread__heading">
                      <EditableText path="home.museumSpread.heading" value={home.museumSpread.heading} />
                    </h2>
                    <div className="museum-spread__stroke">
                      <RedStroke variant="short" />
                    </div>
                    <EditableText
                      as="p"
                      multiline
                      path="home.museumSpread.body"
                      value={home.museumSpread.body}
                      className="museum-spread__body"
                    />
                    <Link to="/museum" className="kmb-btn kmb-btn--dark">
                      <EditableText path="home.museumSpread.ctaLabel" value={home.museumSpread.ctaLabel} />
                      <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="museum-spread__film-edge" aria-hidden="true">
                    <div className="filmstrip-rail">
                      {Array.from({ length: 14 }).map((_, i) => (
                        <span key={i} className="filmstrip-rail__hole" />
                      ))}
                    </div>
                    <div className="halftone-red-frame museum-spread__halftone">
                      <img
                        src={home.museumSpread.halftoneImage}
                        alt=""
                        style={{ objectPosition: '36% 32%' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <FilmstripDivider direction="left" />
          </>,
        );

      case 'pillars':
        return wrapBlock(
          'pillars',
          <section className="surface-dark film-grain pillars-section" aria-labelledby="pillars-heading">
            <div className="container">
              <div className="pillars-header">
                <div>
                  <h2
                    id="pillars-heading"
                    className="display-title"
                    style={{ fontSize: 'var(--text-3xl)' }}
                  >
                    <EditableText path="home.pillars.heading" value={home.pillars.heading} />
                  </h2>
                </div>
                <EditableText
                  as="p"
                  multiline
                  path="home.pillars.lead"
                  value={home.pillars.lead}
                  className="serif-lead"
                  style={{ color: 'var(--kmb-paper-gray)', margin: 0 }}
                />
              </div>

              <div className="pillars-grid">
                {home.pillars.items.map((item, idx) => (
                  <article key={idx} className="pillar-item">
                    <span className="pillar-item__num">{item.num}</span>
                    <h3 className="pillar-item__title">
                      <EditableText path={`home.pillars.items.${idx}.title`} value={item.title} />
                    </h3>
                    <EditableText
                      as="p"
                      multiline
                      path={`home.pillars.items.${idx}.text`}
                      value={item.text}
                      className="pillar-item__text"
                    />
                  </article>
                ))}
              </div>

              <figure className="pillars-panorama" style={{ margin: 0 }}>
                <img
                  src={home.pillars.panoramaImage}
                  alt={home.pillars.panoramaCaptionLeft}
                  className="pillars-panorama__img"
                  loading="lazy"
                />
                <figcaption className="caption-meta">
                  <span>{home.pillars.panoramaCaptionLeft}</span>
                  <span>{home.pillars.panoramaCaptionRight}</span>
                </figcaption>
              </figure>
            </div>
          </section>,
        );

      case 'collection':
        if (!featuredCollection) return null;
        return wrapBlock(
          'collection',
          <>
            <section
              className="surface-ivory collection-preview"
              aria-labelledby="collection-heading"
            >
              <div className="container">
                <div className="collection-preview__top">
                  <div>
                    <h2
                      id="collection-heading"
                      className="display-title"
                      style={{ fontSize: 'var(--text-3xl)' }}
                    >
                      <EditableText
                        path="home.collectionSection.heading"
                        value={home.collectionSection.heading}
                      />
                    </h2>
                  </div>
                  <Link to="/sammlung" className="kmb-btn kmb-btn--dark">
                    <EditableText
                      path="home.collectionSection.ctaLabel"
                      value={home.collectionSection.ctaLabel}
                    />
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>

                <div className="collection-asymmetric">
                  <article className="collection-feature">
                    <Link to={`/sammlung/${featuredCollection.id}`}>
                      <img
                        src={featuredCollection.image}
                        alt={featuredCollection.imageAlt}
                        className="collection-feature__img"
                        loading="lazy"
                      />
                    </Link>
                    <div className="caption-meta">
                      <span>{featuredCollection.archiveNumber}</span>
                      <span>{featuredCollection.formatSpec}</span>
                    </div>
                    <h3 className="collection-feature__title">
                      <Link to={`/sammlung/${featuredCollection.id}`}>
                        {featuredCollection.title}
                      </Link>
                    </h3>
                    <p
                      className="serif-lead"
                      style={{ margin: 0, color: 'var(--kmb-muted-on-light)' }}
                    >
                      {featuredCollection.shortDescription}
                    </p>
                  </article>

                  <div className="collection-side-stack">
                    {sideCollection.map((item) => (
                      <article key={item.id} className="collection-mini">
                        <Link to={`/sammlung/${item.id}`}>
                          <img
                            src={item.image}
                            alt={item.imageAlt}
                            className="collection-mini__img"
                            loading="lazy"
                          />
                        </Link>
                        <div>
                          <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
                            {item.archiveNumber} · {item.era}
                          </span>
                          <h3 className="collection-mini__title">
                            <Link to={`/sammlung/${item.id}`}>{item.title}</Link>
                          </h3>
                          <p className="collection-mini__desc">{item.shortDescription}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </section>
            <FilmstripDivider direction="right" />
          </>,
        );

      case 'program':
        return wrapBlock(
          'program',
          <section
            className="surface-dark film-grain program-preview"
            aria-labelledby="program-heading"
          >
            <div className="container">
              <div className="program-preview__header">
                <div>
                  <h2
                    id="program-heading"
                    className="display-title"
                    style={{ fontSize: 'var(--text-3xl)' }}
                  >
                    <EditableText path="home.programSection.heading" value={home.programSection.heading} />
                  </h2>
                </div>
                <Link to="/veranstaltungen" className="kmb-btn kmb-btn--light">
                  <EditableText path="home.programSection.ctaLabel" value={home.programSection.ctaLabel} />
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>

              <div className="program-notice">
                <strong
                  className="cond-label"
                  style={{ color: 'var(--kmb-red)', marginRight: '0.75rem' }}
                >
                  <EditableText
                    path="home.programSection.noticeLabel"
                    value={home.programSection.noticeLabel}
                  />
                </strong>
                <EditableText
                  path="vereinInfo.exhibitionLocation.saturdayMeeting"
                  value={vereinInfo.exhibitionLocation.saturdayMeeting}
                />
              </div>

              <ul className="program-list">
                {recentChronicle.map((ev) => (
                  <li key={ev.id} className="program-row">
                    <div>
                      <span className="program-row__date">{ev.dateLabel}</span>
                      {ev.timeLabel && ev.timeLabel.trim() && (
                        <div
                          className="archive-code"
                          style={{ color: 'var(--kmb-paper-gray)', marginTop: '0.2rem' }}
                        >
                          {ev.timeLabel}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="program-row__title">
                        <Link
                          to={`/veranstaltungen/${ev.id}`}
                          style={{ color: 'inherit', textDecoration: 'none' }}
                        >
                          {ev.title}
                        </Link>
                      </h3>
                      <span className="program-row__venue">
                        {ev.location}
                        {ev.city && ev.city.trim() ? ` · ${ev.city}` : ''}
                      </span>
                      {ev.linkUrl && ev.linkUrl.trim() && (
                        <div style={{ marginTop: '0.65rem' }}>
                          <a
                            href={ev.linkUrl.trim()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="kmb-btn kmb-btn--light"
                            style={{ padding: '0.45rem 0.95rem', fontSize: '0.8rem' }}
                          >
                            <span>{ev.linkLabel?.trim() || 'Mehr erfahren'}</span>
                            <ExternalLink size={13} aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>
                    <span className="program-row__tag">{ev.category}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>,
        );

      case 'visit':
        return wrapBlock(
          'visit',
          <section className="surface-ivory visit-support" aria-labelledby="visit-heading">
            <div className="container">
              <div className="visit-support__grid">
                <div className="ticket-box">
                  <h2
                    id="visit-heading"
                    className="display-title"
                    style={{ fontSize: 'var(--text-2xl)', margin: '0 0 1.25rem' }}
                  >
                    <EditableText path="home.visitSection.heading" value={home.visitSection.heading} />
                  </h2>
                  <p style={{ margin: '0 0 0.75rem' }}>
                    <strong>
                      <EditableText
                        path="vereinInfo.exhibitionLocation.venue"
                        value={vereinInfo.exhibitionLocation.venue}
                      />
                      ,{' '}
                      <EditableText
                        path="vereinInfo.exhibitionLocation.floor"
                        value={vereinInfo.exhibitionLocation.floor}
                      />
                    </strong>
                    <br />
                    <EditableText
                      path="vereinInfo.exhibitionLocation.street"
                      value={vereinInfo.exhibitionLocation.street}
                    />
                    ,{' '}
                    <EditableText
                      path="vereinInfo.exhibitionLocation.zipCity"
                      value={vereinInfo.exhibitionLocation.zipCity}
                    />
                  </p>
                  <p style={{ margin: 0, color: 'var(--kmb-muted-on-light)', fontSize: '0.94rem' }}>
                    <EditableText
                      path="vereinInfo.exhibitionLocation.hoursNote"
                      value={vereinInfo.exhibitionLocation.hoursNote}
                    />
                    <br />
                    <strong>
                      <EditableText
                        path="vereinInfo.exhibitionLocation.admission"
                        value={vereinInfo.exhibitionLocation.admission}
                      />
                    </strong>
                  </p>

                  <div className="ticket-box__stub">
                    <Link to="/besuch" className="kmb-btn kmb-btn--red-solid">
                      <EditableText path="home.visitSection.ctaLabel" value={home.visitSection.ctaLabel} />
                      <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="support-panel">
                  <div>
                    <h2
                      className="display-title"
                      style={{ fontSize: 'var(--text-2xl)', margin: '0 0 1rem' }}
                    >
                      <EditableText
                        path="home.visitSection.supportHeading"
                        value={home.visitSection.supportHeading}
                      />
                    </h2>
                    <EditableText
                      as="p"
                      multiline
                      path="home.visitSection.supportBody"
                      value={home.visitSection.supportBody}
                      style={{ margin: 0, fontSize: '0.96rem', color: 'var(--kmb-muted-on-light)' }}
                    />

                    <div className="bank-table">
                      <div>Empfänger: {vereinInfo.bank.holder}</div>
                      <div>Bank: {vereinInfo.bank.bankName}</div>
                      <div>IBAN: {vereinInfo.bank.iban}</div>
                      <div>BIC: {vereinInfo.bank.bic}</div>
                    </div>
                  </div>

                  <div>
                    <Link to="/verein" className="kmb-btn kmb-btn--dark">
                      <span>{home.visitSection.supportCtaLabel}</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>,
        );
    }
  };

  return <div ref={rootRef}>{home.sectionOrder.map((id) => renderSection(id))}</div>;
}
