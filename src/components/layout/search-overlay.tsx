"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { searchSuggestions, type Suggestion } from "@/app/actions/storefront";
import { ProductImage } from "@/components/ui/product-image";
import { formatPrice } from "@/lib/format";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { lang, t, href } = useI18n();
  const s = t.search;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const timer = setTimeout(() => {
      startTransition(async () => {
        setResults(await searchSuggestions(term, lang));
      });
    }, 220);
    return () => clearTimeout(timer);
  }, [q, lang]);

  const shown = q.trim().length >= 2 ? results : [];

  const submit = (term: string) => {
    if (!term.trim()) return;
    onClose();
    router.push(href(`/search?q=${encodeURIComponent(term.trim())}`));
  };

  return (
    <dialog
      ref={ref}
      aria-label={t.header.searchProducts}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-ink/30"
    >
      <div className="animate-fade-in bg-paper">
        <div className="mx-auto max-w-4xl px-5 pt-6 pb-10 md:px-8 md:pt-10">
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              submit(q);
            }}
            className="flex items-center gap-3 border-b border-ink pb-3"
          >
            <Search className="size-5 shrink-0" strokeWidth={1.25} />
            <input
              ref={inputRef}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={s.overlayPlaceholder}
              className="w-full bg-transparent text-lg outline-none placeholder:text-stone-400 md:text-2xl"
              aria-label={s.term}
              maxLength={80}
              autoComplete="off"
            />
            <button type="button" onClick={onClose} className="p-1" aria-label={s.closeSearch}>
              <X className="size-5" strokeWidth={1.25} />
            </button>
          </form>

          {shown.length === 0 && (
            <div className="mt-8">
              <p className="label mb-4 text-stone-500">{q.trim().length >= 2 && !pending ? s.noResultsTry : s.popular}</p>
              <div className="flex flex-wrap gap-2">
                {s.popularTerms.map((term) => (
                  <button key={term} onClick={() => submit(term)} className="border border-stone-300 px-4 py-2 text-sm transition-colors hover:border-ink">
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {shown.length > 0 && (
            <div className={`mt-8 transition-opacity ${pending ? "opacity-60" : ""}`}>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3">
                {shown.map((item) => (
                  <li key={item.slug}>
                    <Link href={href(`/products/${item.slug}`)} onClick={onClose} className="group block">
                      <div className="relative aspect-[3/4] overflow-hidden bg-sand-light">
                        <ProductImage src={item.image} alt={item.name} fill sizes="(min-width:640px) 280px, 45vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      {item.brand && <p className="label mt-3 text-[0.6rem] text-stone-500">{item.brand}</p>}
                      <p className="mt-1 text-sm">{item.name}</p>
                      <p className={`mt-1 text-sm ${item.compareAtPrice ? "text-sale" : ""}`}>
                        {formatPrice(item.price)}
                        {item.compareAtPrice && <s className="ml-2 text-stone-500">{formatPrice(item.compareAtPrice)}</s>}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
              <button onClick={() => submit(q)} className="label group mt-8 flex items-center gap-2">
                <span className="link-underline">{fmt(s.seeAll, { q: q.trim() })}</span>
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
