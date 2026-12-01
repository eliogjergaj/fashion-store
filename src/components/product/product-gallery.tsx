"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ProductImage } from "@/lib/types";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const { t } = useI18n();
  const tp = t.product;
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const count = images.length;

  const go = (i: number) => {
    const next = (i + count) % count;
    setIndex(next);
    const track = trackRef.current;
    if (track) track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (lightbox && !d.open) d.showModal();
    if (!lightbox && d.open) d.close();
  }, [lightbox]);

  if (count === 0) {
    return <div className="aspect-[3/4] bg-sand-light" role="img" aria-label={name} />;
  }

  return (
    <div className="min-w-0 lg:flex lg:gap-4">
      {/* Thumbnails (desktop) */}
      {count > 1 && (
        <ul className="hidden w-20 shrink-0 flex-col gap-3 lg:flex" aria-label={tp.photos}>
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                onClick={() => setIndex(i)}
                onMouseEnter={() => setIndex(i)}
                aria-label={fmt(tp.viewPhoto, { n: i + 1 })}
                aria-current={i === index}
                className={`relative block aspect-[3/4] w-full overflow-hidden bg-sand-light transition-opacity ${i === index ? "opacity-100 ring-1 ring-ink" : "opacity-60 hover:opacity-100"}`}
              >
                <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Main image (desktop: hover zoom) */}
      <div className="relative hidden flex-1 lg:block">
        <button
          type="button"
          className="relative block aspect-[3/4] w-full cursor-zoom-in overflow-hidden bg-sand-light"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom(null)}
          onClick={() => setLightbox(true)}
          aria-label={tp.zoom}
        >
          <Image
            key={images[index].id}
            src={images[index].url}
            alt={images[index].alt ?? name}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width:1280px) 50vw, 60vw"
            className="animate-fade-in object-cover transition-transform duration-200 ease-out"
            style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          />
          <span className="pointer-events-none absolute right-4 bottom-4 flex size-9 items-center justify-center rounded-full bg-paper/90">
            <ZoomIn className="size-4" strokeWidth={1.25} />
          </span>
        </button>
      </div>

      {/* Mobile: swipeable track */}
      <div className="relative lg:hidden">
        <div
          ref={trackRef}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== index) setIndex(i);
          }}
          aria-label={tp.photosSwipe}
        >
          {images.map((img, i) => (
            <button key={img.id} type="button" onClick={() => setLightbox(true)} className="relative aspect-[3/4] w-full shrink-0 snap-center bg-sand-light" aria-label={fmt(tp.zoomN, { n: i + 1 })}>
              <Image src={img.url} alt={img.alt ?? name} fill loading={i === 0 ? "eager" : "lazy"} sizes="100vw" className="object-cover" />
            </button>
          ))}
        </div>
        {count > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
            {images.map((img, i) => (
              <span key={img.id} className={`h-0.5 transition-all duration-300 ${i === index ? "w-6 bg-ink" : "w-3 bg-ink/30"}`} />
            ))}
          </div>
        )}
        <span className="label absolute top-4 right-4 bg-paper/90 px-2 py-1 text-[0.6rem]">
          {index + 1} / {count}
        </span>
      </div>

      {/* Lightbox */}
      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          setLightbox(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(index + 1);
          if (e.key === "ArrowLeft") go(index - 1);
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0"
        aria-label={fmt(tp.photosOf, { name })}
      >
        {lightbox && (
          <div className="relative flex h-full items-center justify-center">
            <div className="relative h-full w-full max-w-5xl">
              <Image src={images[index].url} alt={images[index].alt ?? name} fill sizes="100vw" className="object-contain" />
            </div>
            <button onClick={() => setLightbox(false)} className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-paper" aria-label={t.common.close}>
              <X className="size-5" strokeWidth={1.25} />
            </button>
            {count > 1 && (
              <>
                <button onClick={() => go(index - 1)} className="absolute left-3 flex size-11 items-center justify-center rounded-full bg-paper/90 md:left-8" aria-label={tp.prevPhoto}>
                  <ChevronLeft className="size-5" strokeWidth={1.25} />
                </button>
                <button onClick={() => go(index + 1)} className="absolute right-3 flex size-11 items-center justify-center rounded-full bg-paper/90 md:right-8" aria-label={tp.nextPhoto}>
                  <ChevronRight className="size-5" strokeWidth={1.25} />
                </button>
                <p className="label absolute bottom-6 text-xs">
                  {index + 1} / {count}
                </p>
              </>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
