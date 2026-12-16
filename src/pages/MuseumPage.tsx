import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { RedStroke } from '../components/RedStroke';
import { FilmstripDivider } from '../components/FilmstripDivider';
import { useSiteContent } from '../context/SiteContentContext';
import './SubPages.css';

export function MuseumPage() {
  const { content } = useSiteContent();
  const CURRENT_PROJECTS = content.currentProjects;
  useEffect(() => {
    document.title = 'Das Museum | Kinomuseum Berlin e. V.';
  }, []);

  return (
    <>
      <section className="surface-dark film-grain page-masthead">
        <div className="container">
          <div className="page-masthead__eyebrow">
            <span className="page-masthead__eyebrow-rule" aria-hidden="true" />
            <span className="archive-code">SEIT 2008 · BERLIN</span>
          </div>
          <h1 className="page-masthead__title">DAS MUSEUM</h1>
          <p className="page-masthead__lead">
            Wenn der Projektor rattert und die Sehmaschine zum Leben erwacht, dann kann Kintopp vom
            Feinsten entstehen – Kino zum Anfassen, Mitmachen und Schauen.
          </p>
        </div>
      </section>

      <section className="surface-ivory editorial-section">
        <div className="container two-col-editorial">
          <div>
            <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
              ÜBER UNS · ENTSTEHUNG
            </span>
            <h2 className="display-title" style={{ fontSize: 'var(--text-2xl)', margin: '0.4rem 0 1rem' }}>
              VOM KELLERARCHIV ZUM KULTURVEREIN
            </h2>
            <div style={{ width: '90px', marginBottom: '1.5rem' }}>
              <RedStroke variant="short" />
            </div>
            <p>
              Kinomuseum Berlin e. V. entstand 2008 aus der Erfahrung verschwundener Kinogebäude,
              Filmkopierwerke, analoger Technologien und Filmwerbekunst – zunächst mit einem Archiv
              in verstreuten Kellern. Damals konnte kaum jemand ahnen, dass hieraus einmal ein
              gemeinnützig anerkannter Kulturverein werden würde.
            </p>
            <p>
              Das analoge Kino in seiner ursprünglichen Form gehört zu einer gerade untergegangenen
              Epoche: Die traditionelle Filmbandproduktion ist weitgehend eingestellt, mechanische
              Projektoren werden kaum noch hergestellt. Das Kinomuseum Berlin hat es sich zur Aufgabe
              gemacht, die Kulturgeschichte des analogen Kinos sicht- und erlebbar zu machen.
            </p>
            <p>
              Unsere Tür steht Besuchern und neuen Mitgliedern von Montag bis Samstag bei freiem
              Eintritt offen – unabhängig von ihrer Vorerfahrung.
            </p>
          </div>

          <figure style={{ margin: 0 }}>
            <img
              src="/images/ueber-uns-technik.jpg"
              alt="Historischer Zeiss-Ikon-Filmprojektor im Ausstellungsraum des Kinomuseum Berlin"
              style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }}
            />
            <figcaption className="caption-meta">
              <span>Projektionstechnik im Ausstellungsraum</span>
              <span>ALEXA · 2. OG</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <FilmstripDivider direction="left" />

      <section className="surface-dark film-grain editorial-section">
        <div className="container">
          <span className="archive-code" style={{ color: 'var(--kmb-red)' }}>
            AKTUELLER AUSBAU · PROJEKTE
          </span>
          <h2
            className="display-title"
            style={{ fontSize: 'var(--text-2xl)', margin: '0.4rem 0 2rem' }}
          >
            EIN MUSEUM IN PERMANENTER ENTWICKLUNG
          </h2>

          <ol className="numbered-list">
            {CURRENT_PROJECTS.map((project, idx) => (
              <li key={idx} className="numbered-list__item">
                <span className="numbered-list__num">{String(idx + 1).padStart(2, '0')}</span>
                <span>{project}</span>
              </li>
            ))}
          </ol>

          <div style={{ marginTop: '2.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            <Link to="/sammlung" className="kmb-btn kmb-btn--light">
              <span>Zur Sammlung</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link to="/verein" className="kmb-btn kmb-btn--red">
              <span>Mitgestalten &amp; Ehrenamt</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
