"use client";

import Image from "next/image";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { setCollectionProducts } from "../../../actions";
import { useAction } from "@/components/admin/toast";
import { TextInput } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { normalizeText } from "@/lib/catalog/query";

type P = { id: string; name: string; sku: string; image: string | null; status: string };

export function CollectionProducts({ collectionId, initial, products }: { collectionId: string; initial: string[]; products: P[] }) {
  const [selected, setSelected] = useState<string[]>(initial);
  const [q, setQ] = useState("");
  const [onlySelected, setOnlySelected] = useState(false);
  const { run, pending } = useAction();

  const shown = useMemo(() => {
    const t = normalizeText(q);
    return products.filter((p) => (!onlySelected || selected.includes(p.id)) && (!t || normalizeText(`${p.name} ${p.sku}`).includes(t)));
  }, [products, q, onlySelected, selected]);

  const dirty = selected.length !== initial.length || selected.some((id) => !initial.includes(id));

  return (
    <div className="border border-stone-200 bg-paper">
      <div className="flex flex-wrap items-center gap-3 border-b border-stone-200 p-4">
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Kërko</span>
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
          <TextInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Kërko produkt…" className="pl-9" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlySelected} onChange={(e) => setOnlySelected(e.target.checked)} className="size-4 accent-ink" /> Vetëm të zgjedhurat
        </label>
        <span className="text-xs text-stone-500">{selected.length} të zgjedhura</span>
        <Button size="sm" disabled={!dirty || pending} onClick={() => run(() => setCollectionProducts({ collectionId, productIds: selected }))}>
          {pending ? "Duke ruajtur…" : "Ruaj"}
        </Button>
      </div>
      <ul className="grid grid-cols-1 gap-px bg-stone-100 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => {
          const on = selected.includes(p.id);
          return (
            <li key={p.id} className="bg-paper">
              <label className={`flex cursor-pointer items-center gap-3 p-3 ${on ? "bg-sand-light" : ""}`}>
                <input type="checkbox" checked={on} onChange={(e) => setSelected((s) => (e.target.checked ? [...s, p.id] : s.filter((x) => x !== p.id)))} className="size-4 accent-ink" />
                <div className="relative h-12 w-9 shrink-0 overflow-hidden bg-stone-100">{p.image && <Image src={p.image} alt="" fill sizes="36px" className="object-cover" />}</div>
                <div className="min-w-0">
                  <p className="truncate text-sm">{p.name}</p>
                  <p className="text-xs text-stone-500">
                    {p.sku}
                    {p.status !== "active" && ` · ${p.status}`}
                  </p>
                </div>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
