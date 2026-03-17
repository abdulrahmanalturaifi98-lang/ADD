import ar, { TranslationKey } from "./ar";
import en from "./en";

export type Locale = "ar" | "en";

const translations: Record<Locale, Record<TranslationKey, string>> = { ar, en };

export function getTranslation(locale: Locale) {
  return translations[locale];
}

export function getDirection(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

export type { TranslationKey };
export { ar, en };
