import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RedStroke } from '../components/RedStroke';
import { FilmstripDivider } from '../components/FilmstripDivider';
import { CHRONICLE_EVENTS, COLLECTION_ITEMS, VEREIN_INFO } from '../data/museumData';
import './HomePage.css';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'Kinomuseum Berlin e. V. – Kino ist Geschichte.';
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // Subtiler redaktioneller Hero-Auftakt
      gsap.from('.hero__headline-line', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.from('.hero__stroke-wrap', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.55,
        delay: 0.12,
        ease: 'power2.out',
      });

      gsap.from('.hero__subtitle', {
        y: 12,
        opacity: 0,
        duration: 0.6,
        delay: 0.18,
        ease: 'power2.out',
      });

      // Dezente analoge Lichtbewegung des Projektors
      gsap.to('.hero__light-beam', {
        opacity: 0.72,
        duration: 3.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // Subtiler Parallax auf den Filmstreifen rechts im Abschnitt "Das Museum" (nur Desktop)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1101px)', () => {
        gsap.to('.museum-spread__film-edge', {
          y: -36,
          ease: 'none',
          scrollTrigger: {
            trigger: '.museum-spread',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const featuredCollection = COLLECTION_ITEMS[0];
  const sideCollection = [COLLECTION_ITEMS[1], COLLECTION_ITEMS[3]];
  const recentChronicle = CHRONICLE_EVENTS.slice(0, 4);

  return (
    <div ref={rootRef}>
      {/* =====================================================================
          1. HERO-BEREICH (Präzise nach Referenzbild)
         ===================================================================== */}
      <section className="hero film-grain" aria-labelledby="hero-heading">
        <div className="hero__projector-stage" aria-hidden="true">
          <img
            src="/images/ernemann-viiib.jpg"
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
            <h1 id="hero-heading" className="hero__headline">
              <span className="hero__headline-line">KINO IST</span>
              <span className="hero__headline-line">GESCHICHTE.</span>
            </h1>

            <div className="hero__stroke-wrap">
              <RedStroke variant="hero" />
            </div>

            <p className="hero__subtitle">
              Kinomuseum Berlin e. V. –
              <br />
              Vergangenheit bewahren. Filmkultur erleben.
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
      </section>

      {/* =====================================================================
          2. ABSCHNITT "DAS MUSEUM" (Harter Übergang zu Elfenbein-Papier)
         ===================================================================== */}
      <section id="das-museum" className="surface-ivory museum-spread" aria-labelledby="museum-heading">
        <div className="container">
          <div className="museum-spread__grid">
            <div className="museum-spread__photo-col">
              <div className="red-print-block museum-spread__red-block" aria-hidden="true" />
              <figure className="museum-spread__photo-frame" style={{ margin: 0 }}>
                <img
                  src="/images/kristall-palast.jpg"
                  alt="Historische Außenaufnahme des Berliner Kinos Kristall-Palast aus dem Archiv des Kinomuseum Berlin"
                  className="museum-spread__photo"
                  width={620}
                  height={406}
                />
              </figure>
            </div>

            <div className="museum-spread__text-col">
              <h2 id="museum-heading" className="museum-spread__heading">
                DAS MUSEUM
              </h2>
              <div className="museum-spread__stroke">
                <RedStroke variant="short" />
              </div>
              <p className="museum-spread__body">
                Das Kinomuseum Berlin e. V. bewahrt, sammelt und vermittelt die Geschichte des Kinos
                – mit historischer Technik, einzigartigen Filmplakaten, Archivalien und lebendigen
                Vorführungen.
              </p>
              <Link to="/museum" className="kmb-btn kmb-btn--dark">
                <span>Mehr über uns</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>

            {/* Angeschnittener 35mm-Filmstreifen + roter Halftone-Bildausschnitt rechts */}
            <div className="museum-spread__film-edge" aria-hidden="true">
              <div className="filmstrip-rail">
                {Array.from({ length: 14 }).map((_, i) => (
                  <span key={i} className="filmstrip-rail__hole" />
                ))}
              </div>
              <div className="halftone-red-frame museum-spread__halftone">
                <img
                  src="/images/metropolis-plakat.jpg"
                  alt=""
                  style={{ objectPosition: '36% 32%' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <FilmstripDivider direction="left" />

      {/* =====================================================================
          3. DREI SÄULEN: ANFASSEN · MITMACHEN · SCHAUEN
         ===================================================================== */}
      <section className="surface-dark film-grain pillars-section" aria-labelledby="pillars-heading">
        <div className="container">
          <div className="pillars-header">
            <div>
              <p className="cond-label" style={{ color: 'var(--kmb-red)', margin: '0 0 0.65rem' }}>
                Seit 2008 · Berlin
              </p>
              <h2 id="pillars-heading" className="display-title" style={{ fontSize: 'var(--text-3xl)' }}>
                KINO ZUM ANFASSEN
              </h2>
            </div>
            <p className="serif-lead" style={{ color: 'var(--kmb-paper-gray)', margin: 0 }}>
              Wenn der Projektor rattert und die Sehmaschine zum Leben erwacht, wird die Epoche des
              analogen Kinos unmittelbar erfahrbar – von der originalen Filmrolle bis zur
              historischen Berliner Filmtheater-Architektur.
            </p>
          </div>

          <div className="pillars-grid">
            <article className="pillar-item">
              <span className="pillar-item__num">01</span>
              <h3 className="pillar-item__title">Anfassen</h3>
              <p className="pillar-item__text">
                In unseren Räumen dürfen Originale berührt werden – von der Filmrolle in Formaten
                zwischen 8 mm und 70 mm über analoge Schnittplätze und mechanische Projektoren bis
                zur Leinwand.
              </p>
            </article>

            <article className="pillar-item">
              <span className="pillar-item__num">02</span>
              <h3 className="pillar-item__title">Mitmachen</h3>
              <p className="pillar-item__text">
                In Schnupperkursen wird das Wissen rund um das Vorführen analogen Films
                weitergegeben. Selbst mitgebrachte Filme können vorgeführt und Vorhaben aktiv
                mitgestaltet werden.
              </p>
            </article>

            <article className="pillar-item">
              <span className="pillar-item__num">03</span>
              <h3 className="pillar-item__title">Schauen</h3>
              <p className="pillar-item__text">
                Berliner Kinogeschichte und Filmtheater-Architektur werden historisch aufgearbeitet
                und in Ausstellungen sowie thematischen Vorführungen von Filmbandoriginalen
                präsentiert.
              </p>
            </article>
          </div>

          <figure className="pillars-panorama" style={{ margin: 0 }}>
            <img
              src="/images/ausstellung-innen.jpg"
              alt="Innenansicht der Dauerausstellung des Kinomuseum Berlin im ALEXA Shopping Center mit historischen Projektoren, Wall Chart und Plakaten"
              className="pillars-panorama__img"
              loading="lazy"
            />
            <figcaption className="caption-meta">
              <span>Dauerausstellung im ALEXA Shopping Center, 2. Obergeschoss, Berlin-Mitte</span>
              <span>EINTRITT FREI · MO–SA</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* =====================================================================
          4. SAMMLUNGSEINBLICK (Asymmetrische Archiv-Komposition)
         ===================================================================== */}
      <section className="surface-ivory collection-preview" aria-labelledby="collection-heading">
        <div className="container">
          <div className="collection-preview__top">
            <div>
              <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
                BESTAND &amp; ARCHIV · 1892 BIS HEUTE
              </span>
              <h2
                id="collection-heading"
                className="display-title"
                style={{ fontSize: 'var(--text-3xl)', marginTop: '0.35rem' }}
              >
                DIE SAMMLUNG
              </h2>
            </div>
            <Link to="/sammlung" className="kmb-btn kmb-btn--dark">
              <span>Gesamte Sammlung entdecken</span>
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
                <Link to={`/sammlung/${featuredCollection.id}`}>{featuredCollection.title}</Link>
              </h3>
              <p className="serif-lead" style={{ margin: 0, color: 'var(--kmb-muted-on-light)' }}>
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

      {/* =====================================================================
          5. VERANSTALTUNGEN & CHRONIK (Kinoprogramm-Typografie)
         ===================================================================== */}
      <section className="surface-dark film-grain program-preview" aria-labelledby="program-heading">
        <div className="container">
          <div className="program-preview__header">
            <div>
              <span className="archive-code" style={{ color: 'var(--kmb-paper-gray)' }}>
                PROGRAMM &amp; VERANSTALTUNGSCHRONIK
              </span>
              <h2
                id="program-heading"
                className="display-title"
                style={{ fontSize: 'var(--text-3xl)', marginTop: '0.35rem' }}
              >
                VORFÜHRUNGEN &amp; CHRONIK
              </h2>
            </div>
            <Link to="/veranstaltungen" className="kmb-btn kmb-btn--light">
              <span>Zur Chronik (2010–2025)</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <div className="program-notice">
            <strong className="cond-label" style={{ color: 'var(--kmb-red)', marginRight: '0.75rem' }}>
              Regelmäßiges Treffen:
            </strong>
            {VEREIN_INFO.exhibitionLocation.saturdayMeeting}
          </div>

          <ul className="program-list">
            {recentChronicle.map((ev) => (
              <li key={ev.id} className="program-row">
                <span className="program-row__date">{ev.dateLabel}</span>
                <div>
                  <h3 className="program-row__title">{ev.title}</h3>
                  <span className="program-row__venue">
                    {ev.location} · {ev.city}
                  </span>
                </div>
                <span className="program-row__tag">{ev.category}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* =====================================================================
          6. BESUCH & UNTERSTÜTZUNG (Archiv-Eintrittskarte + Spende)
         ===================================================================== */}
      <section className="surface-ivory visit-support" aria-labelledby="visit-heading">
        <div className="container">
          <div className="visit-support__grid">
            <div className="ticket-box">
              <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
                BESUCHSINFO · BERLIN-MITTE
              </span>
              <h2
                id="visit-heading"
                className="display-title"
                style={{ fontSize: 'var(--text-2xl)', margin: '0.45rem 0 1.25rem' }}
              >
                BESUCH IM ALEXA
              </h2>
              <p style={{ margin: '0 0 0.75rem' }}>
                <strong>
                  {VEREIN_INFO.exhibitionLocation.venue}, {VEREIN_INFO.exhibitionLocation.floor}
                </strong>
                <br />
                {VEREIN_INFO.exhibitionLocation.street}, {VEREIN_INFO.exhibitionLocation.zipCity}
              </p>
              <p style={{ margin: 0, color: 'var(--kmb-muted-on-light)', fontSize: '0.94rem' }}>
                {VEREIN_INFO.exhibitionLocation.hoursNote}
                <br />
                <strong>{VEREIN_INFO.exhibitionLocation.admission}</strong>
              </p>

              <div className="ticket-box__stub">
                <Link to="/besuch" className="kmb-btn kmb-btn--red-solid">
                  <span>Anfahrt &amp; Kontakt</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="support-panel">
              <div>
                <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
                  FÖRDERN &amp; MITGESTALTEN
                </span>
                <h2
                  className="display-title"
                  style={{ fontSize: 'var(--text-2xl)', margin: '0.45rem 0 1rem' }}
                >
                  FILMERBE ERHALTEN
                </h2>
                <p style={{ margin: 0, fontSize: '0.96rem', color: 'var(--kmb-muted-on-light)' }}>
                  Unterstützen Sie das gemeinnützige Projekt Kinomuseum &amp; Cinémathèque – durch
                  eine Spende, eine Mitgliedschaft ({VEREIN_INFO.bank.annualFee}) oder ehrenamtliche
                  Mithilfe.
                </p>

                <div className="bank-table">
                  <div>Empfänger: {VEREIN_INFO.bank.holder}</div>
                  <div>Bank: {VEREIN_INFO.bank.bankName}</div>
                  <div>IBAN: {VEREIN_INFO.bank.iban}</div>
                  <div>BIC: {VEREIN_INFO.bank.bic}</div>
                </div>
              </div>

              <div>
                <Link to="/verein" className="kmb-btn kmb-btn--dark">
                  <span>Mitglied werden &amp; Satzung</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
