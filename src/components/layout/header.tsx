"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { NavItem } from "@/lib/navigation";
import { useStore } from "@/components/providers/store-provider";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";
import { LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { SearchOverlay } from "./search-overlay";

export function Header({ nav }: { nav: NavItem[] }) {
  const { cartCount, wishlist, openCart, hydrated } = useStore();
  const { t, href } = useI18n();
  const [active, setActive] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const clearTimers = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const scheduleOpen = (label: string) => {
    clearTimers();
    openTimer.current = setTimeout(() => setActive(label), active ? 0 : 120);
  };
  const scheduleClose = () => {
    clearTimers();
    closeTimer.current = setTimeout(() => setActive(null), 160);
  };

  const activeItem = nav.find((n) => n.label === active && n.columns?.length);
  const wishCount = hydrated ? wishlist.length : 0;
  const bagCount = hydrated ? cartCount : 0;

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-paper/95 backdrop-blur-md transition-shadow duration-300 ${scrolled ? "shadow-[0_1px_0_var(--color-stone-200)]" : ""}`}
        onMouseLeave={scheduleClose}
        onKeyDown={(e) => {
          if (e.key === "Escape") setActive(null);
        }}
      >
        <div className="mx-auto grid h-16 max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-4 md:h-20 md:px-8">
          <div className="flex items-center gap-1">
            <button className="-ml-2 p-2 lg:hidden" onClick={() => setMobileOpen(true)} aria-label={t.header.openMenu} aria-expanded={mobileOpen}>
              <Menu className="size-5" strokeWidth={1.25} />
            </button>
            <button className="p-2 lg:hidden" onClick={() => setSearchOpen(true)} aria-label={t.header.searchProducts}>
              <Search className="size-5" strokeWidth={1.25} />
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden w-full max-w-60 items-center gap-3 border-b border-stone-300 pb-1.5 text-left text-xs text-stone-500 transition-colors hover:border-ink lg:flex"
            >
              <Search className="size-4" strokeWidth={1.25} />
              <span className="tracking-wide">{t.header.searchPlaceholder}</span>
            </button>
          </div>

          <Logo />

          <div className="flex items-center justify-end gap-0.5 md:gap-2">
            <LanguageSwitch />
            <Link href={href("/wishlist")} className="relative p-2 transition-opacity hover:opacity-60" aria-label={fmt(t.header.wishlistCount, { n: wishCount })}>
              <Heart className="size-5" strokeWidth={1.25} />
              {wishCount > 0 && <CountBadge n={wishCount} />}
            </Link>
            <button onClick={openCart} className="relative -mr-2 p-2 transition-opacity hover:opacity-60" aria-label={fmt(t.header.cartCount, { n: bagCount })}>
              <ShoppingBag className="size-5" strokeWidth={1.25} />
              {bagCount > 0 && <CountBadge n={bagCount} />}
            </button>
          </div>
        </div>

        <nav aria-label={t.header.mainMenu} className="hidden border-t border-stone-200/70 lg:block">
          <ul className="mx-auto flex max-w-[1600px] items-center justify-center gap-9 px-8">
            {nav.map((item) => {
              const hasMenu = Boolean(item.columns?.length);
              const isActive = active === item.label;
              return (
                <li key={item.label} onMouseEnter={() => (hasMenu ? scheduleOpen(item.label) : scheduleClose())}>
                  <Link
                    href={item.href}
                    className={`label relative flex h-12 items-center text-[0.7rem] transition-colors ${item.tone === "sale" ? "text-sale" : ""}`}
                    aria-haspopup={hasMenu ? "true" : undefined}
                    aria-expanded={hasMenu ? isActive : undefined}
                    onFocus={() => hasMenu && setActive(item.label)}
                  >
                    {item.label}
                    <span
                      className={`absolute inset-x-0 bottom-3 h-px origin-left bg-current transition-transform duration-300 ${isActive ? "scale-x-100" : "scale-x-0"}`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {activeItem && (
          <div
            className="absolute inset-x-0 top-full hidden animate-fade-in border-t border-stone-200 bg-paper shadow-[0_24px_40px_-24px_rgba(0,0,0,0.12)] lg:block"
            onMouseEnter={clearTimers}
            onMouseLeave={scheduleClose}
          >
            <div className="mx-auto flex max-w-[1400px] gap-12 px-8 py-10">
              <div className="grid flex-1 grid-cols-4 gap-8">
                {activeItem.columns!.map((col, i) => (
                  <div key={i}>
                    <p className="label mb-4 text-stone-500">{col.title}</p>
                    <ul className="space-y-2.5">
                      {col.links.map((l) => (
                        <li key={l.href + l.label}>
                          <Link href={l.href} className={`link-underline text-sm ${l.emphasis ? "font-medium" : "text-ink-soft"}`} onClick={() => setActive(null)}>
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {activeItem.promos?.map((p) => (
                <Link key={p.href} href={p.href} className="group relative block aspect-[4/5] w-64 shrink-0 overflow-hidden bg-sand-light" onClick={() => setActive(null)}>
                  <Image src={p.image} alt={p.title} fill sizes="256px" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-soft)] group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-paper">
                    {p.eyebrow && <p className="label mb-1 text-[0.6rem] opacity-80">{p.eyebrow}</p>}
                    <p className="display text-2xl">{p.title}</p>
                    {p.cta && <p className="label mt-2 text-[0.6rem] underline underline-offset-4">{p.cta}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <MobileNav nav={nav} open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function CountBadge({ n }: { n: number }) {
  return (
    <span className="absolute top-0.5 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[0.6rem] leading-none font-medium text-paper tabular-nums" aria-hidden="true">
      {n > 99 ? "99+" : n}
    </span>
  );
}
