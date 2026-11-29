"use client";

import { usePathname } from "next/navigation";
import { siteConfig } from "@/lib/config";
import { createContactUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";

/** Floating contact button. Hidden on product & cart pages, which have their own order buttons. */
export function WhatsAppFloat() {
  const pathname = usePathname();
  const url = createContactUrl(siteConfig.whatsappNumber, `Përshëndetje ${siteConfig.name}! Kam një pyetje.`);
  if (!url || pathname.startsWith("/products/") || pathname === "/cart") return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Na shkruani në WhatsApp"
      className="fixed right-4 bottom-4 z-30 flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition-transform duration-300 hover:scale-105 md:right-6 md:bottom-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
