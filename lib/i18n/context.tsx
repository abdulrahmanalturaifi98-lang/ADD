"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Locale, getTranslation, getDirection, TranslationKey } from "./index";
import ar from "./ar";

interface I18nContextType {
  locale: Locale;
  dir: "rtl" | "ltr";
  t: (key: TranslationKey) => string;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextType>({
  locale: "ar",
  dir: "rtl",
  t: (key) => ar[key],
  setLocale: () => {},
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ar");

  useEffect(() => {
    const saved = localStorage.getItem("wajbati-locale") as Locale | null;
    if (saved === "ar" || saved === "en") {
      setLocaleState(saved);
    }
  }, []);

  useEffect(() => {
    const dir = getDirection(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    document.body.style.direction = dir;
  }, [locale]);

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("wajbati-locale", newLocale);
  }, []);

  const translations = getTranslation(locale);
  const dir = getDirection(locale);

  const t = useCallback(
    (key: TranslationKey) => translations[key] || key,
    [translations]
  );

  return (
    <I18nContext.Provider value={{ locale, dir, t, setLocale }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
