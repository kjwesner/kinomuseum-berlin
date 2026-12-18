import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSiteContent, type SiteContent } from './SiteContentContext';
import { localizeContentToEn } from '../data/translationsEn';

export type SiteLang = 'de' | 'en';

const LANG_STORAGE_KEY = 'kmb_lang_v1';

interface LanguageContextValue {
  lang: SiteLang;
  isEn: boolean;
  setLang: (lang: SiteLang) => void;
  toggleLang: () => void;
  t: (de: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<SiteLang>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'de') return saved;
    } catch {
      // ignore storage errors
    }
    return 'de';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      isEn: lang === 'en',
      setLang: (next) => setLangState(next),
      toggleLang: () => setLangState((prev) => (prev === 'de' ? 'en' : 'de')),
      t: (de, en) => (lang === 'en' ? en : de),
    }),
    [lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}

/**
 * Liefert im normalen Besuchermodus lokalisierten Content (DE oder EN).
 * Im Admin-Studio-Modus wird immer der editierbare Original-Content geliefert.
 */
export function useLocalizedContent(): SiteContent {
  const { content, studioEditMode } = useSiteContent();
  const { isEn } = useLanguage();
  return useMemo(() => {
    if (!isEn || studioEditMode) return content;
    return localizeContentToEn(content);
  }, [content, isEn, studioEditMode]);
}
