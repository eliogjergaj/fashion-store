"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { updateStock } from "../../actions";
import { useAction } from "@/components/admin/toast";
import { SelectInput, TextInput } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { normalizeText } from "@/lib/catalog/query";

export interface InventoryRow {
  variantId: string;
  productId: string;
  productName: string;
  productStatus: string;
  isPreorder: boolean;
  threshold: number;
  image: string | null;
  sku: string;
  size: string | null;
  color: string | null;
  isActive: boolean;
  stock: number;
}

export function InventoryTable({ rows, initialFilter }: { rows: InventoryRow[]; initialFilter: string }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [edits, setEdits] = useState<Record<string, number>>({});
  const { run, pending } = useAction();

  const shown = useMemo(() => {
    const term = normalizeText(q);
    return rows.filter((r) => {
      if (term && !normalizeText(`${r.productName} ${r.sku} ${r.size ?? ""} ${r.color ?? ""}`).includes(term)) return false;
      if (filter === "out" && (r.stock > 0 || r.isPreorder)) return false;
      if (filter === "low" && (r.isPreorder || r.stock === 0 || r.stock > r.threshold)) return false;
      if (filter === "active" && r.productStatus !== "active") return false;
      return true;
    });
  }, [rows, q, filter]);

  const changed = Object.entries(edits).filter(([id, qty]) => rows.find((r) => r.variantId === id)?.stock !== qty);
  const value = (r: InventoryRow) => edits[r.variantId] ?? r.stock;
  const set = (id: string, qty: number) => setEdits((e) => ({ ...e, [id]: Math.max(0, Math.min(100000, Math.floor(qty) || 0)) }));

  const save = () =>
    run(
      () => updateStock(changed.map(([variantId, quantity]) => ({ variantId, quantity }))),
      (r) => r.ok && setEdits({}),
    );

  return (
    <div className="border border-stone-200 bg-paper">
      <div className="flex flex-wrap items-center gap-3 border-b border-stone-200 p-4">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Kërko</span>
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
          <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko produkt, SKU, madhësi…" className="pl-9" />
        </label>
        <SelectInput value={filter} onChange={(e) => setFilter(e.target.value)} className="w-auto" aria-label="Filtri">
          <option value="">Të gjitha variantet</option>
          <option value="active">Vetëm produktet aktive</option>
          <option value="low">Stok i ulët</option>
          <option value="out">Pa stok</option>
        </SelectInput>
        <Button size="sm" onClick={save} disabled={pending || changed.length === 0}>
          {pending ? "Duke ruajtur…" : `Ruaj ndryshimet${changed.length ? ` (${changed.length})` : ""}`}
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="table-stack w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
              <th className="px-4 py-3 font-normal">Produkti</th>
              <th className="px-4 py-3 font-normal">Varianti</th>
              <th className="px-4 py-3 font-normal">SKU</th>
              <th className="px-4 py-3 font-normal">Stoku</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const v = value(r);
              const dirty = edits[r.variantId] !== undefined && edits[r.variantId] !== r.stock;
              return (
                <tr key={r.variantId} className={`border-b border-stone-100 ${dirty ? "bg-amber-50" : ""} ${r.isActive ? "" : "opacity-50"}`}>
                  <td className="stack-main px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-8 shrink-0 overflow-hidden bg-stone-100">{r.image && <Image src={r.image} alt="" fill sizes="32px" className="object-cover" />}</div>
                      <Link href={`/admin/products/${r.productId}`} className="hover:underline">
                        {r.productName}
                      </Link>
                      {r.productStatus !== "active" && <span className="bg-stone-100 px-1.5 py-0.5 text-[0.65rem] text-stone-500">{r.productStatus}</span>}
                      {r.isPreorder && <span className="bg-ink px-1.5 py-0.5 text-[0.65rem] text-paper">Preorder</span>}
                    </div>
                  </td>
                  <td data-label="Varianti" className="px-4 py-2.5 text-stone-600">{[r.size, r.color].filter(Boolean).join(" · ") || "—"}</td>
                  <td data-label="SKU" className="px-4 py-2.5 font-mono text-xs text-stone-500">{r.sku}</td>
                  <td data-label="Stoku" className="px-4 py-2.5">
                    <div className="flex items-center gap-1">
                      <button className="flex size-8 items-center justify-center border border-stone-300 hover:bg-stone-100" onClick={() => set(r.variantId, v - 1)} aria-label="Ul stokun">
                        <Minus className="size-3" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={v}
                        onChange={(e) => set(r.variantId, Number(e.target.value))}
                        className={`h-8 w-20 border text-center tabular-nums ${!r.isPreorder && v === 0 ? "border-sale text-sale" : !r.isPreorder && v <= r.threshold ? "border-amber-500" : "border-stone-300"}`}
                        aria-label={`Stoku për ${r.sku}`}
                      />
                      <button className="flex size-8 items-center justify-center border border-stone-300 hover:bg-stone-100" onClick={() => set(r.variantId, v + 1)} aria-label="Rrit stokun">
                        <Plus className="size-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {shown.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-stone-500">
                  Asnjë variant.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
