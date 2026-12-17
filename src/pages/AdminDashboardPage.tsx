import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Calendar,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Layers,
  Layout,
  LogOut,
  Mail,
  Monitor,
  Palette,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Settings,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  Upload,
  Users,
} from 'lucide-react';
import {
  CMS_API_BASE,
  getStoredAdminToken,
  setStoredAdminToken,
  useSiteContent,
  type HomeSectionId,
  type SiteContent,
} from '../context/SiteContentContext';
import { AdminMailbox } from '../components/AdminMailbox';
import './AdminDashboardPage.css';

type PreviewPageId =
  | 'home'
  | 'museum'
  | 'sammlung'
  | 'ausstellung'
  | 'veranstaltungen'
  | 'kinogeschichte'
  | 'verein'
  | 'besuch'
  | 'impressum'
  | 'datenschutz';

const PREVIEW_PATHS: Record<PreviewPageId, string> = {
  home: '/',
  museum: '/museum',
  sammlung: '/sammlung',
  ausstellung: '/ausstellung',
  veranstaltungen: '/veranstaltungen',
  kinogeschichte: '/kinogeschichte',
  verein: '/verein',
  besuch: '/besuch',
  impressum: '/impressum',
  datenschutz: '/datenschutz',
};

type InspectorTab =
  | 'home'
  | 'design'
  | 'sammlung'
  | 'ausstellungen'
  | 'chronik'
  | 'geschichte'
  | 'verein'
  | 'medien'
  | 'postfach'
  | 'system';

