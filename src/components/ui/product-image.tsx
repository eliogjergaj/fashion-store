"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/** next/image with an elegant neutral fallback when a photo is missing or fails. */
export function ProductImage({ src, alt, className = "", ...props }: Omit<ImageProps, "src"> & { src: string | null | undefined }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-sand-light text-stone-400 ${className}`} role="img" aria-label={alt}>
        <span className="display text-2xl italic">—</span>
      </div>
    );
  }
  return <Image src={src} alt={alt} className={className} onError={() => setFailed(true)} {...props} />;
}
