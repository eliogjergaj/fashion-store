"use client";

import { CheckCircle2, AlertCircle } from "lucide-react";
import { createContext, useCallback, useContext, useState, useTransition, type ReactNode } from "react";
import type { ActionResult } from "@/app/admin/actions";

type Toast = { id: number; ok: boolean; message: string };
const ToastContext = createContext<(ok: boolean, message: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((ok: boolean, message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, ok, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastContext value={push}>
      {children}
      <div className="fixed right-4 bottom-4 z-[60] flex flex-col gap-2" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`flex max-w-sm animate-rise items-start gap-2 px-4 py-3 text-sm shadow-lg ${t.ok ? "bg-ink text-paper" : "bg-sale text-paper"}`}>
            {t.ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <AlertCircle className="mt-0.5 size-4 shrink-0" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

/** Runs a server action inside a transition and shows the result as a toast. */
export function useAction() {
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const run = useCallback(
    (fn: () => Promise<ActionResult>, onResult?: (r: ActionResult) => void) => {
      startTransition(async () => {
        try {
          const r = await fn();
          toast(r.ok, r.message);
          onResult?.(r);
        } catch (e) {
          const message = e instanceof Error ? e.message : "Gabim i papritur.";
          toast(false, message);
          onResult?.({ ok: false, message });
        }
      });
    },
    [toast],
  );
  return { run, pending };
}
