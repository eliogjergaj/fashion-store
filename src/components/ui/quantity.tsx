"use client";

import { Minus, Plus } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  size = "md",
  label,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  label?: string;
}) {
  const { t } = useI18n();
  const h = size === "sm" ? "h-8" : "h-12";
  const w = size === "sm" ? "w-8" : "w-11";
  return (
    <div className={`inline-flex ${h} items-stretch border border-stone-300`} role="group" aria-label={label ?? t.product.quantity}>
      <button
        type="button"
        className={`${w} flex items-center justify-center transition-colors hover:bg-stone-100 disabled:opacity-30`}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={t.product.decrease}
      >
        <Minus className="size-3.5" strokeWidth={1.5} />
      </button>
      <output className="flex min-w-8 items-center justify-center px-1 text-sm tabular-nums" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={`${w} flex items-center justify-center transition-colors hover:bg-stone-100 disabled:opacity-30`}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={t.product.increase}
      >
        <Plus className="size-3.5" strokeWidth={1.5} />
      </button>
    </div>
  );
}
