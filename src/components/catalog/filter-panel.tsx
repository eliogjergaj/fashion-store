"use client";

import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import type { CatalogQuery, Facets, FacetOption } from "@/lib/catalog/query";
import { useQueryUpdater } from "./use-query-updater";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";

export type LockedFacet = "categories" | "brands" | "genders";

export function FilterPanel({ facets, query, locked = [] }: { facets: Facets; query: CatalogQuery; locked?: LockedFacet[] }) {
  const { toggle, set, update } = useQueryUpdater();
  const { t } = useI18n();
  const c = t.catalog;

  return (
    <div className="divide-y divide-stone-200 border-y border-stone-200">
      {!locked.includes("genders") && facets.genders.length > 1 && (
        <Group title={c.gender} defaultOpen>
          <OptionList options={facets.genders.map((g) => ({ ...g, label: t.gender[g.value] ?? g.value }))} selected={query.genders} onToggle={(v) => toggle("gender", v)} />
        </Group>
      )}
      {!locked.includes("categories") && facets.categories.length > 0 && (
        <Group title={c.category} defaultOpen>
          <OptionList options={facets.categories} selected={query.categories} onToggle={(v) => toggle("category", v)} />
        </Group>
      )}
      {facets.sizes.length > 0 && (
        <Group title={c.size} defaultOpen>
          <div className="flex flex-wrap gap-1.5">
            {facets.sizes.map((s) => {
              const on = query.sizes.includes(s.value);
              return (
                <button
                  key={s.value}
                  onClick={() => toggle("size", s.value)}
                  aria-pressed={on}
                  disabled={!on && s.count === 0}
                  className={`min-w-11 border px-2.5 py-2 text-xs transition-colors disabled:opacity-30 ${on ? "border-ink bg-ink text-paper" : "border-stone-300 hover:border-ink"}`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </Group>
      )}
      {facets.colors.length > 0 && (
        <Group title={c.color}>
          <ul className="grid grid-cols-2 gap-2">
            {facets.colors.map((c) => {
              const on = query.colors.includes(c.value);
              return (
                <li key={c.value}>
                  <button onClick={() => toggle("color", c.value)} aria-pressed={on} disabled={!on && c.count === 0} className="flex w-full items-center gap-2 py-1 text-left text-sm disabled:opacity-30">
                    <span className={`relative size-5 shrink-0 rounded-full border ${on ? "border-ink ring-1 ring-ink ring-offset-2" : "border-stone-300"}`} style={{ backgroundColor: c.hex ?? "#ddd" }}>
                      {on && <Check className="absolute inset-0 m-auto size-3 text-paper mix-blend-difference" strokeWidth={2} />}
                    </span>
                    <span className="truncate">{c.label}</span>
                    <span className="ml-auto text-xs text-stone-400">{c.count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Group>
      )}
      {!locked.includes("brands") && facets.brands.length > 0 && (
        <Group title={c.brand}>
          <OptionList options={facets.brands} selected={query.brands} onToggle={(v) => toggle("brand", v)} />
        </Group>
      )}
      <Group title={c.price}>
        <PriceRange key={`${query.minPrice}-${query.maxPrice}`} min={query.minPrice} max={query.maxPrice} range={facets.priceRange} onApply={(lo, hi) => update((p) => {
          if (lo != null) p.set("min", String(lo));
          else p.delete("min");
          if (hi != null) p.set("max", String(hi));
          else p.delete("max");
        })} />
      </Group>
      <Group title={c.availability}>
        <div className="space-y-1">
          <Toggle label={c.onlyInStock} checked={query.availability === "in-stock"} onChange={(on) => set("availability", on ? "in-stock" : null)} />
          <Toggle label={t.product.preorder} checked={query.availability === "preorder"} onChange={(on) => set("availability", on ? "preorder" : null)} />
          <Toggle label={c.onSale} checked={query.sale} onChange={(on) => set("sale", on ? "1" : null)} />
        </div>
      </Group>
    </div>
  );
}

function Group({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="py-4">
      <button className="flex w-full items-center justify-between text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="label">{title}</span>
        <ChevronDown className={`size-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} strokeWidth={1.25} />
      </button>
      {open && <div className="animate-fade-in pt-4">{children}</div>}
    </section>
  );
}

function OptionList({ options, selected, onToggle }: { options: FacetOption[]; selected: string[]; onToggle: (v: string) => void }) {
  const { t } = useI18n();
  const [all, setAll] = useState(false);
  const shown = all ? options : options.slice(0, 8);
  return (
    <>
      <ul className="space-y-1">
        {shown.map((o) => (
          <li key={o.value}>
            <Toggle label={o.label} count={o.count} checked={selected.includes(o.value)} disabled={o.count === 0 && !selected.includes(o.value)} onChange={() => onToggle(o.value)} />
          </li>
        ))}
      </ul>
      {options.length > 8 && (
        <button className="label link-underline mt-3 text-[0.62rem]" onClick={() => setAll(!all)}>
          {all ? t.catalog.less : fmt(t.catalog.more, { n: options.length - 8 })}
        </button>
      )}
    </>
  );
}

function Toggle({ label, checked, onChange, count, disabled }: { label: string; checked: boolean; onChange: (on: boolean) => void; count?: number; disabled?: boolean }) {
  return (
    <label className={`flex items-center gap-3 py-1 text-sm ${disabled ? "opacity-35" : "cursor-pointer"}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="flex size-4 shrink-0 items-center justify-center border border-stone-400 transition-colors peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2">
        {checked && <Check className="size-3 text-paper" strokeWidth={2} />}
      </span>
      <span className="flex-1">{label}</span>
      {count != null && <span className="text-xs text-stone-400">{count}</span>}
    </label>
  );
}

function PriceRange({ min, max, range, onApply }: { min: number | null; max: number | null; range: { min: number; max: number }; onApply: (lo: number | null, hi: number | null) => void }) {
  const { t } = useI18n();
  const [lo, setLo] = useState(min?.toString() ?? "");
  const [hi, setHi] = useState(max?.toString() ?? "");
  const parse = (v: string) => (v.trim() === "" || !Number.isFinite(Number(v)) ? null : Math.max(0, Number(v)));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        let a = parse(lo);
        let b = parse(hi);
        if (a != null && b != null && a > b) [a, b] = [b, a];
        onApply(a, b);
      }}
      className="space-y-3"
    >
      <div className="flex items-center gap-2">
        <label className="flex-1">
          <span className="sr-only">{t.catalog.minPrice}</span>
          <input inputMode="decimal" className="input py-2 text-sm" placeholder={`Min ${range.min}`} value={lo} onChange={(e) => setLo(e.target.value)} />
        </label>
        <span className="text-stone-400">—</span>
        <label className="flex-1">
          <span className="sr-only">{t.catalog.maxPrice}</span>
          <input inputMode="decimal" className="input py-2 text-sm" placeholder={`Max ${range.max}`} value={hi} onChange={(e) => setHi(e.target.value)} />
        </label>
      </div>
      <button type="submit" className="label link-underline text-[0.62rem]">
        {t.catalog.applyPrice}
      </button>
    </form>
  );
}
