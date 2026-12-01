"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { applyBulkDiscount, updatePrice } from "../../actions";
import { useAction } from "@/components/admin/toast";
import { Card, Field, SelectInput, TextInput } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { normalizeText } from "@/lib/catalog/query";

type Row = { id: string; name: string; sku: string; price: number; salePrice: number | null; category: string; brand: string; status: string };
type Opt = { id: string; name: string };

export function PricingTable({ products, categories, brands }: { products: Row[]; categories: Opt[]; brands: Opt[] }) {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [scope, setScope] = useState<"selected" | "category" | "brand" | "all">("selected");
  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");
  const [percent, setPercent] = useState("20");
  const { run, pending } = useAction();

  const rows = useMemo(() => {
    const t = normalizeText(q);
    return products.filter((p) => !t || normalizeText(`${p.name} ${p.sku} ${p.brand} ${p.category}`).includes(t));
  }, [products, q]);

  const bulk = (mode: "percent" | "clear") => {
    const label = mode === "clear" ? "të hiqni uljet" : `të aplikoni −${percent}%`;
    const target = scope === "selected" ? `${selected.length} produkte` : scope === "all" ? "TË GJITHA produktet" : scope === "category" ? "kategorinë e zgjedhur" : "markën e zgjedhur";
    if (!window.confirm(`Jeni të sigurt që doni ${label} për ${target}?`)) return;
    run(() => applyBulkDiscount({ scope, productIds: selected, categoryId: categoryId || undefined, brandId: brandId || undefined, mode, percent }), (r) => r.ok && setSelected([]));
  };

  return (
    <div className="space-y-6">
      <Card title="Ulje në grup">
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_140px_auto_auto]">
          <Field label="Aplikohet për">
            <SelectInput value={scope} onChange={(e) => setScope(e.target.value as typeof scope)}>
              <option value="selected">Produktet e zgjedhura ({selected.length})</option>
              <option value="category">Një kategori</option>
              <option value="brand">Një markë</option>
              <option value="all">Të gjitha produktet</option>
            </SelectInput>
          </Field>
          {scope === "category" ? (
            <Field label="Kategoria">
              <SelectInput value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">Zgjidhni…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </SelectInput>
            </Field>
          ) : scope === "brand" ? (
            <Field label="Marka">
              <SelectInput value={brandId} onChange={(e) => setBrandId(e.target.value)}>
                <option value="">Zgjidhni…</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </SelectInput>
            </Field>
          ) : (
            <div />
          )}
          <Field label="Ulja (%)">
            <TextInput type="number" min={1} max={90} value={percent} onChange={(e) => setPercent(e.target.value)} />
          </Field>
          <Button size="md" onClick={() => bulk("percent")} disabled={pending}>
            Apliko uljen
          </Button>
          <Button size="md" variant="outline" onClick={() => bulk("clear")} disabled={pending}>
            Hiq uljet
          </Button>
        </div>
        <p className="mt-3 text-xs text-stone-500">Çmimi promocional llogaritet nga çmimi normal dhe rrumbullakoset në cent.</p>
      </Card>

      <div className="border border-stone-200 bg-paper">
        <div className="border-b border-stone-200 p-4">
          <label className="relative block max-w-md">
            <span className="sr-only">Kërko</span>
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
            <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko produkt…" className="pl-9" />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="table-stack w-full min-w-[800px] text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    className="size-4 accent-ink"
                    aria-label="Zgjidh të gjitha"
                    checked={rows.length > 0 && rows.every((r) => selected.includes(r.id))}
                    onChange={(e) => setSelected(e.target.checked ? [...new Set([...selected, ...rows.map((r) => r.id)])] : selected.filter((id) => !rows.some((r) => r.id === id)))}
                  />
                </th>
                <th className="px-4 py-3 font-normal">Produkti</th>
                <th className="px-4 py-3 font-normal">Çmimi normal</th>
                <th className="px-4 py-3 font-normal">Çmimi promocional</th>
                <th className="px-4 py-3 font-normal">Ulja</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <PriceRow key={`${r.id}-${r.price}-${r.salePrice}`} row={r} checked={selected.includes(r.id)} onCheck={(on) => setSelected((s) => (on ? [...s, r.id] : s.filter((x) => x !== r.id)))} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PriceRow({ row, checked, onCheck }: { row: Row; checked: boolean; onCheck: (on: boolean) => void }) {
  const [price, setPrice] = useState(String(row.price));
  const [sale, setSale] = useState(row.salePrice != null ? String(row.salePrice) : "");
  const { run, pending } = useAction();
  const p = Number(price);
  const s = Number(sale);
  const pct = sale && p > 0 && s < p ? Math.round((1 - s / p) * 100) : 0;
  const dirty = price !== String(row.price) || sale !== (row.salePrice != null ? String(row.salePrice) : "");
  const invalid = sale !== "" && s >= p;

  return (
    <tr className={`border-b border-stone-100 ${dirty ? "bg-amber-50" : ""}`}>
      <td data-label="Zgjidh për ulje në grup" className="px-4 py-2.5">
        <input type="checkbox" className="size-4 accent-ink" checked={checked} onChange={(e) => onCheck(e.target.checked)} aria-label={`Zgjidh ${row.name}`} />
      </td>
      <td className="stack-main px-4 py-2.5">
        <p>{row.name}</p>
        <p className="text-xs text-stone-500">
          {row.sku} · {row.brand} · {row.category}
        </p>
      </td>
      <td data-label="Çmimi normal (€)" className="px-4 py-2.5">
        <input type="number" step="0.01" min={0} value={price} onChange={(e) => setPrice(e.target.value)} className="h-9 w-28 border border-stone-300 px-2 tabular-nums" aria-label="Çmimi normal" />
      </td>
      <td data-label="Çmimi promocional (€)" className="px-4 py-2.5">
        <input type="number" step="0.01" min={0} value={sale} placeholder="—" onChange={(e) => setSale(e.target.value)} className={`h-9 w-28 border px-2 tabular-nums ${invalid ? "border-sale" : "border-stone-300"}`} aria-label="Çmimi promocional" />
      </td>
      <td data-label="Ulja" className="px-4 py-2.5 text-sale tabular-nums">{pct ? `−${pct}%` : ""}</td>
      <td className="stack-actions px-4 py-2.5 text-right">
        {dirty && (
          <Button size="sm" disabled={pending || invalid} onClick={() => run(() => updatePrice({ id: row.id, price, salePrice: sale }))}>
            Ruaj
          </Button>
        )}
      </td>
    </tr>
  );
}
