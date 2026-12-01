/**
 * Locale routing rules — pure, dependency-free, safe on server and client.
 *
 * URL scheme (Albanian is the default and keeps the original URLs):
 *   sq → /products/fustan        (internally rewritten to /sq/products/fustan)
 *   en → /en/products/fustan
 */

export const LOCALES = ["sq", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "sq";

export const LOCALE_LABELS: Record<Locale, { short: string; name: string; switchTo: string }> = {
  sq: { short: "SQ", name: "Shqip", switchTo: "Kalo në shqip" },
  en: { short: "EN", name: "English", switchTo: "Switch to English" },
};

export const HTML_LANG: Record<Locale, string> = { sq: "sq", en: "en" };
export const OG_LOCALE: Record<Locale, string> = { sq: "sq_AL", en: "en_US" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** True for paths we own ("/x"), false for external URLs, "//host", "mailto:", "#hash"… */
function isInternal(path: string): boolean {
  return path.startsWith("/") && !path.startsWith("//");
}

/**
 * Prefixes an internal path with the locale ("/en/…"). The default locale has no
 * prefix. External URLs are returned unchanged. Idempotent.
 */
export function localePath(lang: Locale, path: string): string {
  if (!isInternal(path)) return path;
  const bare = stripLocale(path).path;
  if (lang === DEFAULT_LOCALE) return bare;
  if (bare === "/") return `/${lang}`;
  if (bare.startsWith("/?") || bare.startsWith("/#")) return `/${lang}${bare.slice(1)}`;
  return `/${lang}${bare}`;
}

/**
 * Splits a pathname into its locale and the locale-free path. Accepts both the
 * visible URL ("/en/x", "/x") and the internal one ("/sq/x").
 */
export function stripLocale(pathname: string): { lang: Locale; path: string } {
  for (const l of LOCALES) {
    if (pathname === `/${l}`) return { lang: l, path: "/" };
    if (pathname.startsWith(`/${l}/`)) return { lang: l, path: pathname.slice(l.length + 1) };
    if (pathname.startsWith(`/${l}?`) || pathname.startsWith(`/${l}#`)) return { lang: l, path: `/${pathname.slice(l.length + 1)}` };
  }
  return { lang: DEFAULT_LOCALE, path: pathname || "/" };
}

/** `hreflang` alternates + canonical for page metadata. `path` is locale-free. */
export function alternatesFor(lang: Locale, path: string) {
  return {
    canonical: localePath(lang, path),
    languages: {
      sq: localePath("sq", path),
      en: localePath("en", path),
      "x-default": localePath(DEFAULT_LOCALE, path),
    },
  };
}

/** "{n} items" → "3 items". Unknown placeholders are left as-is. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) => (key in vars ? String(vars[key]) : m));
}

/** Picks the singular or plural template and fills in {n}. */
export function plural(n: number, one: string, other: string, vars: Record<string, string | number> = {}): string {
  return fmt(n === 1 ? one : other, { n, ...vars });
}
