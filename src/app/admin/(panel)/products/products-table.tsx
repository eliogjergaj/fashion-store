"use client";

import Image from "next/image";
import Link from "next/link";
import { Pencil, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { deleteProduct, setProductFlag, setProductStatus } from "../../actions";
import { useAction } from "@/components/admin/toast";
import { SelectInput, TextInput } from "@/components/admin/fields";
import { formatPrice, isOnSale, totalStock } from "@/lib/format";
import { normalizeText } from "@/lib/catalog/query";
import type { Product } from "@/lib/types";

type Opt = { id: string; name: string };
type FlagKey = "is_featured" | "is_new_arrival" | "is_best_seller" | "is_preorder";

const FLAG_FIELDS: { key: FlagKey; prop: keyof Product; label: string; short: string }[] = [
  { key: "is_featured", prop: "isFeatured", label: "Featured", short: "F" },
  { key: "is_new_arrival", prop: "isNewArrival", label: "New Arrival", short: "N" },
  { key: "is_best_seller", prop: "isBestSeller", label: "Best Seller", short: "B" },
  { key: "is_preorder", prop: "isPreorder", label: "Preorder", short: "P" },
];

export function ProductsTable({ products, categories, brands, initialFlag, initialStatus }: { products: Product[]; categories: Opt[]; brands: Opt[]; initialFlag: string; initialStatus: string }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [flag, setFlag] = useState(initialFlag);
  const { run, pending } = useAction();

  const rows = useMemo(() => {
    const term = normalizeText(q);
    return products.filter((p) => {
      if (term && !normalizeText(`${p.name} ${p.sku} ${p.brand?.name ?? ""}`).includes(term)) return false;
      if (status && p.status !== status) return false;
      if (category && p.category?.id !== category) return false;
      if (brand && p.brand?.id !== brand) return false;
      if (flag === "featured" && !p.isFeatured) return false;
      if (flag === "best" && !p.isBestSeller) return false;
      if (flag === "new" && !p.isNewArrival) return false;
      if (flag === "preorder" && !p.isPreorder) return false;
      if (flag === "sale" && !isOnSale(p)) return false;
      return true;
    });
  }, [products, q, status, category, brand, flag]);

  return (
    <div className="border border-stone-200 bg-paper">
      <div className="grid grid-cols-1 gap-3 border-b border-stone-200 p-4 md:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
        <label className="relative">
          <span className="sr-only">Kërko</span>
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
          <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko emër, SKU, markë…" className="pl-9" />
        </label>
        <SelectInput value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Statusi">
          <option value="">Të gjitha statuset</option>
          <option value="active">Aktive</option>
          <option value="draft">Draft</option>
          <option value="archived">Arkivuar</option>
        </SelectInput>
        <SelectInput value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Kategoria">
          <option value="">Të gjitha kategoritë</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </SelectInput>
        <SelectInput value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Marka">
          <option value="">Të gjitha markat</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </SelectInput>
        <SelectInput value={flag} onChange={(e) => setFlag(e.target.value)} aria-label="Etiketa">
          <option value="">Të gjitha</option>
          <option value="featured">Featured</option>
          <option value="new">New Arrivals</option>
          <option value="best">Best Sellers</option>
          <option value="preorder">Preorder</option>
          <option value="sale">Në ulje</option>
        </SelectInput>
      </div>

      <div className="overflow-x-auto">
        <table className={`table-stack w-full min-w-[900px] text-sm ${pending ? "opacity-70" : ""}`}>
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
              <th className="px-4 py-3 font-normal">Produkti</th>
              <th className="px-4 py-3 font-normal">Çmimi</th>
              <th className="px-4 py-3 font-normal">Stoku</th>
              <th className="px-4 py-3 font-normal">Statusi</th>
              <th className="px-4 py-3 font-normal">Etiketat</th>
              <th className="px-4 py-3 text-right font-normal">Veprime</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const stock = totalStock(p);
              return (
                <tr key={p.id} className="border-b border-stone-100 hover:bg-stone-50">
                  <td className="stack-main px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-11 shrink-0 overflow-hidden bg-stone-100">
                        {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="44px" className="object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/products/${p.id}`} className="block truncate font-medium hover:underline">
                          {p.name}
                        </Link>
                        <p className="text-xs text-stone-500">
                          {p.sku} · {p.brand?.name ?? "—"} · {p.category?.name ?? "—"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td data-label="Çmimi" className="px-4 py-3 tabular-nums">
                    {isOnSale(p) ? (
                      <>
                        <span className="text-sale">{formatPrice(p.salePrice!)}</span> <s className="text-xs text-stone-400">{formatPrice(p.price)}</s>
                      </>
                    ) : (
                      formatPrice(p.price)
                    )}
                  </td>
                  <td data-label="Stoku" className={`px-4 py-3 tabular-nums ${stock === 0 && !p.isPreorder ? "text-sale" : stock <= p.lowStockThreshold ? "text-amber-700" : ""}`}>
                    {p.isPreorder ? "Preorder" : stock}
                  </td>
                  <td data-label="Statusi" className="px-4 py-3">
                    <select
                      value={p.status}
                      onChange={(e) => run(() => setProductStatus({ id: p.id, status: e.target.value }))}
                      className={`border px-2 py-1 text-xs ${p.status === "active" ? "border-green-700/30 bg-green-50 text-green-800" : p.status === "draft" ? "border-stone-300 bg-stone-50" : "border-stone-300 bg-stone-200 text-stone-600"}`}
                      aria-label={`Statusi i ${p.name}`}
                    >
                      <option value="active">Aktiv</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Arkivuar</option>
                    </select>
                  </td>
                  <td data-label="Etiketat" className="px-4 py-3">
                    <div className="flex gap-1">
                      {FLAG_FIELDS.map((f) => {
                        const on = Boolean(p[f.prop]);
                        return (
                          <button
                            key={f.key}
                            title={f.label}
                            aria-label={`${f.label}: ${on ? "po" : "jo"}`}
                            aria-pressed={on}
                            onClick={() => run(() => setProductFlag({ id: p.id, flag: f.key, value: !on }))}
                            className={`flex size-7 items-center justify-center border text-[0.65rem] font-medium transition-colors ${on ? "border-ink bg-ink text-paper" : "border-stone-300 text-stone-400 hover:border-ink hover:text-ink"}`}
                          >
                            {f.short}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="stack-actions px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/admin/products/${p.id}`} className="p-2 hover:bg-stone-100" aria-label={`Ndrysho ${p.name}`}>
                        <Pencil className="size-4" />
                      </Link>
                      <button
                        className="p-2 text-stone-500 hover:bg-red-50 hover:text-sale"
                        aria-label={`Fshi ${p.name}`}
                        onClick={() => {
                          if (window.confirm(`Ta fshij "${p.name}" përgjithmonë? Kjo fshin edhe fotot dhe variantet.`)) run(() => deleteProduct(p.id));
                        }}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-16 text-center text-sm text-stone-500">
                  Asnjë produkt.{" "}
                  <Link href="/admin/products/new" className="underline">
                    Shto produktin e parë
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="border-t border-stone-200 px-4 py-3 text-xs text-stone-500">
        {rows.length} nga {products.length} produkte · F = Featured, N = New Arrival, B = Best Seller, P = Preorder
      </p>
    </div>
  );
}
