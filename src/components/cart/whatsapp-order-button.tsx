"use client";

import { Info } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/lib/config";
import { createWhatsAppOrder, type WhatsAppOrderItem } from "@/lib/whatsapp";
import { buttonClasses } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { useI18n } from "@/components/providers/i18n-provider";
import { localePath, type Locale } from "@/lib/i18n/config";

function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return siteConfig.url;
  return typeof window !== "undefined" ? window.location.origin : siteConfig.url;
}

/** Absolute product link for the WhatsApp message, in the customer's language. */
export function productUrl(slug: string, lang: Locale) {
  return `${siteOrigin()}${localePath(lang, `/products/${slug}`)}`;
}

/**
 * Opens WhatsApp with a pre-filled order. Rendered as a real <a target="_blank">
 * (most reliable across mobile browsers and in-app webviews).
 * Clicking does NOT mean the order was sent — the customer still has to press
 * send in WhatsApp, and the business confirms manually.
 */
export function WhatsAppOrderButton({
  items,
  disabled,
  disabledReason,
  label,
  size = "lg",
  className = "w-full",
  onOpened,
  showNotice = true,
}: {
  items: WhatsAppOrderItem[];
  disabled?: boolean;
  disabledReason?: string;
  label?: string;
  size?: "md" | "lg";
  className?: string;
  onOpened?: () => void;
  showNotice?: boolean;
}) {
  const { lang, t } = useI18n();
  const text = label ?? t.whatsapp.order;
  const [opened, setOpened] = useState(false);
  const result = createWhatsAppOrder(items, siteConfig.whatsappNumber, {
    storeName: siteConfig.name,
    currency: siteConfig.currency,
    locale: lang,
    lang,
  });

  const blocked = disabled || !result.ok;
  const reason = disabled ? disabledReason : !result.ok ? result.message : null;

  return (
    <div className={className}>
      {blocked ? (
        <button type="button" disabled className={buttonClasses("whatsapp", size, "w-full")} aria-describedby="wa-reason">
          <WhatsAppIcon className="size-[1.15rem]" />
          {text}
        </button>
      ) : (
        <a
          href={result.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses("whatsapp", size, "w-full")}
          onClick={() => {
            setOpened(true);
            onOpened?.();
          }}
        >
          <WhatsAppIcon className="size-[1.15rem]" />
          {text}
        </a>
      )}
      {reason && (
        <p id="wa-reason" className={`mt-2 text-xs ${disabled ? "text-stone-500" : "text-sale"}`} role="status">
          {reason}
        </p>
      )}
      {showNotice && opened && !blocked && (
        <div className="mt-3 flex gap-2 bg-sand-light p-3 text-xs leading-relaxed text-ink-soft" role="status">
          <Info className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
          <p>
            {t.whatsapp.openedNotice} <strong className="font-medium">{t.whatsapp.notSentYet}</strong> {t.whatsapp.pressSend}
          </p>
        </div>
      )}
    </div>
  );
}
