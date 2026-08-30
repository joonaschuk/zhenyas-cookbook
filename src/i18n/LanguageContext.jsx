import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LANGUAGE, LANGUAGES, translations } from './translations.js';

const STORAGE_KEY = 'zhenyas-cookbook:lang';
const CODES = LANGUAGES.map((l) => l.code);

const LanguageContext = createContext(null);

function readStoredLanguage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && CODES.includes(stored)) return stored;
  } catch {
    // Private mode, storage blocked — fall through to the default.
  }
  return DEFAULT_LANGUAGE;
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLanguage);

  useEffect(() => {
    // <html lang> drives hyphenation and, via [data-lang], the heading face.
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Not being able to remember the choice is not worth failing over.
    }
  }, [lang]);

  const setLang = useCallback((next) => {
    if (CODES.includes(next)) setLangState(next);
  }, []);

  /** t('form.save') — and t('settings.importDone', { count: 3 }) for the
   *  handful of strings with a value in them. */
  const t = useCallback(
    (path, vars) => {
      const lookup = (dict) => path.split('.').reduce((acc, key) => acc && acc[key], dict);
      const value = lookup(translations[lang]) ?? lookup(translations[DEFAULT_LANGUAGE]);
      if (typeof value !== 'string') return path;
      if (!vars) return value;
      return value.replace(/\{(\w+)\}/g, (match, key) =>
        key in vars ? String(vars[key]) : match
      );
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t, languages: LANGUAGES }), [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return ctx;
}
