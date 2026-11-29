import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "outline" | "ghost" | "whatsapp" | "light";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-medium uppercase tracking-[0.14em] transition-[background-color,color,border-color,opacity] duration-300 ease-[var(--ease-soft)] disabled:opacity-40 select-none whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-paper border border-ink hover:bg-ink-soft",
  outline: "border border-ink text-ink bg-transparent hover:bg-ink hover:text-paper",
  ghost: "text-ink hover:bg-stone-100",
  whatsapp: "bg-whatsapp text-white border border-whatsapp hover:bg-whatsapp-dark hover:border-whatsapp-dark",
  light: "bg-paper text-ink border border-paper hover:bg-transparent hover:text-paper",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[0.65rem]",
  md: "h-12 px-6 text-[0.7rem]",
  lg: "h-14 px-8 text-xs",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`;
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function Button({ variant, size, className, ...props }: CommonProps & ComponentProps<"button">) {
  return <button type="button" className={buttonClasses(variant, size, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: CommonProps & ComponentProps<typeof Link>) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
