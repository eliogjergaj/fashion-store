"use client";

import Link from "next/link";
import { ChevronDown, Heart, Search, ShoppingBag } from "lucide-react";
import { useState } from "react";
import type { NavItem } from "@/lib/navigation";
import { Drawer } from "@/components/ui/drawer";
import { siteConfig } from "@/lib/config";
import { createContactUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";
import { LanguageSwitch } from "./language-switch";

export function MobileNav({ nav, open, onClose }: { nav: NavItem[]; open: boolean; onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const { t, href } = useI18n();
  const contact = createContactUrl(siteConfig.whatsappNumber, fmt(t.common.contactMessage, { store: siteConfig.name }));

  return (
    <Drawer open={open} onClose={onClose} side="left" title={t.common.menu} widthClass="max-w-sm" labelledById="mobile-nav-title">
      <nav aria-label={t.header.mobileMenu}>
        <ul className="divide-y divide-stone-200">
          {nav.map((item) => {
            const hasMenu = Boolean(item.columns?.length);
            const isOpen = expanded === item.label;
            return (
              <li key={item.label}>
                {hasMenu ? (
                  <>
                    <button
                      className={`flex w-full items-center justify-between px-5 py-4 text-left ${item.tone === "sale" ? "text-sale" : ""}`}
                      onClick={() => setExpanded(isOpen ? null : item.label)}
                      aria-expanded={isOpen}
                    >
                      <span className="label text-xs">{item.label}</span>
                      <ChevronDown className={`size-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} strokeWidth={1.25} />
                    </button>
                    {isOpen && (
                      <div className="animate-fade-in bg-sand-light/60 px-5 pt-1 pb-5">
                        <Link href={item.href} onClick={onClose} className="block py-2 text-sm font-medium">
                          {fmt(t.header.viewAllIn, { name: item.label })}
                        </Link>
                        {item.columns!.map((col, i) => (
                          <div key={i} className="mt-3">
                            {col.title.trim() && <p className="label mb-1 text-[0.6rem] text-stone-500">{col.title}</p>}
                            <ul>
                              {col.links.map((l) => (
                                <li key={l.href + l.label}>
                                  <Link href={l.href} onClick={onClose} className="block py-2 text-sm text-ink-soft">
                                    {l.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link href={item.href} onClick={onClose} className={`label block px-5 py-4 text-xs ${item.tone === "sale" ? "text-sale" : ""}`}>
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-4 space-y-1 border-t border-stone-200 px-5 py-5 text-sm">
        <Link href={href("/search")} onClick={onClose} className="flex items-center gap-3 py-2">
          <Search className="size-4" strokeWidth={1.25} /> {t.common.search}
        </Link>
        <Link href={href("/wishlist")} onClick={onClose} className="flex items-center gap-3 py-2">
          <Heart className="size-4" strokeWidth={1.25} /> {t.common.wishlist}
        </Link>
        <Link href={href("/cart")} onClick={onClose} className="flex items-center gap-3 py-2">
          <ShoppingBag className="size-4" strokeWidth={1.25} /> {t.common.cart}
        </Link>
        {contact && (
          <a href={contact} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-2 text-whatsapp">
            <WhatsAppIcon className="size-4" /> {t.common.whatsappContact}
          </a>
        )}
        <div className="border-t border-stone-200 pt-3">
          <LanguageSwitch variant="full" />
        </div>
      </div>
    </Drawer>
  );
}
