import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";

export async function Pagination({ page, totalPages, basePath, params }: { page: number; totalPages: number; basePath: string; params: URLSearchParams }) {
  if (totalPages <= 1) return null;
  const { t } = await getI18n();
  const href = (p: number) => {
    const next = new URLSearchParams(params);
    if (p <= 1) next.delete("page");
    else next.set("page", String(p));
    const qs = next.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);

  return (
    <nav aria-label={t.catalog.pages} className="mt-16 flex items-center justify-center gap-1">
      {page > 1 && (
        <Link href={href(page - 1)} className="flex size-10 items-center justify-center hover:bg-stone-100" aria-label={t.catalog.prevPage}>
          <ChevronLeft className="size-4" strokeWidth={1.25} />
        </Link>
      )}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center">
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-2 text-stone-400">…</span>}
          <Link
            href={href(p)}
            aria-current={p === page ? "page" : undefined}
            className={`flex size-10 items-center justify-center text-sm ${p === page ? "border-b border-ink" : "text-stone-500 hover:text-ink"}`}
          >
            {p}
          </Link>
        </span>
      ))}
      {page < totalPages && (
        <Link href={href(page + 1)} className="flex size-10 items-center justify-center hover:bg-stone-100" aria-label={t.catalog.nextPage}>
          <ChevronRight className="size-4" strokeWidth={1.25} />
        </Link>
      )}
    </nav>
  );
}
