"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";
import { useI18n } from "@/components/providers/i18n-provider";

/** Horizontally scrolling product row with scroll-snap (touch friendly) and arrow buttons on desktop. */
export function ProductRail({ products, label }: { products: Product[]; label: string }) {
  const { t } = useI18n();
  const ref = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <ul ref={ref} className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 md:-mx-8 md:gap-5 md:scroll-px-8 md:px-8" aria-label={label}>
        {products.map((p) => (
          <li key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[calc(25%-15px)]">
            <ProductCard product={p} sizes="(min-width:1024px) 25vw, (min-width:640px) 31vw, 46vw" />
          </li>
        ))}
      </ul>
      {products.length > 4 && (
        <div className="pointer-events-none absolute inset-x-0 top-[38%] hidden justify-between lg:flex">
          <button onClick={() => scroll(-1)} className="pointer-events-auto -ml-4 flex size-10 items-center justify-center rounded-full bg-paper shadow-sm transition-colors hover:bg-ink hover:text-paper" aria-label={t.home.scrollLeft}>
            <ChevronLeft className="size-4" strokeWidth={1.5} />
          </button>
          <button onClick={() => scroll(1)} className="pointer-events-auto -mr-4 flex size-10 items-center justify-center rounded-full bg-paper shadow-sm transition-colors hover:bg-ink hover:text-paper" aria-label={t.home.scrollRight}>
            <ChevronRight className="size-4" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}
