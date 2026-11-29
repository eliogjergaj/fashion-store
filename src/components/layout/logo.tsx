import Link from "next/link";
import { siteConfig } from "@/lib/config";

export function Logo({ className = "", inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link
      href="/"
      className={`display inline-block text-[1.65rem] leading-none tracking-[0.32em] md:text-[2rem] ${inverted ? "text-paper" : "text-ink"} ${className}`}
      aria-label={`${siteConfig.name} — faqja kryesore`}
    >
      {siteConfig.name}
    </Link>
  );
}
