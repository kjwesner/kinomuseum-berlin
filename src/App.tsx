import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SiteContentProvider } from './context/SiteContentContext';
import { LanguageProvider } from './context/LanguageContext';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { PageMotionController } from './components/PageMotionController';
import { SeoManager } from './components/SeoManager';
import { HomePage } from './pages/HomePage';
import { MuseumPage } from './pages/MuseumPage';
import { SammlungPage } from './pages/SammlungPage';
import { SammlungDetailPage } from './pages/SammlungDetailPage';
import { AusstellungPage } from './pages/AusstellungPage';
import { VeranstaltungenPage } from './pages/VeranstaltungenPage';
import { VeranstaltungDetailPage } from './pages/VeranstaltungDetailPage';
import { KinogeschichtePage } from './pages/KinogeschichtePage';
import { VereinPage } from './pages/VereinPage';
import { BesuchPage } from './pages/BesuchPage';
import { DatenschutzPage, ImpressumPage } from './pages/LegalPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
      </Routes>
    );
  }

  return (
    <>
      <PageMotionController />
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
          <Route path="/veranstaltungen/:id" element={<VeranstaltungDetailPage />} />
          <Route path="/events" element={<VeranstaltungenPage />} />
          <Route path="/events/:id" element={<VeranstaltungDetailPage />} />
          <Route path="/kinogeschichte" element={<KinogeschichtePage />} />
          <Route path="/verein" element={<VereinPage />} />
          <Route path="/besuch" element={<BesuchPage />} />
          <Route path="/impressum" element={<ImpressumPage />} />
          <Route path="/datenschutz" element={<DatenschutzPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <SiteFooter />
    </>
  );
}

export function App() {
  return (
    <SiteContentProvider>
      <LanguageProvider>
        <BrowserRouter>
          <ScrollToTop />
          <SeoManager />
          <AppShell />
        </BrowserRouter>
      </LanguageProvider>
    </SiteContentProvider>
  );
}

export default App;
