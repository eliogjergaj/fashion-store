import { lang } from "next/root-params";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "./config";
import { dictionaryFor } from "./dictionaries";

/**
 * Current locale from the `[lang]` root segment. Usable from any Server
 * Component or server utility under app/[lang]. Admin routes have no `lang`
 * root param and fall back to the default locale.
 */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** Locale + dictionary + a locale-aware href helper, in one call. */
export async function getI18n() {
  const locale = await getLocale();
  return { lang: locale, t: dictionaryFor(locale), href: (path: string) => localePath(locale, path) };
}