const SECTION_NAMES: Record<HomeSectionId, string> = {
  hero: 'Hero-Bereich',
  museum: 'Das Museum',
  pillars: 'Kino zum Anfassen (3 Säulen)',
  collection: 'Sammlungs-Einblick',
  program: 'Programm & Chronik',
  visit: 'Besuch & Spende',
};

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Datei konnte nicht gelesen werden.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Ungültiges Bildformat.'));
      img.onload = () => {
        const maxDim = 1400;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AdminDashboardPage() {
  const {
    content,
    updateContent,
    patchByPath,
    replaceContent,
    resetToDefaults,
    undo,
    redo,
    canUndo,
    canRedo,
    isDirty,
    isSyncing,
    lastPublishedAt,
    publishToCloud,
    setStudioEditMode,
    studioSelectedBlock,
    selectStudioBlock,
  } = useSiteContent();

  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(() => getStoredAdminToken());

  const [previewPage, setPreviewPage] = useState<PreviewPageId>('home');
  const [customPreviewPath, setCustomPreviewPath] = useState<string | null>(null);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState<InspectorTab>('home');
  const [activeHomeSection, setActiveHomeSection] = useState<HomeSectionId>('hero');
  const [toast, setToast] = useState<string | null>(null);
  const [adminEmailsText, setAdminEmailsText] = useState('karl.johann.wesner@gmail.com');
  const [googleClientIdInput, setGoogleClientIdInput] = useState('');
  const [resendApiKeyInput, setResendApiKeyInput] = useState('');
  const [hasResendKey, setHasResendKey] = useState(false);
  const [unreadMailCount, setUnreadMailCount] = useState(0);
  const importInputRef = useRef<HTMLInputElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const pushContentToIframe = () => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'KMB_STUDIO_CONTENT', content },
      window.location.origin,
    );
  };

  // Synchronisiere Live-Änderungen sofort ins Vorschau-Iframe
  useEffect(() => {
    if (!token) return;
    pushContentToIframe();
  }, [content, token]);

  // Empfange Klick-Auswahl & Ready-Signal aus dem Vorschau-Iframe
  useEffect(() => {
    if (!token) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'KMB_STUDIO_READY') {
        pushContentToIframe();
      } else if (event.data?.type === 'KMB_STUDIO_SELECT' && event.data.blockId) {
        selectStudioBlock(event.data.blockId);
      } else if (
        event.data?.type === 'KMB_STUDIO_INLINE_PATCH' &&
        typeof event.data.path === 'string'
      ) {
        patchByPath(event.data.path, event.data.value);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [token, content, selectStudioBlock, patchByPath]);

  // Markiere ausgewählten Abschnitt auch im Iframe
  useEffect(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'KMB_STUDIO_HIGHLIGHT', blockId: activeHomeSection },
      window.location.origin,
    );
  }, [activeHomeSection]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3800);
  };

  useEffect(() => {
    document.title = 'Studio-Editor | Kinomuseum Berlin e. V.';
    if (token) {
      setStudioEditMode(true);
    }
    return () => {
      setStudioEditMode(false);
      selectStudioBlock(null);
    };
  }, [token, setStudioEditMode, selectStudioBlock]);

  // Clicking a section directly on the live Startseite preview opens its exact editor
  useEffect(() => {
    if (!studioSelectedBlock) return;
    if (
      studioSelectedBlock === 'hero' ||
      studioSelectedBlock === 'museum' ||
      studioSelectedBlock === 'pillars' ||
      studioSelectedBlock === 'collection' ||
      studioSelectedBlock === 'program' ||
      studioSelectedBlock === 'visit'
    ) {
      setActiveTab('home');
      setActiveHomeSection(studioSelectedBlock);
    }
  }, [studioSelectedBlock]);

  // Keyboard shortcuts Ctrl+Z / Ctrl+Y
  useEffect(() => {
    if (!token) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
          undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
          redo();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [token, undo, redo]);

  // Lade Auth-Einstellungen (Admin-E-Mails, Google Client ID, Resend-Status)
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    async function loadSettings() {
      try {
        const res = await fetch(`${CMS_API_BASE}/api/admin/settings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          adminEmails?: string[];
          googleClientId?: string;
          hasResendKey?: boolean;
        };
        if (!cancelled) {
          if (data.adminEmails?.length) setAdminEmailsText(data.adminEmails.join('\n'));
          setGoogleClientIdInput(data.googleClientId || '');
          setHasResendKey(Boolean(data.hasResendKey));
        }
      } catch {
        // ignore
      }
      try {
        const mailRes = await fetch(`${CMS_API_BASE}/api/admin/mail?folder=inbox`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        if (mailRes.ok) {
          const mailData = (await mailRes.json()) as { unreadCount?: number };
          if (!cancelled) setUnreadMailCount(Number(mailData.unreadCount || 0));
        }
      } catch {
        // ignore
      }
    }
    loadSettings();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleSaveAuthSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const emails = adminEmailsText
      .split(/[\n,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.includes('@'));
    if (emails.length === 0) {
      showToast('Bitte mindestens eine gültige Admin-E-Mail angeben.');
      return;
    }
    try {
      const res = await fetch(`${CMS_API_BASE}/api/admin/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          adminEmails: emails,
          googleClientId: googleClientIdInput.trim(),
          ...(resendApiKeyInput.trim() ? { resendApiKey: resendApiKeyInput.trim() } : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        showToast(data.error || 'Einstellungen konnten nicht gespeichert werden.');
        return;
      }
      if (resendApiKeyInput.trim()) {
        setHasResendKey(true);
        setResendApiKeyInput('');
      }
      showToast('Login-Einstellungen gespeichert und sofort auf /admin aktiv!');
    } catch {
      showToast('Netzwerkfehler beim Speichern der Login-Einstellungen.');
    }
  };

  const handleLogout = () => {
    setStoredAdminToken(null);
    setToken(null);
    navigate('/admin', { replace: true });
  };

  const handlePublish = async () => {
    if (!token) return;
    const res = await publishToCloud(token);
    if (res.ok) {
      showToast('Erfolgreich veröffentlicht! Alle Änderungen sind jetzt live auf kinomuseumberlin.de.');
    } else {
      showToast(`Fehler beim Veröffentlichen: ${res.error || 'Unbekannt'}`);
    }
  };

  const handleMediaUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    for (const file of Array.from(files)) {
      try {
        const dataUrl = await compressImageFile(file);
        updateContent((prev) => ({
          ...prev,
          mediaLibrary: [{ name: file.name, url: dataUrl }, ...prev.mediaLibrary],
        }));
        showToast(`Bild „${file.name}“ zur Mediathek hinzugefügt.`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Upload fehlgeschlagen.');
      }
    }
    e.target.value = '';
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kinomuseum-berlin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup als JSON heruntergeladen.');
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteContent;
        replaceContent(parsed);
        showToast('Backup geladen! Klicke auf „Veröffentlichen“, um es live zu schalten.');
      } catch {
        showToast('Ungültige JSON-Datei.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const moveHomeSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= content.home.sectionOrder.length) return;
    updateContent((prev) => {
      const arr = [...prev.home.sectionOrder];
      const [moved] = arr.splice(index, 1);
      arr.splice(target, 0, moved);
      return { ...prev, home: { ...prev.home, sectionOrder: arr } };
    });
  };

  const moveChronicleEvent = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= content.chronicleEvents.length) return;
    updateContent((prev) => {
      const arr = [...prev.chronicleEvents];
      const [moved] = arr.splice(index, 1);
      arr.splice(target, 0, moved);
      return { ...prev, chronicleEvents: arr };
    });
  };

  const toggleHomeSectionVisibility = (id: HomeSectionId) => {
    updateContent((prev) => {
      const hidden = prev.home.hiddenSections.includes(id)
        ? prev.home.hiddenSections.filter((s) => s !== id)
        : [...prev.home.hiddenSections, id];
      return { ...prev, home: { ...prev.home, hiddenSections: hidden } };
    });
  };

  const renderImagePicker = (label: string, value: string, onChange: (val: string) => void) => (
    <div className="studio-field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {!content.mediaLibrary.some((m) => m.url === value) && (
          <option value={value}>Aktuelles Bild ({value.slice(0, 32)})</option>
        )}
        {content.mediaLibrary.map((m, i) => (
          <option key={i} value={m.url}>
            {m.name}
          </option>
        ))}
      </select>
    </div>
  );

  /* =========================================================================
     AUTH GUARD -> /admin
     ========================================================================= */
  if (!token) {
    return <Navigate to="/admin" replace />;
  }

  /* =========================================================================
     STUDIO WORKSPACE
     ========================================================================= */
  return (
    <div className="studio-shell">
      {/* Top Toolbar */}
      <header className="studio-topbar">
        <div className="studio-topbar__group">
          <span className="studio-brand">KMB STUDIO</span>
          <select
            className="studio-select"
            aria-label="Seite für Vorschau wählen"
            value={previewPage}
            onChange={(e) => {
              setCustomPreviewPath(null);
              setPreviewPage(e.target.value as PreviewPageId);
            }}
          >
            <option value="home">Seite: Startseite (/)</option>
            <option value="museum">Seite: Das Museum (/museum)</option>
            <option value="sammlung">Seite: Sammlung (/sammlung)</option>
            <option value="ausstellung">Seite: Ausstellung (/ausstellung)</option>
            <option value="veranstaltungen">Seite: Veranstaltungen (/veranstaltungen)</option>
            <option value="kinogeschichte">Seite: Kinogeschichte (/kinogeschichte)</option>
            <option value="verein">Seite: Der Verein (/verein)</option>
            <option value="besuch">Seite: Besuch &amp; Kontakt (/besuch)</option>
            <option value="impressum">Seite: Impressum (/impressum)</option>
            <option value="datenschutz">Seite: Datenschutz (/datenschutz)</option>
          </select>
        </div>

        <div className="studio-topbar__group">
          <button
            type="button"
            className={`studio-icon-btn ${viewport === 'desktop' ? 'studio-icon-btn--active' : ''}`}
            onClick={() => setViewport('desktop')}
            title="Desktop-Ansicht"
          >
            <Monitor size={16} />
          </button>
          <button
            type="button"
            className={`studio-icon-btn ${viewport === 'tablet' ? 'studio-icon-btn--active' : ''}`}
            onClick={() => setViewport('tablet')}
            title="Tablet-Ansicht (768px)"
          >
            <Tablet size={16} />
          </button>
          <button
            type="button"
            className={`studio-icon-btn ${viewport === 'mobile' ? 'studio-icon-btn--active' : ''}`}
            onClick={() => setViewport('mobile')}
            title="Smartphone-Ansicht (390px)"
          >
            <Smartphone size={16} />
          </button>

          <button
            type="button"
            className="studio-icon-btn"
            onClick={undo}
            disabled={!canUndo}
            title="Rückgängig (Strg+Z)"
          >
            <Undo2 size={16} />
          </button>
          <button
            type="button"
            className="studio-icon-btn"
            onClick={redo}
            disabled={!canRedo}
            title="Wiederholen (Strg+Y)"
          >
            <Redo2 size={16} />
          </button>
        </div>

        <div className="studio-topbar__group">
          <span
            className={`studio-status-pill ${
              isDirty ? 'studio-status-pill--dirty' : lastPublishedAt ? 'studio-status-pill--saved' : ''
            }`}
          >
            {isDirty ? 'Entwurf (nicht live)' : lastPublishedAt ? 'Live gespeichert' : 'Bereit'}
          </span>

          <a href="/" target="_blank" rel="noopener noreferrer" className="studio-icon-btn" title="Live-Website öffnen">
            <ExternalLink size={15} />
            <span>Live</span>
          </a>

          <button
            type="button"
            className="studio-publish-btn"
            onClick={handlePublish}
            disabled={isSyncing}
          >
            <Save size={15} />
            <span>{isSyncing ? 'Speichere…' : 'Veröffentlichen'}</span>
          </button>

          <button type="button" className="studio-icon-btn" onClick={handleLogout} title="Abmelden">
            <LogOut size={15} />
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="studio-body">
        {/* Left Wix-style Tool Rail */}
        <nav className="studio-rail" aria-label="Editor-Werkzeuge">
          {(
            [
              ['home', 'Startseite', Layout],
              ['design', 'Design', Palette],
              ['sammlung', 'Sammlung', Layers],
              ['ausstellungen', 'Ausst.', Film],
              ['chronik', 'Events', Calendar],
              ['geschichte', 'Historie', BookOpen],
              ['verein', 'Verein', Users],
              ['medien', 'Medien', ImageIcon],
              ['postfach', 'Postfach', Mail],
              ['system', 'System', Settings],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              className={`studio-rail__btn ${activeTab === id ? 'studio-rail__btn--active' : ''}`}
              style={{ position: 'relative' }}
              onClick={() => {
                setCustomPreviewPath(null);
                setActiveTab(id);
                if (id === 'home') setPreviewPage('home');
                if (id === 'sammlung') setPreviewPage('sammlung');
                if (id === 'ausstellungen') setPreviewPage('ausstellung');
                if (id === 'chronik') setPreviewPage('veranstaltungen');
                if (id === 'geschichte') setPreviewPage('kinogeschichte');
                if (id === 'verein') setPreviewPage('verein');
              }}
            >
              <Icon size={19} />
              <span>{label}</span>
              {id === 'postfach' && unreadMailCount > 0 && (
                <span className="studio-rail__badge">{unreadMailCount}</span>
              )}
            </button>
          ))}
        </nav>

        {activeTab === 'postfach' ? (
          <AdminMailbox
            token={token}
            onToast={showToast}
            onUnreadChange={setUnreadMailCount}
          />
        ) : (
          <>
        {/* Inspector Sidebar */}
        <aside className="studio-inspector">
          <div className="studio-inspector__header">
            <h2 className="studio-inspector__title">
              {activeTab === 'home' && 'Startseite & Abschnitte'}
              {activeTab === 'design' && 'Design & Farbpalette'}
              {activeTab === 'sammlung' && `Sammlung (${content.collection.length})`}
              {activeTab === 'ausstellungen' && `Ausstellungen (${content.exhibitions.length})`}
              {activeTab === 'chronik' && `Veranstaltungen (${content.chronicleEvents.length})`}
              {activeTab === 'geschichte' && `Kinogeschichte (${content.historyChapters.length})`}
              {activeTab === 'verein' && 'Verein, Besuch & Kontakt'}
              {activeTab === 'medien' && `Mediathek (${content.mediaLibrary.length})`}
              {activeTab === 'system' && 'Sicherheit & Backup'}
            </h2>
          </div>

          <div className="studio-inspector__content">
            {/* TAB 1: STARTSEITE & SECTION ORDER */}
            {activeTab === 'home' && (
              <>
                <div className="studio-card">
                  <h3 className="studio-card__title">Abschnitte anordnen &amp; ein-/ausblenden</h3>
                  {content.home.sectionOrder.map((secId, idx) => {
                    const isHidden = content.home.hiddenSections.includes(secId);
                    return (
                      <div
                        key={secId}
                        className={`studio-section-row ${
                          activeHomeSection === secId ? 'studio-section-row--active' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setActiveHomeSection(secId);
                            selectStudioBlock(secId);
                          }}
                          style={{
                            background: 'none',
                            border: 0,
                            color: isHidden ? '#777' : '#f0ede4',
                            textAlign: 'left',
                            cursor: 'pointer',
                            fontSize: '0.82rem',
                            flex: 1,
                          }}
                        >
                          {SECTION_NAMES[secId]}
                        </button>
                        <button
                          type="button"
                          className="studio-mini-btn"
                          onClick={() => moveHomeSection(idx, -1)}
                          title="Nach oben"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="studio-mini-btn"
                          onClick={() => moveHomeSection(idx, 1)}
                          title="Nach unten"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="studio-mini-btn"
                          onClick={() => toggleHomeSectionVisibility(secId)}
                          title={isHidden ? 'Einblenden' : 'Ausblenden'}
                        >
                          {isHidden ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {activeHomeSection === 'hero' && (
                  <div className="studio-card">
                    <h3 className="studio-card__title">Hero-Bereich bearbeiten</h3>
                    <div className="studio-field">
                      <label>Ankündigungsleiste über Überschrift (leer = ausgeblendet)</label>
                      <input
                        type="text"
                        placeholder="z. B. 70mm-Sondervorführung am 25. Mai im ALEXA"
                        value={content.home.hero.announcementText || ''}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              hero: { ...p.home.hero, announcementText: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Ankündigung Link-URL (optional, z. B. /veranstaltungen)</label>
                      <input
                        type="text"
                        placeholder="/veranstaltungen oder https://…"
                        value={content.home.hero.announcementLinkUrl || ''}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              hero: { ...p.home.hero, announcementLinkUrl: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Ankündigung Link-Text (optional)</label>
                      <input
                        type="text"
                        placeholder="z. B. Mehr erfahren"
                        value={content.home.hero.announcementLinkLabel || ''}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              hero: { ...p.home.hero, announcementLinkLabel: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Überschrift Zeile 1</label>
                      <input
                        type="text"
                        value={content.home.hero.line1}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: { ...p.home, hero: { ...p.home.hero, line1: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Überschrift Zeile 2</label>
                      <input
                        type="text"
                        value={content.home.hero.line2}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: { ...p.home, hero: { ...p.home.hero, line2: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Unterzeile 1 (kursiv)</label>
                      <input
                        type="text"
                        value={content.home.hero.subtitleLine1}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              hero: { ...p.home.hero, subtitleLine1: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Unterzeile 2 (kursiv)</label>
                      <input
                        type="text"
                        value={content.home.hero.subtitleLine2}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              hero: { ...p.home.hero, subtitleLine2: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    {renderImagePicker('Projektor-Hintergrundbild', content.home.hero.projectorImage, (url) =>
                      updateContent((p) => ({
                        ...p,
                        home: { ...p.home, hero: { ...p.home.hero, projectorImage: url } },
                      })),
                    )}
                  </div>
                )}

                {activeHomeSection === 'museum' && (
                  <div className="studio-card">
                    <h3 className="studio-card__title">Abschnitt „Das Museum“</h3>
                    <div className="studio-field">
                      <label>Überschrift</label>
                      <input
                        type="text"
                        value={content.home.museumSpread.heading}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              museumSpread: { ...p.home.museumSpread, heading: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Redaktionstext</label>
                      <textarea
                        value={content.home.museumSpread.body}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              museumSpread: { ...p.home.museumSpread, body: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Button-Text</label>
                      <input
                        type="text"
                        value={content.home.museumSpread.ctaLabel}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              museumSpread: { ...p.home.museumSpread, ctaLabel: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    {renderImagePicker('Linkes S/W-Foto', content.home.museumSpread.photoImage, (url) =>
                      updateContent((p) => ({
                        ...p,
                        home: {
                          ...p.home,
                          museumSpread: { ...p.home.museumSpread, photoImage: url },
                        },
                      })),
                    )}
                    {renderImagePicker('Rechtes Halftone-Motiv', content.home.museumSpread.halftoneImage, (url) =>
                      updateContent((p) => ({
                        ...p,
                        home: {
                          ...p.home,
                          museumSpread: { ...p.home.museumSpread, halftoneImage: url },
                        },
                      })),
                    )}
                  </div>
                )}

                {activeHomeSection === 'pillars' && (
                  <div className="studio-card">
                    <h3 className="studio-card__title">Kino zum Anfassen (3 Säulen)</h3>
                    <div className="studio-field">
                      <label>Überschrift</label>
                      <input
                        type="text"
                        value={content.home.pillars.heading}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: { ...p.home, pillars: { ...p.home.pillars, heading: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Einleitung</label>
                      <textarea
                        value={content.home.pillars.lead}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: { ...p.home, pillars: { ...p.home.pillars, lead: e.target.value } },
                          }))
                        }
                      />
                    </div>
                    {content.home.pillars.items.map((item, idx) => (
                      <div key={idx} className="studio-card" style={{ background: '#141414' }}>
                        <div className="studio-field">
                          <label>Säule {item.num} – Titel</label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              updateContent((p) => {
                                const items = [...p.home.pillars.items];
                                items[idx] = { ...items[idx], title: e.target.value };
                                return { ...p, home: { ...p.home, pillars: { ...p.home.pillars, items } } };
                              })
                            }
                          />
                        </div>
                        <div className="studio-field">
                          <label>Beschreibung</label>
                          <textarea
                            value={item.text}
                            onChange={(e) =>
                              updateContent((p) => {
                                const items = [...p.home.pillars.items];
                                items[idx] = { ...items[idx], text: e.target.value };
                                return { ...p, home: { ...p.home, pillars: { ...p.home.pillars, items } } };
                              })
                            }
                          />
                        </div>
                      </div>
                    ))}
                    {renderImagePicker('Panorama-Foto', content.home.pillars.panoramaImage, (url) =>
                      updateContent((p) => ({
                        ...p,
                        home: { ...p.home, pillars: { ...p.home.pillars, panoramaImage: url } },
                      })),
                    )}
                  </div>
                )}

                {activeHomeSection === 'collection' && (
                  <div className="studio-card">
                    <h3 className="studio-card__title">Sammlungs-Einblick</h3>
                    <div className="studio-field">
                      <label>Überschrift</label>
                      <input
                        type="text"
                        value={content.home.collectionSection.heading}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              collectionSection: { ...p.home.collectionSection, heading: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Button-Text</label>
                      <input
                        type="text"
                        value={content.home.collectionSection.ctaLabel}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              collectionSection: { ...p.home.collectionSection, ctaLabel: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                )}

                {activeHomeSection === 'program' && (
                  <div className="studio-card">
                    <h3 className="studio-card__title">Programm &amp; Chronik</h3>
                    <div className="studio-field">
                      <label>Überschrift</label>
                      <input
                        type="text"
                        value={content.home.programSection.heading}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              programSection: { ...p.home.programSection, heading: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Samstagstreffen-Hinweis</label>
                      <textarea
                        value={content.vereinInfo.exhibitionLocation.saturdayMeeting}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            vereinInfo: {
                              ...p.vereinInfo,
                              exhibitionLocation: {
                                ...p.vereinInfo.exhibitionLocation,
                                saturdayMeeting: e.target.value,
                              },
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                )}

                {activeHomeSection === 'visit' && (
                  <div className="studio-card">
                    <h3 className="studio-card__title">Besuch &amp; Spende</h3>
                    <div className="studio-field">
                      <label>Besuchsbox Überschrift</label>
                      <input
                        type="text"
                        value={content.home.visitSection.heading}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              visitSection: { ...p.home.visitSection, heading: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Spenden-Überschrift</label>
                      <input
                        type="text"
                        value={content.home.visitSection.supportHeading}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              visitSection: { ...p.home.visitSection, supportHeading: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Spendentext</label>
                      <textarea
                        value={content.home.visitSection.supportBody}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            home: {
                              ...p.home,
                              visitSection: { ...p.home.visitSection, supportBody: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* TAB 2: DESIGN & COLORS */}
            {activeTab === 'design' && (
              <div className="studio-card">
                <h3 className="studio-card__title">Farbpalette (Live-Vorschau)</h3>
                {(
                  [
                    ['black', 'Tiefschwarz (Hintergrund)'],
                    ['ivory', 'Elfenbein (Papier)'],
                    ['red', 'Kinorot (Akzent)'],
                    ['paperGray', 'Papiergrau (Sekundär)'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="studio-field">
                    <label>{label}</label>
                    <div className="studio-color-row">
                      <input
                        type="color"
                        value={content.theme[key]}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            theme: { ...p.theme, [key]: e.target.value },
                          }))
                        }
                      />
                      <input
                        type="text"
                        value={content.theme[key]}
                        onChange={(e) =>
                          updateContent((p) => ({
                            ...p,
                            theme: { ...p.theme, [key]: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={content.theme.filmGrain}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        theme: { ...p.theme, filmGrain: e.target.checked },
                      }))
                    }
                  />
                  <span>Analoge Filmkörnung auf dunklen Flächen anzeigen</span>
                </label>
              </div>
            )}

            {/* TAB 3: SAMMLUNG CRUD */}
            {activeTab === 'sammlung' && (
              <>
                <button
                  type="button"
                  className="studio-publish-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() =>
                    updateContent((p) => ({
                      ...p,
                      collection: [
                        {
                          id: `exponat-${Date.now()}`,
                          archiveNumber: `KMB-ARC-${String(p.collection.length + 1).padStart(2, '0')}`,
                          category: 'Projektionstechnik',
                          title: 'Neuer Sammlungsbereich',
                          era: 'Zeitraum',
                          formatSpec: '35 mm',
                          image: '/images/ueber-uns-technik.jpg',
                          imageAlt: 'Neues Exponat',
                          shortDescription: 'Kurze Beschreibung des Sammlungsbereichs.',
                          details: ['Detailpunkt 1'],
                          aspect: 'wide',
                        },
                        ...p.collection,
                      ],
                    }))
                  }
                >
                  <Plus size={16} />
                  <span>Neues Exponat hinzufügen</span>
                </button>

                {content.collection.map((item, idx) => (
                  <div key={item.id} className="studio-card">
                    <div className="studio-card__head">
                      <h3 className="studio-card__title">{item.archiveNumber}</h3>
                      <button
                        type="button"
                        className="studio-mini-btn studio-mini-btn--danger"
                        onClick={() =>
                          updateContent((p) => ({
                            ...p,
                            collection: p.collection.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="studio-field">
                      <label>Titel</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.collection];
                            next[idx] = { ...next[idx], title: e.target.value };
                            return { ...p, collection: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Archivnummer</label>
                      <input
                        type="text"
                        value={item.archiveNumber}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.collection];
                            next[idx] = { ...next[idx], archiveNumber: e.target.value };
                            return { ...p, collection: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Kategorie</label>
                      <select
                        value={item.category}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.collection];
                            next[idx] = {
                              ...next[idx],
                              category: e.target.value as SiteContent['collection'][number]['category'],
                            };
                            return { ...p, collection: next };
                          })
                        }
                      >
                        <option value="Projektionstechnik">Projektionstechnik</option>
                        <option value="Filmformate">Filmformate</option>
                        <option value="Filmtheater-Archiv">Filmtheater-Archiv</option>
                        <option value="Plakatkunst & Literatur">Plakatkunst &amp; Literatur</option>
                      </select>
                    </div>
                    <div className="studio-field">
                      <label>Beschreibung</label>
                      <textarea
                        value={item.shortDescription}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.collection];
                            next[idx] = { ...next[idx], shortDescription: e.target.value };
                            return { ...p, collection: next };
                          })
                        }
                      />
                    </div>
                    {renderImagePicker('Foto', item.image, (url) =>
                      updateContent((p) => {
                        const next = [...p.collection];
                        next[idx] = { ...next[idx], image: url };
                        return { ...p, collection: next };
                      }),
                    )}
                  </div>
                ))}
              </>
            )}

            {/* TAB 4: AUSSTELLUNGEN CRUD */}
            {activeTab === 'ausstellungen' && (
              <>
                <button
                  type="button"
                  className="studio-publish-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() =>
                    updateContent((p) => ({
                      ...p,
                      exhibitions: [
                        ...p.exhibitions,
                        {
                          id: `ausstellung-${Date.now()}`,
                          status: 'Archiv',
                          period: '2026',
                          title: 'Neue Ausstellung',
                          location: 'Berlin',
                          image: '/images/ausstellung-innen.jpg',
                          imageAlt: 'Ausstellungsansicht',
                          description: 'Beschreibung der Ausstellung.',
                          highlights: ['Highlight 1'],
                        },
                      ],
                    }))
                  }
                >
                  <Plus size={16} />
                  <span>Neue Ausstellung hinzufügen</span>
                </button>

                {content.exhibitions.map((ex, idx) => (
                  <div key={ex.id} className="studio-card">
                    <div className="studio-card__head">
                      <h3 className="studio-card__title">{ex.status}</h3>
                      <button
                        type="button"
                        className="studio-mini-btn studio-mini-btn--danger"
                        onClick={() =>
                          updateContent((p) => ({
                            ...p,
                            exhibitions: p.exhibitions.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="studio-field">
                      <label>Titel</label>
                      <input
                        type="text"
                        value={ex.title}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.exhibitions];
                            next[idx] = { ...next[idx], title: e.target.value };
                            return { ...p, exhibitions: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Zeitraum</label>
                      <input
                        type="text"
                        value={ex.period}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.exhibitions];
                            next[idx] = { ...next[idx], period: e.target.value };
                            return { ...p, exhibitions: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Ort</label>
                      <input
                        type="text"
                        value={ex.location}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.exhibitions];
                            next[idx] = { ...next[idx], location: e.target.value };
                            return { ...p, exhibitions: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Beschreibung</label>
                      <textarea
                        value={ex.description}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.exhibitions];
                            next[idx] = { ...next[idx], description: e.target.value };
                            return { ...p, exhibitions: next };
                          })
                        }
                      />
                    </div>
                    {renderImagePicker('Foto', ex.image, (url) =>
                      updateContent((p) => {
                        const next = [...p.exhibitions];
                        next[idx] = { ...next[idx], image: url };
                        return { ...p, exhibitions: next };
                      }),
                    )}
                  </div>
                ))}
              </>
            )}

            {/* TAB 5: VERANSTALTUNGEN / CHRONIK CRUD */}
            {activeTab === 'chronik' && (
              <>
                <button
                  type="button"
                  className="studio-publish-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() =>
                    updateContent((p) => ({
                      ...p,
                      chronicleEvents: [
                        {
                          id: `event-${Date.now()}`,
                          year: new Date().getFullYear(),
                          dateLabel: 'Neues Datum',
                          timeLabel: '19:00 Uhr',
                          title: 'Neue Veranstaltung',
                          location: 'ALEXA Shopping Center, 2. OG',
                          city: 'Berlin',
                          category: 'Vorführung',
                          description: 'Kurzbeschreibung der Veranstaltung.',
                          details: '',
                          admission: '',
                          image: '',
                          imageCaption: '',
                          linkUrl: '',
                          linkLabel: '',
                        },
                        ...p.chronicleEvents,
                      ],
                    }))
                  }
                >
                  <Plus size={16} />
                  <span>Neue Veranstaltung hinzufügen</span>
                </button>

                {content.chronicleEvents.map((ev, idx) => (
                  <div key={ev.id} className="studio-card">
                    <div className="studio-card__head">
                      <h3 className="studio-card__title">
                        {ev.dateLabel}
                        {ev.timeLabel?.trim() ? ` · ${ev.timeLabel.trim()}` : ''}
                      </h3>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className="studio-mini-btn"
                          disabled={idx === 0}
                          title="Event nach oben verschieben"
                          onClick={() => moveChronicleEvent(idx, -1)}
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          className="studio-mini-btn"
                          disabled={idx === content.chronicleEvents.length - 1}
                          title="Event nach unten verschieben"
                          onClick={() => moveChronicleEvent(idx, 1)}
                        >
                          <ArrowDown size={13} />
                        </button>
                        <button
                          type="button"
                          className="studio-mini-btn"
                          title="Event-Unterseite in der Vorschau öffnen"
                          onClick={() => {
                            setPreviewPage('veranstaltungen');
                            setCustomPreviewPath(`/veranstaltungen/${ev.id}`);
                          }}
                        >
                          <ExternalLink size={13} />
                        </button>
                        <button
                          type="button"
                          className="studio-mini-btn studio-mini-btn--danger"
                          onClick={() =>
                            updateContent((p) => ({
                              ...p,
                              chronicleEvents: p.chronicleEvents.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <div className="studio-field">
                      <label>Titel</label>
                      <input
                        type="text"
                        value={ev.title}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], title: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Datum</label>
                      <input
                        type="text"
                        value={ev.dateLabel}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], dateLabel: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Uhrzeit (optional)</label>
                      <input
                        type="text"
                        placeholder="z. B. 19:00 Uhr oder 18:00 – 21:00 Uhr"
                        value={ev.timeLabel || ''}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], timeLabel: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Adresse / Ort</label>
                      <input
                        type="text"
                        placeholder="z. B. ALEXA Shopping Center, 2. OG"
                        value={ev.location}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], location: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Stadt</label>
                      <input
                        type="text"
                        placeholder="z. B. Berlin"
                        value={ev.city || ''}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], city: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Kategorie</label>
                      <select
                        value={ev.category}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = {
                              ...next[idx],
                              category: e.target.value as SiteContent['chronicleEvents'][number]['category'],
                            };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      >
                        <option value="70mm-Festival">70mm-Festival</option>
                        <option value="Vorführung">Vorführung</option>
                        <option value="Ausstellung">Ausstellung</option>
                        <option value="Workshop">Workshop</option>
                        <option value="Kooperation">Kooperation</option>
                      </select>
                    </div>
                    <div className="studio-field">
                      <label>Kurzbeschreibung (Übersicht &amp; Unterseite)</label>
                      <textarea
                        value={ev.description || ''}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], description: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Ausführliche Infos (Event-Unterseite)</label>
                      <textarea
                        placeholder="Weitere Informationen, Programm, Ablauf, Gäste… (Leerzeile = neuer Absatz)"
                        value={ev.details || ''}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], details: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Eintritt / Hinweis (optional)</label>
                      <input
                        type="text"
                        placeholder="z. B. Eintritt frei oder 12 € / 8 € ermäßigt"
                        value={ev.admission || ''}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], admission: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Bild / Plakat (Event-Unterseite)</label>
                      <select
                        value={ev.image || ''}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], image: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      >
                        <option value="">Kein Bild (typografische Datums-Kachel)</option>
                        {ev.image && !content.mediaLibrary.some((m) => m.url === ev.image) && (
                          <option value={ev.image}>Aktuelles Bild ({ev.image.slice(0, 32)})</option>
                        )}
                        {content.mediaLibrary.map((m, i) => (
                          <option key={i} value={m.url}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {ev.image && (
                      <div className="studio-field">
                        <label>Bildunterschrift (optional)</label>
                        <input
                          type="text"
                          placeholder="z. B. Foto: Kinomuseum Berlin e. V."
                          value={ev.imageCaption || ''}
                          onChange={(e) =>
                            updateContent((p) => {
                              const next = [...p.chronicleEvents];
                              next[idx] = { ...next[idx], imageCaption: e.target.value };
                              return { ...p, chronicleEvents: next };
                            })
                          }
                        />
                      </div>
                    )}
                    <div className="studio-field">
                      <label>Link-URL (optional, z. B. Tickets / Infos)</label>
                      <input
                        type="url"
                        placeholder="https://…"
                        value={ev.linkUrl || ''}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], linkUrl: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Link-Beschriftung (optional)</label>
                      <input
                        type="text"
                        placeholder="z. B. Tickets & Infos"
                        value={ev.linkLabel || ''}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.chronicleEvents];
                            next[idx] = { ...next[idx], linkLabel: e.target.value };
                            return { ...p, chronicleEvents: next };
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* TAB 6: KINOGESCHICHTE CRUD */}
            {activeTab === 'geschichte' && (
              <>
                <button
                  type="button"
                  className="studio-publish-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() =>
                    updateContent((p) => ({
                      ...p,
                      historyChapters: [
                        ...p.historyChapters,
                        {
                          year: '2026',
                          eraLabel: 'Neue Epoche',
                          title: 'Neues Kapitel',
                          summary: 'Zusammenfassung.',
                          details: 'Weiterführender Text.',
                          image: '/images/ausstellung-innen.jpg',
                          imageAlt: 'Historisches Bild',
                          imageCaption: 'Bildunterschrift',
                          theme: p.historyChapters.length % 2 === 0 ? 'dark' : 'ivory',
                        },
                      ],
                    }))
                  }
                >
                  <Plus size={16} />
                  <span>Neues Kapitel hinzufügen</span>
                </button>

                {content.historyChapters.map((ch, idx) => (
                  <div key={idx} className="studio-card">
                    <div className="studio-card__head">
                      <h3 className="studio-card__title">Jahr {ch.year}</h3>
                      <button
                        type="button"
                        className="studio-mini-btn studio-mini-btn--danger"
                        onClick={() =>
                          updateContent((p) => ({
                            ...p,
                            historyChapters: p.historyChapters.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="studio-field">
                      <label>Jahreszahl</label>
                      <input
                        type="text"
                        value={ch.year}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.historyChapters];
                            next[idx] = { ...next[idx], year: e.target.value };
                            return { ...p, historyChapters: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Überschrift</label>
                      <input
                        type="text"
                        value={ch.title}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.historyChapters];
                            next[idx] = { ...next[idx], title: e.target.value };
                            return { ...p, historyChapters: next };
                          })
                        }
                      />
                    </div>
                    <div className="studio-field">
                      <label>Zusammenfassung</label>
                      <textarea
                        value={ch.summary}
                        onChange={(e) =>
                          updateContent((p) => {
                            const next = [...p.historyChapters];
                            next[idx] = { ...next[idx], summary: e.target.value };
                            return { ...p, historyChapters: next };
                          })
                        }
                      />
                    </div>
                    {renderImagePicker('Kapitel-Foto', ch.image, (url) =>
                      updateContent((p) => {
                        const next = [...p.historyChapters];
                        next[idx] = { ...next[idx], image: url };
                        return { ...p, historyChapters: next };
                      }),
                    )}
                  </div>
                ))}
              </>
            )}

            {/* TAB 7: VEREIN, BESUCH & KONTAKT */}
            {activeTab === 'verein' && (
              <>
                <div className="studio-card">
                  <h3 className="studio-card__title">Ausstellungsstandort &amp; Öffnungszeiten</h3>
                  <div className="studio-field">
                    <label>Standort</label>
                    <input
                      type="text"
                      value={content.vereinInfo.exhibitionLocation.venue}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            exhibitionLocation: {
                              ...p.vereinInfo.exhibitionLocation,
                              venue: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Etage / Zusatz</label>
                    <input
                      type="text"
                      value={content.vereinInfo.exhibitionLocation.floor}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            exhibitionLocation: {
                              ...p.vereinInfo.exhibitionLocation,
                              floor: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Straße &amp; Hausnummer</label>
                    <input
                      type="text"
                      value={content.vereinInfo.exhibitionLocation.street}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            exhibitionLocation: {
                              ...p.vereinInfo.exhibitionLocation,
                              street: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>PLZ &amp; Stadt</label>
                    <input
                      type="text"
                      value={content.vereinInfo.exhibitionLocation.zipCity}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            exhibitionLocation: {
                              ...p.vereinInfo.exhibitionLocation,
                              zipCity: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Stadtteil / Lage</label>
                    <input
                      type="text"
                      value={content.vereinInfo.exhibitionLocation.district}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            exhibitionLocation: {
                              ...p.vereinInfo.exhibitionLocation,
                              district: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Öffnungszeiten</label>
                    <input
                      type="text"
                      value={content.vereinInfo.exhibitionLocation.hoursNote}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            exhibitionLocation: {
                              ...p.vereinInfo.exhibitionLocation,
                              hoursNote: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Eintritt</label>
                    <input
                      type="text"
                      value={content.vereinInfo.exhibitionLocation.admission}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            exhibitionLocation: {
                              ...p.vereinInfo.exhibitionLocation,
                              admission: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Samstagstreffen (Text)</label>
                    <textarea
                      value={content.vereinInfo.exhibitionLocation.saturdayMeeting}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            exhibitionLocation: {
                              ...p.vereinInfo.exhibitionLocation,
                              saturdayMeeting: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Öffnungszeiten-Hinweis (Besuch-Seite)</label>
                    <textarea
                      value={content.vereinInfo.exhibitionLocation.hoursDetail}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            exhibitionLocation: {
                              ...p.vereinInfo.exhibitionLocation,
                              hoursDetail: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Eintritt-Hinweis (Besuch-Seite)</label>
                    <textarea
                      value={content.vereinInfo.exhibitionLocation.admissionDetail}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            exhibitionLocation: {
                              ...p.vereinInfo.exhibitionLocation,
                              admissionDetail: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="studio-card">
                  <h3 className="studio-card__title">Postanschrift (Verein)</h3>
                  <div className="studio-field">
                    <label>Straße &amp; Hausnummer</label>
                    <input
                      type="text"
                      value={content.vereinInfo.postalAddress.street}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            postalAddress: {
                              ...p.vereinInfo.postalAddress,
                              street: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>PLZ &amp; Stadt</label>
                    <input
                      type="text"
                      value={content.vereinInfo.postalAddress.zipCity}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            postalAddress: {
                              ...p.vereinInfo.postalAddress,
                              zipCity: e.target.value,
                            },
                          },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="studio-card">
                  <h3 className="studio-card__title">Kontakt &amp; Social Media</h3>
                  <div className="studio-field">
                    <label>E-Mail</label>
                    <input
                      type="email"
                      value={content.vereinInfo.contact.email}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            contact: { ...p.vereinInfo.contact, email: e.target.value },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Telefon</label>
                    <input
                      type="text"
                      value={content.vereinInfo.contact.phone}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            contact: { ...p.vereinInfo.contact, phone: e.target.value },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Instagram URL</label>
                    <input
                      type="url"
                      value={content.vereinInfo.contact.instagram}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            contact: { ...p.vereinInfo.contact, instagram: e.target.value },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Facebook URL</label>
                    <input
                      type="url"
                      value={content.vereinInfo.contact.facebook}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            contact: { ...p.vereinInfo.contact, facebook: e.target.value },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Letterboxd URL</label>
                    <input
                      type="url"
                      placeholder="https://letterboxd.com/kinomuseumbrln/"
                      value={content.vereinInfo.contact.letterboxd || ''}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            contact: { ...p.vereinInfo.contact, letterboxd: e.target.value },
                          },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="studio-card">
                  <h3 className="studio-card__title">Spendenkonto &amp; Beitrag</h3>
                  <div className="studio-field">
                    <label>IBAN</label>
                    <input
                      type="text"
                      value={content.vereinInfo.bank.iban}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            bank: { ...p.vereinInfo.bank, iban: e.target.value },
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="studio-field">
                    <label>Jahresbeitrag</label>
                    <input
                      type="text"
                      value={content.vereinInfo.bank.annualFee}
                      onChange={(e) =>
                        updateContent((p) => ({
                          ...p,
                          vereinInfo: {
                            ...p.vereinInfo,
                            bank: { ...p.vereinInfo.bank, annualFee: e.target.value },
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </>
            )}

            {/* TAB 8: MEDIATHEK */}
            {activeTab === 'medien' && (
              <>
                <label className="studio-publish-btn" style={{ width: '100%', justifyContent: 'center' }}>
                  <Upload size={15} />
                  <span>Eigenes Bild hochladen</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMediaUpload}
                    style={{ display: 'none' }}
                  />
                </label>
                <p style={{ fontSize: '0.78rem', color: '#b8b4ab', margin: 0 }}>
                  Hochgeladene Bilder werden automatisch optimiert und stehen direkt in allen
                  Bild-Auswahlfeldern (Hero, Museum, Sammlung, Ausstellungen, Geschichte) bereit.
                </p>

                <div className="studio-media-grid">
                  {content.mediaLibrary.map((m, i) => (
                    <div key={i} className="studio-media-tile">
                      <img src={m.url} alt={m.name} loading="lazy" />
                      <span className="studio-media-tile__label" title={m.name}>
                        {m.name}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* TAB 9: SYSTEM & BACKUP */}
            {activeTab === 'system' && (
              <>
                <form className="studio-card" onSubmit={handleSaveAuthSettings}>
                  <h3 className="studio-card__title">Login &amp; Zugang (/admin)</h3>
                  <div className="studio-field">
                    <label>Freigeschaltete Admin-E-Mails (eine pro Zeile)</label>
                    <textarea
                      value={adminEmailsText}
                      onChange={(e) => setAdminEmailsText(e.target.value)}
                      placeholder="karl.johann.wesner@gmail.com"
                    />
                  </div>
                  <div className="studio-field">
                    <label>Google OAuth Client ID (für „Weiter mit Google“)</label>
                    <input
                      type="text"
                      value={googleClientIdInput}
                      onChange={(e) => setGoogleClientIdInput(e.target.value)}
                      placeholder="1234567890-xxxx.apps.googleusercontent.com"
                    />
                  </div>
                  <div className="studio-field">
                    <label>
                      Resend API-Key (für PINs von noreply@kinomuseumberlin.de)
                      {hasResendKey ? ' · Aktiv ✓' : ''}
                    </label>
                    <input
                      type="password"
                      value={resendApiKeyInput}
                      onChange={(e) => setResendApiKeyInput(e.target.value)}
                      placeholder={hasResendKey ? '•••••••• (leer lassen zum Behalten)' : 're_xxxxxxxx…'}
                    />
                  </div>
                  <button type="submit" className="studio-publish-btn" style={{ justifyContent: 'center' }}>
                    Login-Einstellungen speichern
                  </button>
                </form>

                <div className="studio-card">
                  <h3 className="studio-card__title">Backup &amp; Wiederherstellung</h3>
                  <button type="button" className="studio-mini-btn" onClick={handleExportJson}>
                    <Download size={14} />
                    <span>Gesamte Website als JSON exportieren</span>
                  </button>
                  <button
                    type="button"
                    className="studio-mini-btn"
                    onClick={() => importInputRef.current?.click()}
                  >
                    <Upload size={14} />
                    <span>JSON-Backup importieren</span>
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportJson}
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    className="studio-mini-btn studio-mini-btn--danger"
                    onClick={() => {
                      resetToDefaults();
                      showToast('Auf Originalzustand zurückgesetzt. Klicke „Veröffentlichen“ zum Übernehmen.');
                    }}
                  >
                    <RotateCcw size={14} />
                    <span>Auf Originalzustand zurücksetzen</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Live Interactive Website Canvas (echtes Iframe für reale @media-Breakpoints) */}
        <section className="studio-canvas-area" aria-label="Live-Vorschau der Website">
          <div className={`studio-canvas-shell studio-canvas-shell--${viewport}`}>
            <div className="studio-canvas-meta">
              <span>
                {viewport === 'desktop'
                  ? 'Desktop (100 %)'
                  : viewport === 'tablet'
                    ? 'Tablet (768 × 1024 px)'
                    : 'Smartphone (390 × 844 px)'}{' '}
                · Direkt auf Texte klicken zum Bearbeiten
              </span>
              <span>{customPreviewPath || PREVIEW_PATHS[previewPage]}</span>
            </div>
            <iframe
              ref={iframeRef}
              key={customPreviewPath || previewPage}
              src={`${customPreviewPath || PREVIEW_PATHS[previewPage]}?studioPreview=1`}
              title="Live-Vorschau Kinomuseum Berlin"
              className={`studio-canvas-iframe studio-canvas-iframe--${viewport}`}
              onLoad={pushContentToIframe}
            />
          </div>
        </section>
          </>
        )}
      </div>

      {toast && (
        <div className="studio-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
