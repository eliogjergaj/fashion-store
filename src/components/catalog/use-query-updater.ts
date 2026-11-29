"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";

/** Updates URL search params (the single source of truth for filters & sorting). */
export function useQueryUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const update = useCallback(
    (mutate: (p: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString());
      mutate(params);
      params.delete("page"); // any filter change resets pagination
      const qs = params.toString();
      startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [router, pathname, searchParams],
  );

  const toggle = useCallback(
    (key: string, value: string) =>
      update((p) => {
        const current = (p.get(key) ?? "").split(",").filter(Boolean);
        const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
        if (next.length) p.set(key, next.join(","));
        else p.delete(key);
      }),
    [update],
  );

  const set = useCallback(
    (key: string, value: string | null) =>
      update((p) => {
        if (value) p.set(key, value);
        else p.delete(key);
      }),
    [update],
  );

  return { update, toggle, set, pending, searchParams };
}
