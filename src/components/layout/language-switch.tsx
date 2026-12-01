"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useI18n } from "@/components/providers/i18n-provider";
import { LOCALE_LABELS, LOCALES, localePath, stripLocale, type Locale } from "@/lib/i18n/config";

/** Same page, other language — keeps the current path and filters. */
function useTargets(): { lang: Locale; href: string }[] {
  const pathname = usePathname() ?? "/";
  const params = new URLSearchParams(useSearchParams()?.toString() ?? "");
  // Colour names are translated, so a colour filter can't carry over to the other language.
  params.delete("color");
  params.delete("page");
  const search = params.toString();
  const { path } = stripLocale(pathname);
  return LOCALES.map((l) => ({ lang: l, href: `${localePath(l, path)}${search ? `?${search}` : ""}` }));
}

function Switch({ variant }: { variant: "compact" | "full" }) {
  const { lang, t } = useI18n();
  const targets = useTargets();

  if (variant === "compact") {
    // One tap target: shows the language you can switch to (e.g. "EN").
    const other = targets.find((x) => x.lang !== lang)!;
    return (
      <Link
        href={other.href}
        hrefLang={other.lang}
        lang={other.lang}
        prefetch={false}
        className="label flex h-9 min-w-9 items-center justify-center px-1 text-[0.68rem] transition-opacity hover:opacity-60"
        aria-label={LOCALE_LABELS[other.lang].switchTo}
        title={LOCALE_LABELS[other.lang].switchTo}
      >
        {LOCALE_LABELS[other.lang].short}
      </Link>
    );
  }

  return (
    <div role="group" aria-label={t.common.language} className="flex items-center gap-1">
      {targets.map((x, i) => (
        <span key={x.lang} className="flex items-center gap-1">
          {i > 0 && <span className="text-stone-300" aria-hidden="true">/</span>}
          {x.lang === lang ? (
            <span className="label px-1 py-2 text-xs" aria-current="true">
              {LOCALE_LABELS[x.lang].name}
            </span>
          ) : (
            <Link href={x.href} hrefLang={x.lang} lang={x.lang} prefetch={false} className="label px-1 py-2 text-xs text-stone-500 hover:text-ink">
              {LOCALE_LABELS[x.lang].name}
            </Link>
          )}
        </span>
      ))}
    </div>
  );
}

/** useSearchParams needs a Suspense boundary to keep pages prerenderable. */
export function LanguageSwitch({ variant = "compact" }: { variant?: "compact" | "full" }) {
  return (
    <Suspense fallback={<span className="inline-block h-9 min-w-9" />}>
      <Switch variant={variant} />
    </Suspense>
  );
}
