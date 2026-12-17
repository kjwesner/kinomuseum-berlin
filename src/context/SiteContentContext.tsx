import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  CHRONICLE_EVENTS,
  COLLECTION_ITEMS,
  CURRENT_PROJECTS,
  EXHIBITIONS,
  HISTORY_CHAPTERS,
  MEMBERSHIP_BENEFITS,
  VEREIN_INFO,
  type ChronicleEvent,
  type CollectionItem,
  type ExhibitionItem,
  type HistoryChapter,
} from '../data/museumData';

export const CMS_API_BASE = 'https://kinomuseum-cms-api.lok-bernau.workers.dev';
const DRAFT_STORAGE_KEY = 'kmb_cms_draft_v1';
const TOKEN_STORAGE_KEY = 'kmb_cms_token_v1';

export type HomeSectionId = 'hero' | 'museum' | 'pillars' | 'collection' | 'program' | 'visit';

export interface MediaAsset {
  name: string;
  url: string;
}

export interface SiteContent {
  theme: {
    black: string;
    ivory: string;
    red: string;
    paperGray: string;
    filmGrain: boolean;
  };
  home: {
    sectionOrder: HomeSectionId[];
    hiddenSections: HomeSectionId[];
    hero: {
      line1: string;
      line2: string;
      subtitleLine1: string;
      subtitleLine2: string;
      projectorImage: string;
      announcementText?: string;
      announcementLinkUrl?: string;
      announcementLinkLabel?: string;
    };
    museumSpread: {
      heading: string;
      body: string;
      ctaLabel: string;
      photoImage: string;
      photoAlt: string;
      halftoneImage: string;
    };
    pillars: {
      eyebrow: string;
      heading: string;
      lead: string;
      items: Array<{ num: string; title: string; text: string }>;
      panoramaImage: string;
      panoramaCaptionLeft: string;
      panoramaCaptionRight: string;
    };
    collectionSection: {
      eyebrow: string;
      heading: string;
      ctaLabel: string;
    };
    programSection: {
      eyebrow: string;
      heading: string;
      ctaLabel: string;
      noticeLabel: string;
    };
    visitSection: {
      eyebrow: string;
      heading: string;
      ctaLabel: string;
      supportEyebrow: string;
      supportHeading: string;
      supportBody: string;
      supportCtaLabel: string;
    };
  };
  vereinInfo: typeof VEREIN_INFO;
  collection: CollectionItem[];
  exhibitions: ExhibitionItem[];
  chronicleEvents: ChronicleEvent[];
  historyChapters: HistoryChapter[];
  membershipBenefits: string[];
  currentProjects: string[];
  mediaLibrary: MediaAsset[];
}

export const DEFAULT_MEDIA_LIBRARY: MediaAsset[] = [
  { name: 'Ernemann VIII B Projektor', url: '/images/ernemann-viiib.jpg' },
  { name: 'Kristall-Palast Berlin', url: '/images/kristall-palast.jpg' },
  { name: 'Metropolis Filmplakat', url: '/images/metropolis-plakat.jpg' },
  { name: 'Ausstellung ALEXA Innenansicht', url: '/images/ausstellung-innen.jpg' },
  { name: 'Ausstellung Panorama', url: '/images/ausstellung-panorama.jpg' },
  { name: 'Zeiss Ikon Projektor (Über uns)', url: '/images/ueber-uns-technik.jpg' },
  { name: 'Filmformate & Filmstreifen', url: '/images/film-formats-2015.jpg' },
  { name: 'Kinoreise durch Berlin', url: '/images/kinoreise-berlin.jpg' },
  { name: 'Astor Galerie 2010', url: '/images/astor-gallerie-2010.jpg' },
  { name: 'Museumseinblick Plakatwand', url: '/images/museum-einblick.jpg' },
  { name: 'ALEXA Eröffnung 2021', url: '/images/alexa-eroeffnung.jpg' },
  { name: 'ALEXA Store', url: '/images/alexa-store.jpg' },
  { name: 'Kulturbrauerei Plakate', url: '/images/kulturbrauerei-plakate.jpg' },
  { name: 'Panorama Weekend 2025', url: '/images/panorama-2025.jpg' },
  { name: 'Panorama Weekend 2022', url: '/images/panorama-2022.jpg' },
  { name: '70mm Weekend 2019', url: '/images/70mm-2019.jpg' },
  { name: 'Lange Nacht der Museen 2017', url: '/images/lange-nacht-2017.jpg' },
  { name: 'Depot-Führung Humboldt-Uni', url: '/images/depot-fuehrung.jpg' },
  { name: 'Filmrauschpalast Panorama', url: '/images/filmrausch-panorama.jpg' },
  { name: 'Filmvorführung', url: '/images/filmvorfuehrung.jpg' },
  { name: 'Scala Werder', url: '/images/scala-werder.jpg' },
  { name: 'VistaVision 2012', url: '/images/vistavision-2012.jpg' },
  { name: 'Orpheum Schönberg', url: '/images/orpheum-schoenberg.jpg' },
  { name: 'Viennale 2019', url: '/images/viennale-2019.jpg' },
];

