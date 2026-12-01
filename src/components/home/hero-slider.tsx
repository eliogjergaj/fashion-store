"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Banner } from "@/lib/types";
import { buttonClasses } from "@/components/ui/button";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";

export function HeroSlider({ banners }: { banners: Banner[] }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 7000);
    return () => clearInterval(t);
  }, [count, paused]);

  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t.home.heroLabel}
      className="relative h-[78svh] min-h-[520px] w-full overflow-hidden bg-ink md:h-[86vh] md:max-h-[920px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {banners.map((b, i) => {
        const active = i === index;
        const dark = b.theme !== "light";
        return (
          <div
            key={b.id}
            role="group"
            aria-roledescription="slide"
            aria-label={fmt(t.home.slideOf, { n: i + 1, total: count })}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-[1.2s] ease-[var(--ease-soft)] ${active ? "z-10 opacity-100" : "z-0 opacity-0"}`}
          >
            {b.imageUrl && (
              <Image
                src={b.imageUrl}
                alt={b.title}
                fill
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                sizes="100vw"
                className={`object-cover transition-transform duration-[8s] ease-out ${b.mobileImageUrl ? "hidden md:block" : ""} ${active ? "scale-105" : "scale-100"}`}
              />
            )}
            {b.mobileImageUrl && (
              <Image
                src={b.mobileImageUrl}
                alt={b.title}
                fill
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                sizes="100vw"
                className={`object-cover transition-transform duration-[8s] ease-out md:hidden ${active ? "scale-105" : "scale-100"}`}
              />
            )}
            <div className={`absolute inset-0 ${dark ? "bg-gradient-to-t from-black/60 via-black/15 to-black/5" : "bg-gradient-to-t from-white/50 to-transparent"}`} />
            <div className={`relative mx-auto flex h-full max-w-[1600px] items-end px-5 pb-16 md:px-12 md:pb-24 ${dark ? "text-paper" : "text-ink"}`}>
              <div className={`max-w-2xl ${active ? "animate-rise" : ""}`}>
                {b.eyebrow && <p className="label mb-4 text-[0.68rem]">{b.eyebrow}</p>}
                <h2 className="display text-[2.6rem] md:text-7xl">{b.title}</h2>
                {b.subtitle && <p className="mt-4 max-w-lg text-sm leading-relaxed opacity-90 md:text-base">{b.subtitle}</p>}
                {b.ctaHref && b.ctaLabel && (
                  <Link href={b.ctaHref} tabIndex={active ? 0 : -1} className={buttonClasses(dark ? "light" : "primary", "lg", "mt-8")}>
                    {b.ctaLabel}
                  </Link>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {count > 1 && (
        <div className="absolute bottom-6 left-5 z-20 flex items-center gap-3 md:right-12 md:bottom-10 md:left-auto">
          {banners.map((b, i) => (
            <button
              key={b.id}
              onClick={() => setIndex(i)}
              aria-label={fmt(t.home.goToSlide, { n: i + 1 })}
              aria-current={i === index}
              className="group py-2"
            >
              <span className={`block h-px transition-all duration-500 ${i === index ? "w-10 bg-paper" : "w-5 bg-paper/50 group-hover:bg-paper/80"}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
