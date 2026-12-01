"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "@/components/providers/i18n-provider";

export interface Announcement {
  id: string;
  text: string;
  href: string | null;
  cta: string | null;
}

export function AnnouncementBar({ items }: { items: Announcement[] }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = items.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(t);
  }, [count, paused]);

  if (count === 0) return null;
  const item = items[index % count];

  return (
    <div
      className="bg-ink text-paper"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto flex h-9 max-w-[1600px] items-center justify-between px-2 md:px-8">
        {count > 1 ? (
          <button className="p-2 opacity-70 transition-opacity hover:opacity-100" onClick={() => setIndex((i) => (i - 1 + count) % count)} aria-label={t.announcementPrev}>
            <ChevronLeft className="size-3.5" strokeWidth={1.5} />
          </button>
        ) : (
          <span />
        )}
        <p key={item.id} className="min-w-0 flex-1 animate-fade-in truncate px-2 text-center text-[0.68rem] tracking-[0.12em] uppercase" aria-live="polite">
          {item.href ? (
            <Link href={item.href} className="link-underline">
              {item.text}
              {item.cta && <span className="ml-2 underline underline-offset-4">{item.cta}</span>}
            </Link>
          ) : (
            item.text
          )}
        </p>
        {count > 1 ? (
          <button className="p-2 opacity-70 transition-opacity hover:opacity-100" onClick={() => setIndex((i) => (i + 1) % count)} aria-label={t.announcementNext}>
            <ChevronRight className="size-3.5" strokeWidth={1.5} />
          </button>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
