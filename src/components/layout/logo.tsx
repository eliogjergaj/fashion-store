"use client";

import Link from "next/link";
import { useI18n } from "@/components/providers/i18n-provider";
import { siteConfig } from "@/lib/config";
import { fmt } from "@/lib/i18n/config";

export function Logo({ className = "", inverted = false }: { className?: string; inverted?: boolean }) {
  const { t, href } = useI18n();
  return (
    <Link
      href={href("/")}
      className={`display inline-block text-[1.65rem] leading-none tracking-[0.32em] md:text-[2rem] ${inverted ? "text-paper" : "text-ink"} ${className}`}
      aria-label={fmt(t.common.homeAria, { store: siteConfig.name })}
    >
      {siteConfig.name}
    </Link>
  );
}
