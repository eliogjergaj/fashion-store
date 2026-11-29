"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { createLocalStore } from "@/lib/store/local-store";
import { cartSchema, MAX_LINE_QTY, wishlistSchema } from "@/lib/store/schemas";
import type { CartLine } from "@/lib/types";

// Only product references + a display snapshot are stored. Never personal data.
const cartStore = createLocalStore<CartLine[]>("store.cart.v1", [], (raw) => {
  const parsed = cartSchema.safeParse(raw);
  return parsed.success ? parsed.data : [];
});

type WishItem = { productId: string; addedAt: number };
const wishlistStore = createLocalStore<WishItem[]>("store.wishlist.v1", [], (raw) => {
  const parsed = wishlistSchema.safeParse(raw);
  return parsed.success ? parsed.data : [];
});

interface StoreContextValue {
  cart: CartLine[];
  cartCount: number;
  addToCart: (line: CartLine, maxQty?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  patchSnapshots: (patches: Map<string, Partial<CartLine["snapshot"]>>) => void;

  wishlist: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => boolean;
  removeFromWishlist: (productId: string) => void;

  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  hydrated: boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const subscribeNoop = () => () => {};

export function StoreProvider({ children }: { children: ReactNode }) {
  const cart = useSyncExternalStore(cartStore.subscribe, () => cartStore.get(), cartStore.getServer);
  const wishItems = useSyncExternalStore(wishlistStore.subscribe, () => wishlistStore.get(), wishlistStore.getServer);
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const [cartOpen, setCartOpen] = useState(false);

  const addToCart = useCallback((line: CartLine, maxQty = MAX_LINE_QTY) => {
    const cap = Math.max(1, Math.min(MAX_LINE_QTY, maxQty));
    cartStore.set((prev) => {
      const existing = prev.find((l) => l.variantId === line.variantId);
      if (existing) {
        return prev.map((l) =>
          l.variantId === line.variantId
            ? { ...l, quantity: Math.min(cap, l.quantity + line.quantity), snapshot: line.snapshot }
            : l,
        );
      }
      return [...prev, { ...line, quantity: Math.min(cap, line.quantity) }];
    });
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    cartStore.set((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.variantId !== variantId)
        : prev.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(MAX_LINE_QTY, Math.floor(quantity)) } : l)),
    );
  }, []);

  const removeFromCart = useCallback((variantId: string) => {
    cartStore.set((prev) => prev.filter((l) => l.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => cartStore.set([]), []);

  const patchSnapshots = useCallback((patches: Map<string, Partial<CartLine["snapshot"]>>) => {
    cartStore.set((prev) => {
      let changed = false;
      const next = prev.map((l) => {
        const patch = patches.get(l.variantId);
        if (!patch) return l;
        const snapshot = { ...l.snapshot, ...patch };
        if (JSON.stringify(snapshot) === JSON.stringify(l.snapshot)) return l;
        changed = true;
        return { ...l, snapshot };
      });
      return changed ? next : prev;
    });
  }, []);

  const wishlist = useMemo(() => wishItems.map((w) => w.productId), [wishItems]);

  const toggleWishlist = useCallback((productId: string) => {
    let added = false;
    wishlistStore.set((prev) => {
      if (prev.some((w) => w.productId === productId)) return prev.filter((w) => w.productId !== productId);
      added = true;
      return [{ productId, addedAt: Date.now() }, ...prev];
    });
    return added;
  }, []);

  const removeFromWishlist = useCallback((productId: string) => {
    wishlistStore.set((prev) => prev.filter((w) => w.productId !== productId));
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      cartCount: cart.reduce((s, l) => s + l.quantity, 0),
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,
      patchSnapshots,
      wishlist,
      isWishlisted: (id) => wishlist.includes(id),
      toggleWishlist,
      removeFromWishlist,
      cartOpen,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      hydrated,
    }),
    [cart, addToCart, setQuantity, removeFromCart, clearCart, patchSnapshots, wishlist, toggleWishlist, removeFromWishlist, cartOpen, hydrated],
  );

  return <StoreContext value={value}>{children}</StoreContext>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
