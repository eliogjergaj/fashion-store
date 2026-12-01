"use client";

import { Heart } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";
import { useI18n } from "@/components/providers/i18n-provider";
import { fmt } from "@/lib/i18n/config";

export function WishlistButton({ productId, name, className = "", withLabel = false }: { productId: string; name: string; className?: string; withLabel?: boolean }) {
  const { isWishlisted, toggleWishlist, hydrated } = useStore();
  const { t } = useI18n();
  const active = hydrated && isWishlisted(productId);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      aria-pressed={active}
      aria-label={fmt(active ? t.product.removeWish : t.product.addWish, { name })}
      className={className}
    >
      <Heart className={`size-[1.1rem] transition-[fill,transform] duration-300 ${active ? "scale-110 fill-ink" : ""}`} strokeWidth={1.25} />
      {withLabel && <span>{active ? t.product.inWishlist : t.product.addToWishlist}</span>}
    </button>
  );
}
