"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Trash2, Wand2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { saveProduct } from "../../actions";
import { useAction } from "@/components/admin/toast";
import { Card, Checkbox, Field, SelectInput, TextArea, TextInput } from "@/components/admin/fields";
import { uploadImage } from "@/components/admin/image-upload";
import { Button } from "@/components/ui/button";
import { slugify } from "@/lib/format";

type Opt = { id: string; name: string };
export interface Attributes {
  sizes: { id: string; label: string; sizeGroup: string }[];
  colors: { id: string; name: string; hex: string }[];
}

export interface ProductFormValues {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  brandId: string;
  categoryId: string;
  gender: "women" | "men" | "unisex";
  description: string;
  nameEn: string;
  descriptionEn: string;
  preorderNoteEn: string;
  price: string;
  salePrice: string;
  status: "draft" | "active" | "archived";
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isPreorder: boolean;
  preorderNote: string;
  lowStockThreshold: string;
  images: { id?: string; url: string; storagePath: string | null; alt: string; color: string }[];
  variants: { id?: string; sku: string; size: string; color: string; colorHex: string; isActive: boolean; stock: string }[];
  collectionIds: string[];
}

export const emptyProduct: ProductFormValues = {
  name: "",
  slug: "",
  sku: "",
  brandId: "",
  categoryId: "",
  gender: "women",
  description: "",
  nameEn: "",
  descriptionEn: "",
  preorderNoteEn: "",
  price: "",
  salePrice: "",
  status: "draft",
  isFeatured: false,
  isNewArrival: true,
  isBestSeller: false,
  isPreorder: false,
  preorderNote: "",
  lowStockThreshold: "3",
  images: [],
  variants: [],
  collectionIds: [],
};

const code = (s: string, n: number) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase()
    .slice(0, n);