export function createDefaultSiteContent(): SiteContent {
  return {
    theme: {
      black: '#111111',
      ivory: '#f0ede4',
      red: '#a32328',
      paperGray: '#b8b4ab',
      filmGrain: true,
    },
    home: {
      sectionOrder: ['hero', 'museum', 'pillars', 'collection', 'program', 'visit'],
      hiddenSections: [],
      hero: {
        line1: 'KINO IST',
        line2: 'GESCHICHTE.',
        subtitleLine1: 'Kinomuseum Berlin e. V. –',
        subtitleLine2: 'Vergangenheit bewahren. Filmkultur erleben.',
        projectorImage: '/images/ernemann-viiib.jpg',
        announcementText: '',
        announcementLinkUrl: '',
        announcementLinkLabel: '',
      },
      museumSpread: {
        heading: 'DAS MUSEUM',
        body: 'Das Kinomuseum Berlin e. V. bewahrt, sammelt und vermittelt die Geschichte des Kinos – mit historischer Technik, einzigartigen Filmplakaten, Archivalien und lebendigen Vorführungen.',
        ctaLabel: 'Mehr über uns',
        photoImage: '/images/kristall-palast.jpg',
        photoAlt:
          'Historische Außenaufnahme des Berliner Kinos Kristall-Palast aus dem Archiv des Kinomuseum Berlin',
        halftoneImage: '/images/metropolis-plakat.jpg',
      },
      pillars: {
        eyebrow: 'Seit 2008 · Berlin',
        heading: 'KINO ZUM ANFASSEN',
        lead: 'Wenn der Projektor rattert und die Sehmaschine zum Leben erwacht, wird die Epoche des analogen Kinos unmittelbar erfahrbar – von der originalen Filmrolle bis zur historischen Berliner Filmtheater-Architektur.',
        items: [
          {
            num: '01',
            title: 'Anfassen',
            text: 'In unseren Räumen dürfen Originale berührt werden – von der Filmrolle in Formaten zwischen 8 mm und 70 mm über analoge Schnittplätze und mechanische Projektoren bis zur Leinwand.',
          },
          {
            num: '02',
            title: 'Mitmachen',
            text: 'In Schnupperkursen wird das Wissen rund um das Vorführen analogen Films weitergegeben. Selbst mitgebrachte Filme können vorgeführt und Vorhaben aktiv mitgestaltet werden.',
          },
          {
            num: '03',
            title: 'Schauen',
            text: 'Berliner Kinogeschichte und Filmtheater-Architektur werden historisch aufgearbeitet und in Ausstellungen sowie thematischen Vorführungen von Filmbandoriginalen präsentiert.',
          },
        ],
        panoramaImage: '/images/ausstellung-innen.jpg',
        panoramaCaptionLeft:
          'Dauerausstellung im ALEXA Shopping Center, 2. Obergeschoss, Berlin-Mitte',
        panoramaCaptionRight: 'EINTRITT FREI · MO–SA',
      },
      collectionSection: {
        eyebrow: 'BESTAND & ARCHIV · 1892 BIS HEUTE',
        heading: 'DIE SAMMLUNG',
        ctaLabel: 'Gesamte Sammlung entdecken',
      },
      programSection: {
        eyebrow: 'PROGRAMM & VERANSTALTUNGSCHRONIK',
        heading: 'VORFÜHRUNGEN & CHRONIK',
        ctaLabel: 'Zur Chronik (2010–2025)',
        noticeLabel: 'Regelmäßiges Treffen:',
      },
      visitSection: {
        eyebrow: 'BESUCHSINFO · BERLIN-MITTE',
        heading: 'BESUCH IM ALEXA',
        ctaLabel: 'Anfahrt & Kontakt',
        supportEyebrow: 'FÖRDERN & MITGESTALTEN',
        supportHeading: 'FILMERBE ERHALTEN',
        supportBody:
          'Unterstützen Sie das gemeinnützige Projekt Kinomuseum & Cinémathèque – durch eine Spende, eine Mitgliedschaft (12 € Jahresmitgliedsbeitrag) oder ehrenamtliche Mithilfe.',
        supportCtaLabel: 'Mitglied werden & Satzung',
      },
    },
    vereinInfo: structuredClone(VEREIN_INFO),
    collection: structuredClone(COLLECTION_ITEMS),
    exhibitions: structuredClone(EXHIBITIONS),
    chronicleEvents: structuredClone(CHRONICLE_EVENTS),
    historyChapters: structuredClone(HISTORY_CHAPTERS),
    membershipBenefits: [...MEMBERSHIP_BENEFITS],
    currentProjects: [...CURRENT_PROJECTS],
    mediaLibrary: [...DEFAULT_MEDIA_LIBRARY],
  };
}

