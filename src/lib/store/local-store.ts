"use client";

/**
 * Minimal localStorage-backed external store for useSyncExternalStore.
 * - SSR snapshot is always the empty initial value (hydration-safe).
 * - Syncs across tabs through the `storage` event.
 * - Validates whatever it reads, so tampered/old data can't crash the UI.
 */
export interface LocalStore<T> {
  get: () => T;
  getServer: () => T;
  set: (updater: T | ((prev: T) => T)) => void;
  subscribe: (cb: () => void) => () => void;
}

export function createLocalStore<T>(key: string, initial: T, parse: (raw: unknown) => T): LocalStore<T> {
  let cache: T = initial;
  let loaded = false;
  const listeners = new Set<() => void>();

  const read = (): T => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? parse(JSON.parse(raw)) : initial;
    } catch {
      return initial;
    }
  };

  const emit = () => listeners.forEach((l) => l());

  const onStorage = (e: StorageEvent) => {
    if (e.key === key) {
      cache = read();
      emit();
    }
  };

  return {
    get() {
      if (!loaded && typeof window !== "undefined") {
        cache = read();
        loaded = true;
      }
      return cache;
    },
    getServer: () => initial,
    set(updater) {
      const prev = this.get();
      const next = typeof updater === "function" ? (updater as (p: T) => T)(prev) : updater;
      cache = next;
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage full or disabled (private mode) — keep in-memory state.
      }
      emit();
    },
    subscribe(cb) {
      listeners.add(cb);
      if (listeners.size === 1) window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(cb);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
  };
}
