import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { HomePage } from './pages/HomePage';
import { MuseumPage } from './pages/MuseumPage';
import { SammlungPage } from './pages/SammlungPage';
import { SammlungDetailPage } from './pages/SammlungDetailPage';
import { AusstellungPage } from './pages/AusstellungPage';
import { VeranstaltungenPage } from './pages/VeranstaltungenPage';
import { KinogeschichtePage } from './pages/KinogeschichtePage';
import { VereinPage } from './pages/VereinPage';
import { BesuchPage } from './pages/BesuchPage';
import { DatenschutzPage, ImpressumPage } from './pages/LegalPages';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <a href="#main-content" className="skip-link">
        Zum Hauptinhalt springen
      </a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/museum" element={<MuseumPage />} />
          <Route path="/sammlung" element={<SammlungPage />} />
          <Route path="/sammlung/:id" element={<SammlungDetailPage />} />
          <Route path="/ausstellung" element={<AusstellungPage />} />
          <Route path="/veranstaltungen" element={<VeranstaltungenPage />} />
          <Route path="/kinogeschichte" element={<KinogeschichtePage />} />
          <Route path="/verein" element={<VereinPage />} />
          <Route path="/besuch" element={<BesuchPage />} />
          <Route path="/impressum" element={<ImpressumPage />} />
          <Route path="/datenschutz" element={<DatenschutzPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <SiteFooter />
    </BrowserRouter>
  );
}

export default App;
