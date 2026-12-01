"use client";

import Image from "next/image";
import { ArrowDownCircle, ArrowUpCircle, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { recordStockMovements } from "../../actions";
import { useAction } from "@/components/admin/toast";
import { TextInput } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { normalizeText } from "@/lib/catalog/query";
import { MAX_MOVEMENT_QTY, MAX_NOTE_LENGTH } from "@/lib/stock-movements";

export interface MovementVariant {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  isActive: boolean;
  stock: number;
}

export interface MovementProduct {
  id: string;
  name: string;
  image: string | null;
  status: string;
  variants: MovementVariant[];
}

type Kind = "out" | "in";
const SHOWN_LIMIT = 30;

/** Parses what the admin typed: null = empty, NaN = invalid. */
function parseQty(raw: string | undefined): number | null {
  if (raw === undefined || raw.trim() === "") return null;
  if (!/^\d+$/.test(raw.trim())) return Number.NaN;
  return Number(raw.trim());
}

const variantLabel = (v: MovementVariant) => [v.size, v.color].filter(Boolean).join(" · ") || "Pa variant";

export function MovementForm({ products }: { products: MovementProduct[] }) {
  const [kind, setKind] = useState<Kind>("out");
  const [q, setQ] = useState("");
  const [qty, setQty] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const { run, pending } = useAction();

  const index = useMemo(() => {
    const map = new Map<string, { product: MovementProduct; variant: MovementVariant }>();
    for (const p of products) for (const v of p.variants) map.set(v.id, { product: p, variant: v });
    return map;
  }, [products]);

  const matching = useMemo(() => {
    const term = normalizeText(q);
    if (!term) return products;
    return products.filter((p) =>
      normalizeText(`${p.name} ${p.variants.map((v) => `${v.sku} ${v.size ?? ""} ${v.color ?? ""}`).join(" ")}`).includes(term),
    );
  }, [products, q]);
  const shown = matching.slice(0, SHOWN_LIMIT);

  /** Validation message for one variant, or null when the value is fine/empty. */
  const problem = (v: MovementVariant): string | null => {
    const n = parseQty(qty[v.id]);
    if (n === null) return null;
    if (Number.isNaN(n)) return "Shkruani një numër të plotë.";
    if (n < 1) return "Sasia duhet të jetë të paktën 1.";
    if (n > MAX_MOVEMENT_QTY) return "Sasia është shumë e madhe.";
    if (kind === "out" && n > v.stock) return v.stock === 0 ? "Nuk ka stok." : `Ka vetëm ${v.stock} copë.`;
    return null;
  };

  const lines = Object.entries(qty)
    .map(([id, raw]) => ({ id, n: parseQty(raw), entry: index.get(id) }))
    .filter((l): l is { id: string; n: number; entry: { product: MovementProduct; variant: MovementVariant } } => l.n !== null && l.entry !== undefined);
  const errors = lines.filter((l) => problem(l.entry.variant) !== null);
  const units = lines.reduce((s, l) => s + (Number.isFinite(l.n) ? l.n : 0), 0);
  const canSave = lines.length > 0 && errors.length === 0 && !pending && note.length <= MAX_NOTE_LENGTH;

  const setValue = (id: string, value: string) =>
    setQty((cur) => {
      const next = { ...cur };
      if (value === "") delete next[id];
      else next[id] = value;
      return next;
    });

  const save = () => {
    if (!canSave) return;
    const verb = kind === "out" ? "SHITJE — stoku do të ulet" : "HYRJE — stoku do të rritet";
    const detail = lines
      .map((l) => `• ${l.entry.product.name} (${variantLabel(l.entry.variant)}): ${kind === "out" ? "−" : "+"}${l.n}  →  ${l.entry.variant.stock + (kind === "out" ? -l.n : l.n)}`)
      .join("\n");
    if (!window.confirm(`${verb}\n\n${detail}\n\nGjithsej: ${units} copë. Vazhdoni?`)) return;
    run(
      () => recordStockMovements({ type: kind, note, items: lines.map((l) => ({ variantId: l.id, quantity: l.n })) }),
      (r) => {
        if (r.ok) {
          setQty({});
          setNote("");
        }
      },
    );
  };

  return (
    <div className="border border-stone-200 bg-paper">
      {/* 1. Type */}
      <div className="grid grid-cols-2 border-b border-stone-200">
        {(
          [
            { k: "out", label: "Shitje", hint: "Ul stokun", Icon: ArrowDownCircle, active: "bg-sale text-paper" },
            { k: "in", label: "Hyrje në dyqan", hint: "Rrit stokun", Icon: ArrowUpCircle, active: "bg-emerald-700 text-white" },
          ] as const
        ).map(({ k, label, hint, Icon, active }) => (
          <button
            key={k}
            type="button"
            onClick={() => setKind(k)}
            aria-pressed={kind === k}
            className={`flex items-center justify-center gap-2 px-3 py-4 text-sm transition-colors ${kind === k ? active : "text-stone-600 hover:bg-stone-50"}`}
          >
            <Icon className="size-5 shrink-0" />
            <span className="text-left leading-tight">
              <span className="block font-medium">{label}</span>
              <span className={`block text-xs ${kind === k ? "opacity-90" : "text-stone-500"}`}>{hint}</span>
            </span>
          </button>
        ))}
      </div>

      {/* 2. Search */}
      <div className="border-b border-stone-200 p-4">
        <label className="relative block">
          <span className="sr-only">Kërko produktin</span>
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
          <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko produktin, SKU, madhësinë, ngjyrën…" className="pl-9" />
        </label>
        <p className="mt-2 text-xs text-stone-500">
          Shkruani sasinë {kind === "out" ? "e shitur" : "që hyri"} te varianti përkatës. Stoku llogaritet automatikisht.
        </p>
      </div>

      {/* 3. Products → variants */}
      <div className="max-h-[60vh] overflow-y-auto">
        {shown.map((p) => (
          <div key={p.id} className="border-b border-stone-100">
            <div className="flex items-center gap-3 bg-stone-50 px-4 py-2">
              <div className="relative h-10 w-8 shrink-0 overflow-hidden bg-stone-100">
                {p.image && <Image src={p.image} alt="" fill sizes="32px" className="object-cover" />}
              </div>
              <span className="min-w-0 truncate text-sm font-medium">{p.name}</span>
              {p.status !== "active" && <span className="shrink-0 bg-stone-200 px-1.5 py-0.5 text-[0.65rem] text-stone-600">{p.status}</span>}
            </div>
            {p.variants.length === 0 && <p className="px-4 py-3 text-xs text-stone-500">Ky produkt nuk ka variante.</p>}
            {p.variants.map((v) => {
              const n = parseQty(qty[v.id]);
              const err = problem(v);
              const after = n !== null && Number.isFinite(n) ? v.stock + (kind === "out" ? -n : n) : null;
              return (
                <div key={v.id} className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2.5 ${n !== null ? (err ? "bg-red-50" : "bg-amber-50") : ""} ${v.isActive ? "" : "opacity-60"}`}>
                  <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
                    <p className="text-sm">{variantLabel(v)}</p>
                    <p className="font-mono text-[0.7rem] break-all text-stone-500">{v.sku}</p>
                  </div>
                  <div className="text-xs text-stone-500 sm:w-24 sm:text-right">
                    Gjendja: <span className={`font-medium tabular-nums ${v.stock === 0 ? "text-sale" : "text-ink"}`}>{v.stock}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 text-right text-sm text-stone-500">{kind === "out" ? "−" : "+"}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={qty[v.id] ?? ""}
                      onChange={(e) => setValue(v.id, e.target.value.replace(/[^\d]/g, ""))}
                      placeholder="0"
                      className={`h-9 w-20 border text-center tabular-nums ${err ? "border-sale text-sale" : "border-stone-300"}`}
                      aria-label={`Sasia për ${p.name} ${variantLabel(v)}`}
                      aria-invalid={err ? "true" : "false"}
                    />
                    <span className="w-14 text-xs tabular-nums text-stone-500">{after !== null && !err ? `→ ${after}` : ""}</span>
                  </div>
                  {err && (
                    <p className="w-full text-right text-xs text-sale" role="alert">
                      {err}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ))}
        {matching.length === 0 && <p className="px-4 py-12 text-center text-sm text-stone-500">Asnjë produkt nuk përputhet me kërkimin.</p>}
        {matching.length > SHOWN_LIMIT && (
          <p className="px-4 py-3 text-center text-xs text-stone-500">
            Shfaqen {SHOWN_LIMIT} nga {matching.length} produkte. Kërkoni për të gjetur produktin që ju duhet.
          </p>
        )}
      </div>

      {/* 4. Summary + save */}
      <div className="border-t border-stone-200 bg-stone-50 p-4">
        <h3 className="text-sm font-medium">
          Përmbledhja{" "}
          <span className="font-normal text-stone-500">
            ({lines.length} {lines.length === 1 ? "variant" : "variante"}, {units} copë)
          </span>
        </h3>
        {lines.length === 0 ? (
          <p className="mt-2 text-xs text-stone-500">Ende nuk keni shënuar asnjë sasi.</p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-200 border border-stone-200 bg-paper text-sm">
            {lines.map((l) => {
              const err = problem(l.entry.variant);
              const after = Number.isFinite(l.n) ? l.entry.variant.stock + (kind === "out" ? -l.n : l.n) : null;
              return (
                <li key={l.id} className="flex items-center gap-3 px-3 py-2">
                  <span className="min-w-0 flex-1 truncate">
                    {l.entry.product.name} <span className="text-stone-500">· {variantLabel(l.entry.variant)}</span>
                  </span>
                  <span className={`shrink-0 tabular-nums ${err ? "text-sale" : ""}`}>
                    {err ?? (
                      <>
                        {l.entry.variant.stock} {kind === "out" ? "−" : "+"} {l.n} = <strong>{after}</strong>
                      </>
                    )}
                  </span>
                  <button type="button" onClick={() => setValue(l.id, "")} className="shrink-0 text-stone-400 hover:text-ink" aria-label="Hiqe rreshtin">
                    <X className="size-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <label className="mt-4 block">
          <span className="mb-1.5 block text-xs font-medium text-ink-soft">Shënim (opsional)</span>
          <TextInput
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={MAX_NOTE_LENGTH}
            placeholder={kind === "out" ? "p.sh. Porosi WhatsApp — Ana, Tiranë" : "p.sh. Furnizim nga fabrika, fatura nr. 12"}
          />
        </label>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {errors.length > 0 ? (
            <p className="text-xs text-sale">Korrigjoni {errors.length === 1 ? "rreshtin me gabim" : `${errors.length} rreshtat me gabim`} para se të ruani.</p>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            {lines.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setQty({})} disabled={pending}>
                Pastro
              </Button>
            )}
            <Button size="sm" onClick={save} disabled={!canSave}>
              {pending ? "Duke ruajtur…" : kind === "out" ? `Regjistro shitjen${units ? ` (${units})` : ""}` : `Regjistro hyrjen${units ? ` (${units})` : ""}`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
