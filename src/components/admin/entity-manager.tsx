"use client";

import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { ActionResult } from "@/app/admin/actions";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { slugify } from "@/lib/format";
import { Checkbox, Field, SelectInput, TextArea, TextInput } from "./fields";
import { SingleImageField } from "./image-upload";
import { useAction } from "./toast";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Values = Record<string, any>;

export type FieldDef =
  | { name: string; label: string; type: "text" | "textarea" | "number" | "datetime" | "color"; hint?: string; full?: boolean; showIf?: { field: string; notIn: string[] } }
  | { name: string; label: string; type: "slug"; from: string; hint?: string }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; hint?: string }
  | { name: string; label: string; type: "multicheck"; options: { value: string; label: string }[] }
  | { name: string; label: string; type: "checkbox" }
  | { name: string; label: string; type: "image"; folder: string; aspect?: string; hint?: string; showIf?: { field: string; notIn: string[] } };

export type ColumnDef = { key: string; label: string; kind?: "text" | "image" | "bool" | "color" | "muted" | "badge"; map?: Record<string, string> };

export function EntityManager({
  title,
  rows,
  fields,
  columns,
  empty,
  save,
  remove,
  rowLink,
  groupBy,
  groupLabels,
}: {
  title: string;
  rows: Values[];
  fields: FieldDef[];
  columns: ColumnDef[];
  empty: Values;
  save: (values: Values) => Promise<ActionResult>;
  remove: (id: string) => Promise<ActionResult>;
  /** Optional extra link per row: { label, hrefPrefix } → `${hrefPrefix}${row.id}` */
  rowLink?: { label: string; hrefPrefix: string };
  groupBy?: string;
  groupLabels?: Record<string, string>;
}) {
  const [editing, setEditing] = useState<Values | null>(null);
  const { run, pending } = useAction();

  const groups = groupBy
    ? Object.entries(
        rows.reduce<Record<string, Values[]>>((acc, r) => {
          (acc[r[groupBy]] ??= []).push(r);
          return acc;
        }, {}),
      )
    : [["", rows] as [string, Values[]]];

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => setEditing({ ...empty })}>
          <Plus className="size-3.5" /> Shto
        </Button>
      </div>
      <div className="space-y-6">
        {groups.map(([group, list]) => (
          <div key={group} className="border border-stone-200 bg-paper">
            {groupBy && <p className="border-b border-stone-200 px-4 py-2.5 text-xs font-medium tracking-wide uppercase">{groupLabels?.[group] ?? group}</p>}
            <div className="overflow-x-auto">
              <table className={`table-stack w-full min-w-[640px] text-sm ${pending ? "opacity-70" : ""}`}>
                <thead>
                  <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
                    {columns.map((c) => (
                      <th key={c.key} className="px-4 py-3 font-normal">
                        {c.label}
                      </th>
                    ))}
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {list.map((row) => (
                    <tr key={row.id} className="border-b border-stone-100 hover:bg-stone-50">
                      {columns.map((c, ci) => (
                        <td key={c.key} data-label={ci === 0 ? undefined : c.label} className={`px-4 py-2.5 ${ci === 0 ? "stack-main font-medium md:font-normal" : ""}`}>
                          <Cell value={row[c.key]} kind={c.kind} map={c.map} />
                        </td>
                      ))}
                      <td className="stack-actions px-4 py-2.5">
                        <div className="flex items-center justify-end gap-1">
                          {rowLink && (
                            <Link href={`${rowLink.hrefPrefix}${row.id}`} className="mr-2 text-xs underline underline-offset-4">
                              {rowLink.label}
                            </Link>
                          )}
                          <button className="p-2 hover:bg-stone-100" onClick={() => setEditing({ ...row })} aria-label="Ndrysho">
                            <Pencil className="size-4" />
                          </button>
                          <button
                            className="p-2 text-stone-500 hover:bg-red-50 hover:text-sale"
                            aria-label="Fshi"
                            onClick={() => window.confirm(`Ta fshij “${row[columns[0].key] ?? row.name ?? row.title}”?`) && run(() => remove(row.id))}
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="border border-stone-200 bg-paper px-4 py-12 text-center text-sm text-stone-500">Asnjë element ende.</p>}
      </div>

      <Drawer open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? `Ndrysho — ${title}` : `Shto — ${title}`} widthClass="max-w-lg" labelledById="entity-drawer-title">
        {editing && (
          <EntityForm
            key={editing.id ?? "new"}
            initial={editing}
            fields={fields}
            onSubmit={(values, setErrors) =>
              run(
                () => save(values),
                (r) => {
                  if (r.ok) setEditing(null);
                  else if (r.fieldErrors) setErrors(r.fieldErrors);
                },
              )
            }
            pending={pending}
          />
        )}
      </Drawer>
    </>
  );
}

function Cell({ value, kind, map }: { value: any; kind?: ColumnDef["kind"]; map?: Record<string, string> }) {
  if (kind === "image")
    return value ? (
      <div className="relative h-12 w-16 overflow-hidden bg-stone-100">
        <Image src={value} alt="" fill sizes="64px" className="object-cover" />
      </div>
    ) : (
      <span className="text-stone-300">—</span>
    );
  if (kind === "bool") return value ? <span className="text-green-700">Po</span> : <span className="text-stone-400">Jo</span>;
  if (kind === "color")
    return (
      <span className="flex items-center gap-2">
        <span className="size-5 rounded-full border border-stone-300" style={{ backgroundColor: value || "transparent" }} />
        <span className="font-mono text-xs">{value || "—"}</span>
      </span>
    );
  if (kind === "badge") return <span className="bg-stone-100 px-2 py-0.5 text-xs">{map?.[value] ?? value}</span>;
  if (Array.isArray(value)) return <span className="text-stone-600">{value.map((v) => map?.[v] ?? v).join(", ")}</span>;
  if (kind === "muted") return <span className="text-xs text-stone-500">{value ?? "—"}</span>;
  return <span>{map?.[value] ?? value ?? "—"}</span>;
}

function toLocalInput(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function EntityForm({
  initial,
  fields,
  onSubmit,
  pending,
}: {
  initial: Values;
  fields: FieldDef[];
  onSubmit: (values: Values, setErrors: (e: Record<string, string>) => void) => void;
  pending: boolean;
}) {
  const prepared = { ...initial };
  for (const f of fields) {
    if (f.type === "datetime") prepared[f.name] = toLocalInput(initial[f.name]);
    if (f.type === "number" && prepared[f.name] != null) prepared[f.name] = String(prepared[f.name]);
    if ((f.type === "text" || f.type === "textarea" || f.type === "image" || f.type === "color" || f.type === "slug") && prepared[f.name] == null) prepared[f.name] = "";
  }
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const { register, handleSubmit, setValue, watch, setError, formState } = useForm<Values>({ defaultValues: prepared });
  const errors = formState.errors as Record<string, { message?: string }>;

  const visible = (f: FieldDef) => !("showIf" in f && f.showIf) || !f.showIf.notIn.includes(watch(f.showIf.field));

  return (
    <form
      noValidate
      className="space-y-4 p-5 md:p-6"
      onSubmit={handleSubmit((values) => {
        const out = { ...values };
        for (const f of fields) {
          if (f.type === "number") out[f.name] = out[f.name] === "" ? 0 : Number(out[f.name]);
          if (f.type === "multicheck") out[f.name] = Array.isArray(out[f.name]) ? out[f.name] : out[f.name] ? [out[f.name]] : [];
        }
        onSubmit(out, (errs) => Object.entries(errs).forEach(([k, m]) => setError(k, { message: m })));
      })}
    >
      {fields.filter(visible).map((f) => {
        const error = errors[f.name]?.message;
        switch (f.type) {
          case "text":
          case "number":
          case "datetime":
            return (
              <Field key={f.name} label={f.label} error={error} hint={f.hint}>
                <TextInput
                  type={f.type === "number" ? "number" : f.type === "datetime" ? "datetime-local" : "text"}
                  {...register(f.name, {
                    onChange: (e) => {
                      const slugField = fields.find((x) => x.type === "slug" && x.from === f.name);
                      if (slugField && !slugTouched) setValue(slugField.name, slugify(e.target.value));
                    },
                  })}
                  invalid={!!error}
                />
              </Field>
            );
          case "color":
            return (
              <Field key={f.name} label={f.label} error={error} hint={f.hint}>
                <div className="flex gap-2">
                  <input type="color" value={watch(f.name) || "#000000"} onChange={(e) => setValue(f.name, e.target.value, { shouldDirty: true })} className="h-11 w-14 border border-stone-300" aria-label="Zgjidh ngjyrën" />
                  <TextInput {...register(f.name)} placeholder="#000000" invalid={!!error} />
                </div>
              </Field>
            );
          case "textarea":
            return (
              <Field key={f.name} label={f.label} error={error} hint={f.hint}>
                <TextArea rows={4} {...register(f.name)} invalid={!!error} />
              </Field>
            );
          case "slug":
            return (
              <Field key={f.name} label={f.label} error={error} hint={f.hint}>
                <TextInput {...register(f.name, { onChange: () => setSlugTouched(true) })} invalid={!!error} />
              </Field>
            );
          case "select":
            return (
              <Field key={f.name} label={f.label} error={error} hint={f.hint}>
                <SelectInput {...register(f.name)} invalid={!!error}>
                  {f.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            );
          case "multicheck":
            return (
              <fieldset key={f.name}>
                <legend className="mb-1.5 text-xs font-medium text-ink-soft">{f.label}</legend>
                <div className="flex flex-wrap gap-4">
                  {f.options.map((o) => (
                    <label key={o.value} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" value={o.value} {...register(f.name)} className="size-4 accent-ink" />
                      {o.label}
                    </label>
                  ))}
                </div>
                {error && <p className="mt-1 text-xs text-sale">{error}</p>}
              </fieldset>
            );
          case "checkbox":
            return <Checkbox key={f.name} label={f.label} {...register(f.name)} />;
          case "image":
            return (
              <Field key={f.name} label={f.label} error={error} hint={f.hint}>
                <SingleImageField value={watch(f.name) ?? ""} onChange={(url) => setValue(f.name, url, { shouldDirty: true })} folder={f.folder} aspect={f.aspect} />
              </Field>
            );
        }
      })}
      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={pending} className="flex-1">
          {pending ? "Duke ruajtur…" : "Ruaj"}
        </Button>
      </div>
    </form>
  );
}
