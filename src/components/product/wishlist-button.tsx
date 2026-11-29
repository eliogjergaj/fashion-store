"use client";

import { Heart } from "lucide-react";
import { useStore } from "@/components/providers/store-provider";

export function WishlistButton({ productId, name, className = "", withLabel = false }: { productId: string; name: string; className?: string; withLabel?: boolean }) {
  const { isWishlisted, toggleWishlist, hydrated } = useStore();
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
      aria-label={active ? `Hiq ${name} nga të preferuarat` : `Shto ${name} te të preferuarat`}
      className={className}
    >
      <Heart className={`size-[1.1rem] transition-[fill,transform] duration-300 ${active ? "scale-110 fill-ink" : ""}`} strokeWidth={1.25} />
      {withLabel && <span>{active ? "Në të preferuarat" : "Shto te të preferuarat"}</span>}
    </button>
  );
}
