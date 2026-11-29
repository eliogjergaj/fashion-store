"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { SORT_OPTIONS, type CatalogQuery, type Facets, type SortKey } from "@/lib/catalog/query";
import { formatPrice, genderLabels } from "@/lib/format";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { FilterPanel, type LockedFacet } from "./filter-panel";
import { useQueryUpdater } from "./use-query-updater";

export function CatalogToolbar({
  total,
  query,
  facets,
  locked,
  activeCount,
}: {
  total: number;
  query: CatalogQuery;
  facets: Facets;
  locked?: LockedFacet[];
  activeCount: number;
}) {
  const [open, setOpen] = useState(false);
  const { set, toggle, update, pending } = useQueryUpdater();

  const label = (list: { value: string; label: string }[], v: string) => list.find((o) => o.value === v)?.label ?? v;
  const chips: { key: string; label: string; remove: () => void }[] = [
    ...query.genders.map((g) => ({ key: `g-${g}`, label: genderLabels[g] ?? g, remove: () => toggle("gender", g) })),
    ...(locked?.includes("categories") ? [] : query.categories.map((c) => ({ key: `c-${c}`, label: label(facets.categories, c), remove: () => toggle("category", c) }))),
    ...(locked?.includes("brands") ? [] : query.brands.map((b) => ({ key: `b-${b}`, label: label(facets.brands, b), remove: () => toggle("brand", b) }))),
    ...query.sizes.map((s) => ({ key: `s-${s}`, label: `Madhësia ${s}`, remove: () => toggle("size", s) })),
    ...query.colors.map((c) => ({ key: `co-${c}`, label: c, remove: () => toggle("color", c) })),
    ...(query.minPrice != null || query.maxPrice != null
      ? [{ key: "price", label: `${query.minPrice != null ? formatPrice(query.minPrice) : "0"} – ${query.maxPrice != null ? formatPrice(query.maxPrice) : "∞"}`, remove: () => update((p) => { p.delete("min"); p.delete("max"); }) }]
      : []),
    ...(query.availability ? [{ key: "av", label: query.availability === "in-stock" ? "Në stok" : "Preorder", remove: () => set("availability", null) }] : []),
    ...(query.sale ? [{ key: "sale", label: "Sale", remove: () => set("sale", null) }] : []),
  ];

  const clearAll = () =>
    update((p) => {
      for (const k of ["gender", "size", "color", "min", "max", "availability", "sale"]) p.delete(k);
      if (!locked?.includes("categories")) p.delete("category");
      if (!locked?.includes("brands")) p.delete("brand");
    });

  return (
    <>
      <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div className="flex items-center gap-4">
          <button onClick={() => setOpen(true)} className="label flex items-center gap-2 lg:hidden">
            <SlidersHorizontal className="size-4" strokeWidth={1.25} />
            Filtro {activeCount > 0 && `(${activeCount})`}
          </button>
          <p className="text-xs text-stone-500" aria-live="polite">
            {pending ? "Duke përditësuar…" : `${total} ${total === 1 ? "produkt" : "produkte"}`}
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs">
          <span className="label hidden text-stone-500 sm:inline">Rendit:</span>
          <select
            value={query.sort}
            onChange={(e) => set("sort", e.target.value === "featured" ? null : (e.target.value as SortKey))}
            className="cursor-pointer bg-transparent py-1 pr-1 text-xs tracking-wide outline-none"
            aria-label="Rendit produktet"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {chips.length > 0 && (
        <ul className="flex flex-wrap items-center gap-2 pt-4">
          {chips.map((c) => (
            <li key={c.key}>
              <button onClick={c.remove} className="flex items-center gap-1.5 bg-sand-light px-3 py-1.5 text-xs transition-colors hover:bg-sand" aria-label={`Hiq filtrin ${c.label}`}>
                {c.label}
                <X className="size-3" strokeWidth={1.5} />
              </button>
            </li>
          ))}
          <li>
            <button onClick={clearAll} className="label link-underline ml-2 text-[0.62rem]">
              Pastro të gjitha
            </button>
          </li>
        </ul>
      )}

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        side="left"
        title="Filtrat"
        labelledById="filters-title"
        footer={
          <div className="flex gap-3">
            {activeCount > 0 && (
              <Button variant="outline" className="flex-1" onClick={clearAll}>
                Pastro
              </Button>
            )}
            <Button className="flex-1" onClick={() => setOpen(false)}>
              Shfaq {total} produkte
            </Button>
          </div>
        }
      >
        <div className="px-5">
          <FilterPanel facets={facets} query={query} locked={locked} />
        </div>
      </Drawer>
    </>
  );
}
