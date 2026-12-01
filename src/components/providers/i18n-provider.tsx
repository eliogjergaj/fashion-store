"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_LOCALE, localePath, type Locale } from "@/lib/i18n/config";
import { dictionaryFor, type Dictionary } from "@/lib/i18n/dictionaries";

interface I18nValue {
  lang: Locale;
  t: Dictionary;
  /** Locale-aware internal href ("/cart" → "/en/cart"). */
  href: (path: string) => string;
}

const make = (lang: Locale): I18nValue => ({ lang, t: dictionaryFor(lang), href: (p) => localePath(lang, p) });

// Components shared with the admin panel (which has no provider) get Albanian.
const I18nContext = createContext<I18nValue>(make(DEFAULT_LOCALE));

/**
 * Receives only the locale from the server: both dictionaries are bundled with
 * the client code, so nothing large is serialized into every page.
 */
export function I18nProvider({ lang, children }: { lang: Locale; children: ReactNode }) {
  const value = useMemo(() => make(lang), [lang]);
  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
