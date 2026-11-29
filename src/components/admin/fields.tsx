"use client";

import type { ComponentProps, ReactNode } from "react";

export function Field({ label, error, hint, children, className = "" }: { label: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-ink-soft">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-[0.7rem] text-stone-500">{hint}</span>}
      {error && (
        <span className="mt-1 block text-xs text-sale" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

export function TextInput({ invalid, className = "", ...props }: ComponentProps<"input"> & { invalid?: boolean }) {
  return <input className={`input ${className}`} aria-invalid={invalid ? "true" : "false"} {...props} />;
}

export function TextArea({ invalid, className = "", ...props }: ComponentProps<"textarea"> & { invalid?: boolean }) {
  return <textarea className={`input min-h-28 resize-y ${className}`} aria-invalid={invalid ? "true" : "false"} {...props} />;
}

export function SelectInput({ invalid, className = "", children, ...props }: ComponentProps<"select"> & { invalid?: boolean }) {
  return (
    <select className={`input ${className}`} aria-invalid={invalid ? "true" : "false"} {...props}>
      {children}
    </select>
  );
}

export function Checkbox({ label, className = "", ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className={`flex cursor-pointer items-center gap-2 text-sm ${className}`}>
      <input type="checkbox" className="size-4 accent-ink" {...props} />
      {label}
    </label>
  );
}

export function Card({ title, children, actions, className = "" }: { title?: string; children: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <section className={`border border-stone-200 bg-paper ${className}`}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-4 border-b border-stone-200 px-5 py-3.5">
          {title && <h2 className="text-sm font-medium">{title}</h2>}
          {actions}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}
