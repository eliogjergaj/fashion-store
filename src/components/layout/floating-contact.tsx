"use client";

import { usePathname } from "next/navigation";
import { useI18n } from "@/components/providers/i18n-provider";
import { siteConfig } from "@/lib/config";
import { fmt, stripLocale } from "@/lib/i18n/config";
import { socialUrl } from "@/lib/social";
import { createContactUrl } from "@/lib/whatsapp";
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/ui/icons";

// Resolved once: env values are inlined at build time.
const INSTAGRAM = socialUrl("instagram", siteConfig.instagram);
const TIKTOK = socialUrl("tiktok", siteConfig.tiktok);

/**
 * Floating contact buttons (bottom-right): Instagram and TikTok above WhatsApp.
 * Each appears only when its link is configured and valid. Hidden on product
 * and cart pages, which have their own sticky order bar.
 */
export function FloatingContact() {
  const { t } = useI18n();
  const { path } = stripLocale(usePathname() ?? "/");
  const whatsapp = createContactUrl(siteConfig.whatsappNumber, fmt(t.common.contactMessage, { store: siteConfig.name }));
  if (path.startsWith("/products/") || path === "/cart") return null;
  if (!whatsapp && !INSTAGRAM && !TIKTOK) return null;

  const small = "flex size-11 items-center justify-center rounded-full shadow-[0_6px_18px_rgba(0,0,0,0.16)] transition-transform duration-300 hover:scale-105";
  return (
    <div className="fixed right-4 bottom-4 z-30 flex flex-col items-center gap-3 md:right-6 md:bottom-6">
      {INSTAGRAM && (
        <a
          href={INSTAGRAM}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.common.followInstagram}
          title={t.common.followInstagram}
          className={`${small} bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285aeb_90%)] text-white`}
        >
          <InstagramIcon className="size-[1.35rem]" />
        </a>
      )}
      {TIKTOK && (
        <a href={TIKTOK} target="_blank" rel="noopener noreferrer" aria-label={t.common.followTiktok} title={t.common.followTiktok} className={`${small} bg-ink text-white`}>
          <TikTokIcon className="size-[1.2rem]" />
        </a>
      )}
      {whatsapp && (
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.common.whatsappContact}
          title={t.common.whatsappContact}
          className="flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition-transform duration-300 hover:scale-105"
        >
          <WhatsAppIcon className="size-7" />
        </a>
      )}
    </div>
  );
}