function mergeWithDefaults(partial: Partial<SiteContent> | null | undefined): SiteContent {
  const defaults = createDefaultSiteContent();
  if (!partial || typeof partial !== 'object') return defaults;
  return {
    ...defaults,
    ...partial,
    theme: { ...defaults.theme, ...(partial.theme || {}) },
    home: {
      ...defaults.home,
      ...(partial.home || {}),
      hero: { ...defaults.home.hero, ...(partial.home?.hero || {}) },
      museumSpread: { ...defaults.home.museumSpread, ...(partial.home?.museumSpread || {}) },
      pillars: {
        ...defaults.home.pillars,
        ...(partial.home?.pillars || {}),
        items: partial.home?.pillars?.items?.length
          ? partial.home.pillars.items
          : defaults.home.pillars.items,
      },
      collectionSection: {
        ...defaults.home.collectionSection,
        ...(partial.home?.collectionSection || {}),
      },
      programSection: {
        ...defaults.home.programSection,
        ...(partial.home?.programSection || {}),
      },
      visitSection: {
        ...defaults.home.visitSection,
        ...(partial.home?.visitSection || {}),
      },
    },
    vereinInfo: {
      ...defaults.vereinInfo,
      ...(partial.vereinInfo || {}),
      exhibitionLocation: {
        ...defaults.vereinInfo.exhibitionLocation,
        ...(partial.vereinInfo?.exhibitionLocation || {}),
      },
      postalAddress: {
        ...defaults.vereinInfo.postalAddress,
        ...(partial.vereinInfo?.postalAddress || {}),
      },
      contact: {
        ...defaults.vereinInfo.contact,
        ...(partial.vereinInfo?.contact || {}),
      },
      legal: {
        ...defaults.vereinInfo.legal,
        ...(partial.vereinInfo?.legal || {}),
      },
      bank: {
        ...defaults.vereinInfo.bank,
        ...(partial.vereinInfo?.bank || {}),
      },
      documents: {
        ...defaults.vereinInfo.documents,
        ...(partial.vereinInfo?.documents || {}),
      },
    },
    collection: Array.isArray(partial.collection) ? partial.collection : defaults.collection,
    exhibitions: Array.isArray(partial.exhibitions) ? partial.exhibitions : defaults.exhibitions,
    chronicleEvents: Array.isArray(partial.chronicleEvents)
      ? partial.chronicleEvents
      : defaults.chronicleEvents,
    historyChapters: Array.isArray(partial.historyChapters)
      ? partial.historyChapters
      : defaults.historyChapters,
    membershipBenefits: Array.isArray(partial.membershipBenefits)
      ? partial.membershipBenefits
      : defaults.membershipBenefits,
    currentProjects: Array.isArray(partial.currentProjects)
      ? partial.currentProjects
      : defaults.currentProjects,
    mediaLibrary: Array.isArray(partial.mediaLibrary)
      ? partial.mediaLibrary
      : defaults.mediaLibrary,
  };
}

