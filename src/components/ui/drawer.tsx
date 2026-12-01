"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { useI18n } from "@/components/providers/i18n-provider";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  side?: "left" | "right";
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  widthClass?: string;
  labelledById?: string;
}

/**
 * Accessible slide-over built on the native <dialog> element:
 * focus trapping, Esc to close and inert background come for free.
 */
export function Drawer({ open, onClose, side = "right", title, children, footer, widthClass = "max-w-md", labelledById }: DrawerProps) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = labelledById ?? `drawer-${side}-title`;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
    if (!open) document.documentElement.style.overflow = "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-ink/40 backdrop:backdrop-blur-[2px] open:animate-fade-in`}
    >
      <div
        className={`absolute top-0 ${side === "right" ? "right-0 animate-slide-in-right" : "left-0 animate-slide-in-left"} flex h-full w-full ${widthClass} flex-col bg-paper shadow-[0_0_40px_rgba(0,0,0,0.08)]`}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 md:px-6">
          <h2 id={titleId} className="label text-xs">
            {title}
          </h2>
          <button onClick={onClose} className="-mr-2 p-2 text-ink transition-opacity hover:opacity-60" aria-label={t.common.close}>
            <X className="size-5" strokeWidth={1.25} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="border-t border-stone-200 px-5 py-5 md:px-6">{footer}</div>}
      </div>
    </dialog>
  );
}