export function ProductForm({
  initial,
  brands,
  categories,
  collections,
  attributes,
}: {
  initial: ProductFormValues;
  brands: Opt[];
  categories: Opt[];
  collections: Opt[];
  attributes: Attributes;
}) {
  const router = useRouter();
  const { run, pending } = useAction();
  const isNew = !initial.id;
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pickSizes, setPickSizes] = useState<string[]>([]);
  const [pickColors, setPickColors] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    getValues,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProductFormValues>({ defaultValues: initial });

  // After a save the server re-renders with fresh DB ids for new images/variants;
  // adopt them so the next save updates instead of inserting duplicates.
  const initialKey = JSON.stringify(initial);
  useEffect(() => {
    reset(JSON.parse(initialKey) as ProductFormValues);
  }, [initialKey, reset]);
  const images = useFieldArray({ control, name: "images" });
  const variants = useFieldArray({ control, name: "variants" });

  const price = Number(watch("price"));
  const sale = Number(watch("salePrice"));
  const discount = price > 0 && sale > 0 && sale < price ? Math.round((1 - sale / price) * 100) : 0;
  const isPreorder = watch("isPreorder");

  const onUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadError(null);
    const list = Array.from(files).slice(0, 20 - images.fields.length);
    setUploading((n) => n + list.length);
    for (const file of list) {
      try {
        const up = await uploadImage(file, "products");
        images.append({ url: up.url, storagePath: up.storagePath, alt: getValues("name"), color: "" });
      } catch (e) {
        setUploadError(e instanceof Error ? e.message : "Ngarkimi dështoi.");
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const generateVariants = () => {
    const base = getValues("sku") || "SKU";
    const existing = new Set(getValues("variants").map((v) => `${v.size}|${v.color}`));
    const sizes = pickSizes.length ? pickSizes : [""];
    const colors = pickColors.length ? pickColors : [""];
    for (const color of colors) {
      for (const size of sizes) {
        if (existing.has(`${size}|${color}`)) continue;
        const hex = attributes.colors.find((c) => c.name === color)?.hex ?? "";
        variants.append({
          sku: [base, color && code(color, 3), size && code(size, 6)].filter(Boolean).join("-"),
          size,
          color,
          colorHex: hex,
          isActive: true,
          stock: "0",
        });
      }
    }
    setPickSizes([]);
    setPickColors([]);
  };

  const onSubmit = (values: ProductFormValues) => {
    run(
      () =>
        saveProduct({
          ...values,
          images: values.images.map((i) => ({ ...i, storagePath: i.storagePath ?? null })),
          variants: values.variants.map((v) => ({ ...v, stock: v.stock === "" ? "0" : v.stock })),
        }),
      (r) => {
        if (r.ok) {
          if (isNew && r.id) router.replace(`/admin/products/${r.id}`);
        } else if (r.fieldErrors) {
          for (const [path, message] of Object.entries(r.fieldErrors)) {
            setError(path as keyof ProductFormValues, { message });
          }
        }
      },
    );
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const err = (path: string) => (errors as any)?.[path]?.message ?? path.split(".").reduce((o: any, k) => o?.[k], errors)?.message;

  const sizeGroups = attributes.sizes.reduce<Record<string, string[]>>((acc, s) => {
    (acc[s.sizeGroup] ??= []).push(s.label);
    return acc;
  }, {});

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]" noValidate>
      <div className="space-y-6">
        <Card title="Informacioni bazë">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Emri i produktit *" error={err("name")} className="md:col-span-2">
              <TextInput
                {...register("name", {
                  required: "Emri është i detyrueshëm.",
                  onChange: (e) => {
                    if (!slugTouched) setValue("slug", slugify(e.target.value));
                  },
                })}
                invalid={!!errors.name}
              />
            </Field>
            <Field label="Slug (URL) *" error={err("slug")} hint="/products/slug-i-produktit">
              <TextInput {...register("slug", { required: "Slug-u mungon.", onChange: () => setSlugTouched(true) })} invalid={!!errors.slug} />
            </Field>
            <Field label="SKU kryesor *" error={err("sku")} hint="Unik, p.sh. VE-DRE-1001">
              <TextInput {...register("sku", { required: "SKU mungon." })} invalid={!!errors.sku} className="uppercase" />
            </Field>
            <Field label="Marka">
              <SelectInput {...register("brandId")}>
                <option value="">— Pa markë —</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Kategoria">
              <SelectInput {...register("categoryId")}>
                <option value="">— Pa kategori —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Gjinia">
              <SelectInput {...register("gender")}>
                <option value="women">Femra</option>
                <option value="men">Meshkuj</option>
                <option value="unisex">Unisex</option>
              </SelectInput>
            </Field>
            <Field label="Statusi" hint="Vetëm produktet “Aktive” shfaqen në dyqan.">
              <SelectInput {...register("status")}>
                <option value="draft">Draft</option>
                <option value="active">Aktiv</option>
                <option value="archived">Arkivuar</option>
              </SelectInput>
            </Field>
            <Field label="Përshkrimi" error={err("description")} className="md:col-span-2">
              <TextArea rows={6} {...register("description")} />
            </Field>
          </div>
        </Card>

        <Card title="English (opsionale)">
          <p className="mb-4 text-xs text-stone-500">Shfaqet në faqen angleze të dyqanit. Nëse e lini bosh, shfaqet teksti shqip.</p>
          <div className="grid grid-cols-1 gap-4">
            <Field label="Emri në anglisht" error={err("nameEn")} hint="p.sh. Satin Evening Dress">
              <TextInput {...register("nameEn")} invalid={!!errors.nameEn} />
            </Field>
            <Field label="Përshkrimi në anglisht" error={err("descriptionEn")}>
              <TextArea rows={5} {...register("descriptionEn")} />
            </Field>
          </div>
        </Card>

        <Card title={`Fotografitë (${images.fields.length}/20)`}>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.fields.map((img, i) => (
              <li key={img.id} className="border border-stone-200">
                <div className="relative aspect-[3/4] bg-stone-100">
                  <Image src={img.url} alt="" fill sizes="200px" className="object-cover" />
                  {i === 0 && <span className="absolute top-1 left-1 bg-ink px-1.5 py-0.5 text-[0.6rem] text-paper">Kryesore</span>}
                  {i === 1 && <span className="absolute top-1 left-1 bg-paper px-1.5 py-0.5 text-[0.6rem]">Hover</span>}
                </div>
                <div className="space-y-1.5 p-2">
                  <TextInput {...register(`images.${i}.alt`)} placeholder="Teksti alternativ" className="py-1.5 text-xs" aria-label="Teksti alternativ" />
                  <TextInput {...register(`images.${i}.color`)} placeholder="Ngjyra (opsionale)" className="py-1.5 text-xs" aria-label="Ngjyra e fotos" list="color-options" />
                  <div className="flex justify-between">
                    <div className="flex">
                      <button type="button" disabled={i === 0} onClick={() => images.move(i, i - 1)} className="p-1 disabled:opacity-30" aria-label="Lëviz para">
                        <ArrowUp className="size-3.5" />
                      </button>
                      <button type="button" disabled={i === images.fields.length - 1} onClick={() => images.move(i, i + 1)} className="p-1 disabled:opacity-30" aria-label="Lëviz pas">
                        <ArrowDown className="size-3.5" />
                      </button>
                    </div>
                    <button type="button" onClick={() => images.remove(i)} className="p-1 text-sale" aria-label="Hiq foton">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
            {images.fields.length < 20 && (
              <li>
                <button type="button" onClick={() => fileRef.current?.click()} className="flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 border border-dashed border-stone-300 text-xs text-stone-500 hover:border-ink hover:text-ink">
                  {uploading > 0 ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" strokeWidth={1.25} />}
                  {uploading > 0 ? `Duke ngarkuar (${uploading})…` : "Ngarko foto"}
                </button>
              </li>
            )}
          </ul>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden" onChange={(e) => onUpload(e.target.files)} />
          <datalist id="color-options">
            {attributes.colors.map((c) => (
              <option key={c.id} value={c.name} />
            ))}
          </datalist>
          {uploadError && <p className="mt-2 text-xs text-sale">{uploadError}</p>}
          <p className="mt-3 text-xs text-stone-500">Rekomandohet raport 3:4 (p.sh. 1200×1600px), JPG/WEBP deri në 8MB. Fotoja e dytë shfaqet gjatë hover-it.</p>
        </Card>

        <Card title="Variantet & stoku">
          <div className="mb-5 space-y-3 bg-stone-50 p-4">
            <p className="flex items-center gap-2 text-xs font-medium">
              <Wand2 className="size-3.5" /> Gjenero variante (madhësi × ngjyrë)
            </p>
            {Object.entries(sizeGroups).map(([group, labels]) => (
              <div key={group} className="flex flex-wrap items-center gap-1.5">
                <span className="w-20 text-[0.65rem] text-stone-500 uppercase">{group}</span>
                {labels.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPickSizes((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]))}
                    className={`border px-2 py-1 text-xs ${pickSizes.includes(s) ? "border-ink bg-ink text-paper" : "border-stone-300 bg-paper"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            ))}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="w-20 text-[0.65rem] text-stone-500 uppercase">Ngjyrat</span>
              {attributes.colors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setPickColors((p) => (p.includes(c.name) ? p.filter((x) => x !== c.name) : [...p, c.name]))}
                  className={`flex items-center gap-1.5 border px-2 py-1 text-xs ${pickColors.includes(c.name) ? "border-ink bg-ink text-paper" : "border-stone-300 bg-paper"}`}
                >
                  <span className="size-3 rounded-full border border-stone-300" style={{ backgroundColor: c.hex || "#ccc" }} />
                  {c.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm" variant="outline" onClick={generateVariants} disabled={!pickSizes.length && !pickColors.length}>
                Shto variantet
              </Button>
              <button type="button" className="text-xs underline underline-offset-4" onClick={() => variants.append({ sku: `${getValues("sku") || "SKU"}-${variants.fields.length + 1}`, size: "", color: "", colorHex: "", isActive: true, stock: "0" })}>
                + Variant manual
              </button>
              <Link href="/admin/attributes" className="text-xs text-stone-500 underline underline-offset-4">
                Menaxho madhësitë & ngjyrat
              </Link>
            </div>
          </div>

          {err("variants") && <p className="mb-3 text-xs text-sale">{err("variants")}</p>}
          {variants.fields.length === 0 ? (
            <p className="text-sm text-stone-500">Asnjë variant. Çdo produkt ka nevojë për të paktën një variant (p.sh. “One Size”).</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="table-stack w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="text-left text-xs text-stone-500">
                    <th className="pb-2 font-normal">Madhësia</th>
                    <th className="pb-2 font-normal">Ngjyra</th>
                    <th className="pb-2 font-normal">HEX</th>
                    <th className="pb-2 font-normal">SKU e variantit</th>
                    <th className="pb-2 font-normal">Stoku</th>
                    <th className="pb-2 font-normal">Aktiv</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {variants.fields.map((v, i) => (
                    <tr key={v.id} className="border-t border-stone-100 align-top">
                      <td data-label="Madhësia" className="py-2 pr-2">
                        <TextInput {...register(`variants.${i}.size`)} className="w-24 py-1.5 text-xs" aria-label="Madhësia" invalid={!!err(`variants.${i}.size`)} />
                        {err(`variants.${i}.size`) && <p className="mt-1 text-[0.65rem] text-sale">{err(`variants.${i}.size`)}</p>}
                      </td>
                      <td data-label="Ngjyra" className="py-2 pr-2">
                        <TextInput {...register(`variants.${i}.color`)} list="color-options" className="w-28 py-1.5 text-xs" aria-label="Ngjyra" />
                      </td>
                      <td data-label="HEX" className="py-2 pr-2">
                        <div className="flex items-center gap-1">
                          <span className="size-5 shrink-0 rounded-full border border-stone-300" style={{ backgroundColor: watch(`variants.${i}.colorHex`) || "transparent" }} />
                          <TextInput {...register(`variants.${i}.colorHex`)} placeholder="#000000" className="w-24 py-1.5 text-xs" aria-label="Kodi HEX" />
                        </div>
                      </td>
                      <td data-label="SKU e variantit" className="py-2 pr-2">
                        <TextInput {...register(`variants.${i}.sku`, { required: true })} className="w-48 py-1.5 text-xs uppercase" aria-label="SKU e variantit" invalid={!!err(`variants.${i}.sku`)} />
                        {err(`variants.${i}.sku`) && <p className="mt-1 text-[0.65rem] text-sale">{err(`variants.${i}.sku`)}</p>}
                      </td>
                      <td data-label="Stoku" className="py-2 pr-2">
                        <TextInput type="number" min={0} {...register(`variants.${i}.stock`)} className="w-20 py-1.5 text-xs" aria-label="Stoku" />
                      </td>
                      <td data-label="Aktiv" className="py-2 pr-2 pt-3.5">
                        <input type="checkbox" {...register(`variants.${i}.isActive`)} className="size-4 accent-ink" aria-label="Aktiv" />
                      </td>
                      <td className="stack-actions py-2 text-right">
                        <button type="button" onClick={() => variants.remove(i)} className="p-1.5 text-stone-400 hover:text-sale" aria-label="Fshi variantin">
                          <Trash2 className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Çmimi">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Çmimi normal (€) *" error={err("price")}>
              <TextInput type="number" step="0.01" min={0} {...register("price", { required: "Çmimi mungon." })} invalid={!!errors.price} />
            </Field>
            <Field label="Çmimi promocional" error={err("salePrice")}>
              <TextInput type="number" step="0.01" min={0} {...register("salePrice")} invalid={!!errors.salePrice} placeholder="—" />
            </Field>
          </div>
          <p className="mt-3 text-xs text-stone-500">{discount > 0 ? <span className="text-sale">Ulje: −{discount}%</span> : "Lëreni bosh çmimin promocional nëse nuk ka ulje."}</p>
        </Card>

        <Card title="Shfaqja në dyqan">
          <div className="space-y-2.5">
            <Checkbox label="Featured (i veçuar)" {...register("isFeatured")} />
            <Checkbox label="New Arrival" {...register("isNewArrival")} />
            <Checkbox label="Best Seller" {...register("isBestSeller")} />
            <Checkbox label="Preorder" {...register("isPreorder")} />
            {isPreorder && (
              <Field label="Shënim preorder" hint="p.sh. “Mbërrin brenda 15 ditëve”">
                <TextInput {...register("preorderNote")} />
              </Field>
            )}
            {isPreorder && (
              <Field label="Shënim preorder (anglisht)" hint="p.sh. “Arrives within 15 days”">
                <TextInput {...register("preorderNoteEn")} />
              </Field>
            )}
            <Field label="Pragu i stokut të ulët" hint="“Limited stock” shfaqet kur stoku total është ≤ kësaj vlere.">
              <TextInput type="number" min={0} {...register("lowStockThreshold")} />
            </Field>
          </div>
        </Card>

        {collections.length > 0 && (
          <Card title="Koleksionet">
            <div className="space-y-2">
              {collections.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" value={c.id} {...register("collectionIds")} className="size-4 accent-ink" />
                  {c.name}
                </label>
              ))}
            </div>
          </Card>
        )}

        <div className="sticky bottom-4 space-y-2 border border-stone-200 bg-paper p-4 shadow-sm">
          <Button type="submit" className="w-full" disabled={pending || uploading > 0}>
            {pending ? "Duke ruajtur…" : isNew ? "Krijo produktin" : "Ruaj ndryshimet"}
          </Button>
          {!isNew && (
            <Link href={`/products/${initial.slug}`} target="_blank" className="block text-center text-xs underline underline-offset-4">
              Shiko në dyqan
            </Link>
          )}
          {isDirty && <p className="text-center text-[0.7rem] text-stone-500">Ka ndryshime të paruajtura.</p>}
        </div>
      </div>
    </form>
  );
}