function setImmutablePath<T>(obj: T, path: string, value: unknown): T {
  const keys = path.split('.');
  const clone = structuredClone(obj) as Record<string, unknown>;
  let cursor: unknown = clone;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (Array.isArray(cursor)) {
      cursor = cursor[Number(k)];
    } else if (cursor && typeof cursor === 'object') {
      cursor = (cursor as Record<string, unknown>)[k];
    } else {
      return obj;
    }
  }
  const last = keys[keys.length - 1];
  if (Array.isArray(cursor)) {
    cursor[Number(last)] = value;
  } else if (cursor && typeof cursor === 'object') {
    (cursor as Record<string, unknown>)[last] = value;
  }
  return clone as T;
}

interface SiteContentContextValue {
  content: SiteContent;
  updateContent: (updater: (prev: SiteContent) => SiteContent) => void;
  patchByPath: (path: string, value: unknown) => void;
  replaceContent: (next: SiteContent) => void;
  resetToDefaults: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  isDirty: boolean;
  isSyncing: boolean;
  lastPublishedAt: string | null;
  publishToCloud: (token: string) => Promise<{ ok: boolean; error?: string }>;
  /* Studio inline-edit bridge */
  studioEditMode: boolean;
  setStudioEditMode: (v: boolean) => void;
  studioSelectedBlock: string | null;
  selectStudioBlock: (blockId: string | null) => void;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export function getStoredAdminToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    else sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) return mergeWithDefaults(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
    return createDefaultSiteContent();
  });

  const isIframePreview =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('studioPreview') === '1';

  const historyRef = useRef<SiteContent[]>([]);
  const futureRef = useRef<SiteContent[]>([]);
  const [historyVersion, setHistoryVersion] = useState(0);
  const [isDirty, setIsDirty] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastPublishedAt, setLastPublishedAt] = useState<string | null>(null);
  const [studioEditMode, setStudioEditMode] = useState(isIframePreview);
  const [studioSelectedBlock, setStudioSelectedBlock] = useState<string | null>(null);

  // Live-Sync wenn diese Seite im Studio-Iframe (?studioPreview=1) läuft
  useEffect(() => {
    if (!isIframePreview) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'KMB_STUDIO_CONTENT' && event.data.content) {
        setContent(mergeWithDefaults(event.data.content));
      } else if (event.data?.type === 'KMB_STUDIO_HIGHLIGHT') {
        setStudioSelectedBlock(event.data.blockId ?? null);
      }
    };
    window.addEventListener('message', onMessage);
    window.parent?.postMessage({ type: 'KMB_STUDIO_READY' }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, [isIframePreview]);

  // Apply live CSS theme tokens whenever theme changes
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--kmb-black', content.theme.black);
    root.style.setProperty('--kmb-ivory', content.theme.ivory);
    root.style.setProperty('--kmb-red', content.theme.red);
    root.style.setProperty('--kmb-paper-gray', content.theme.paperGray);
    root.classList.toggle('no-film-grain', !content.theme.filmGrain);
  }, [content.theme]);

  // Load published content from Cloudflare KV on initial mount (unless user has unsaved local draft in admin)
  useEffect(() => {
    let cancelled = false;
    async function loadRemote() {
      try {
        const res = await fetch(`${CMS_API_BASE}/api/content`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as {
          hasCustomContent?: boolean;
          content?: Partial<SiteContent> | null;
        };
        if (!cancelled && data.hasCustomContent && data.content) {
          const hasLocalDraft = Boolean(localStorage.getItem(DRAFT_STORAGE_KEY));
          if (!hasLocalDraft || !window.location.pathname.startsWith('/admin')) {
            setContent(mergeWithDefaults(data.content));
          }
        }
      } catch {
        // Offline / fallback to museumData defaults silently
      }
    }
    loadRemote();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateContent = useCallback((updater: (prev: SiteContent) => SiteContent) => {
    setContent((prev) => {
      const next = updater(prev);
      historyRef.current = [...historyRef.current.slice(-39), prev];
      futureRef.current = [];
      setHistoryVersion((v) => v + 1);
      setIsDirty(true);
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, []);

  const replaceContent = useCallback((next: SiteContent) => {
    const merged = mergeWithDefaults(next);
    setContent((prev) => {
      historyRef.current = [...historyRef.current.slice(-39), prev];
      futureRef.current = [];
      setHistoryVersion((v) => v + 1);
      setIsDirty(true);
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // ignore
      }
      return merged;
    });
  }, []);

  const resetToDefaults = useCallback(() => {
    const fresh = createDefaultSiteContent();
    setContent((prev) => {
      historyRef.current = [...historyRef.current.slice(-39), prev];
      futureRef.current = [];
      setHistoryVersion((v) => v + 1);
      setIsDirty(true);
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        // ignore
      }
      return fresh;
    });
  }, []);

  const undo = useCallback(() => {
    if (historyRef.current.length === 0) return;
    setContent((current) => {
      const prev = historyRef.current[historyRef.current.length - 1];
      historyRef.current = historyRef.current.slice(0, -1);
      futureRef.current = [current, ...futureRef.current.slice(0, 39)];
      setHistoryVersion((v) => v + 1);
      setIsDirty(true);
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(prev));
      } catch {
        // ignore
      }
      return prev;
    });
  }, []);

  const redo = useCallback(() => {
    if (futureRef.current.length === 0) return;
    setContent((current) => {
      const next = futureRef.current[0];
      futureRef.current = futureRef.current.slice(1);
      historyRef.current = [...historyRef.current.slice(-39), current];
      setHistoryVersion((v) => v + 1);
      setIsDirty(true);
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const publishToCloud = useCallback(
    async (token: string): Promise<{ ok: boolean; error?: string }> => {
      setIsSyncing(true);
      try {
        const res = await fetch(`${CMS_API_BASE}/api/content`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(content),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          updatedAt?: string;
        };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || `Fehler ${res.status}` };
        }
        setIsDirty(false);
        setLastPublishedAt(data.updatedAt || new Date().toISOString());
        try {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
        } catch {
          // ignore
        }
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Netzwerkfehler' };
      } finally {
        setIsSyncing(false);
      }
    },
    [content],
  );

  const patchByPath = useCallback(
    (path: string, value: unknown) => {
      if (isIframePreview) {
        setContent((prev) => setImmutablePath(prev, path, value));
        window.parent?.postMessage(
          { type: 'KMB_STUDIO_INLINE_PATCH', path, value },
          window.location.origin,
        );
      } else {
        updateContent((prev) => setImmutablePath(prev, path, value));
      }
    },
    [isIframePreview, updateContent],
  );

  const selectStudioBlock = useCallback(
    (blockId: string | null) => {
      setStudioSelectedBlock(blockId);
      if (isIframePreview) {
        window.parent?.postMessage(
          { type: 'KMB_STUDIO_SELECT', blockId },
          window.location.origin,
        );
      }
    },
    [isIframePreview],
  );

  const value = useMemo<SiteContentContextValue>(
    () => ({
      content,
      updateContent,
      patchByPath,
      replaceContent,
      resetToDefaults,
      undo,
      redo,
      canUndo: historyVersion >= 0 && historyRef.current.length > 0,
      canRedo: historyVersion >= 0 && futureRef.current.length > 0,
      isDirty,
      isSyncing,
      lastPublishedAt,
      publishToCloud,
      studioEditMode,
      setStudioEditMode,
      studioSelectedBlock,
      selectStudioBlock,
    }),
    [
      content,
      updateContent,
      patchByPath,
      replaceContent,
      resetToDefaults,
      undo,
      redo,
      historyVersion,
      isDirty,
      isSyncing,
      lastPublishedAt,
      publishToCloud,
      studioEditMode,
      studioSelectedBlock,
      selectStudioBlock,
    ],
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used inside SiteContentProvider');
  return ctx;
}
