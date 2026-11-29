"use client";

import Image from "next/image";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { STORAGE_BUCKET } from "@/lib/supabase/env";

const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export interface UploadedImage {
  url: string;
  storagePath: string;
}

/** Uploads straight from the browser to Supabase Storage. RLS allows writes only for admins. */
export async function uploadImage(file: File, folder: string): Promise<UploadedImage> {
  if (!TYPES.includes(file.type)) throw new Error("Lejohen vetëm JPG, PNG, WEBP ose AVIF.");
  if (file.size > MAX_BYTES) throw new Error("Fotoja duhet të jetë më e vogël se 8MB.");
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const supabase = getBrowserSupabase();
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
  if (error) throw new Error(`Ngarkimi dështoi: ${error.message}`);
  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, storagePath: path };
}

/** Single image field (banners, categories, brand logos, collections). */
export function SingleImageField({ value, onChange, folder, aspect = "aspect-video" }: { value: string; onChange: (url: string) => void; folder: string; aspect?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const { url } = await uploadImage(file, folder);
      onChange(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ngarkimi dështoi.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div>
      <div className={`relative ${aspect} w-full overflow-hidden border border-dashed border-stone-300 bg-stone-100`}>
        {value ? (
          <>
            <Image src={value} alt="" fill sizes="400px" className="object-cover" />
            <button type="button" onClick={() => onChange("")} className="absolute top-2 right-2 rounded-full bg-paper p-1.5 shadow" aria-label="Hiq foton">
              <X className="size-3.5" />
            </button>
          </>
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="flex size-full flex-col items-center justify-center gap-2 text-xs text-stone-500 hover:text-ink">
            {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" strokeWidth={1.25} />}
            {busy ? "Duke ngarkuar…" : "Ngarko foto"}
          </button>
        )}
      </div>
      <input ref={input} type="file" accept={TYPES.join(",")} className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      {value && (
        <button type="button" onClick={() => input.current?.click()} className="mt-2 text-xs underline underline-offset-4" disabled={busy}>
          {busy ? "Duke ngarkuar…" : "Zëvendëso foton"}
        </button>
      )}
      {error && <p className="mt-1 text-xs text-sale">{error}</p>}
    </div>
  );
}
