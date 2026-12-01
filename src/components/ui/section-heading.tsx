import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";

export async function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel,
  align = "between",
  id,
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkLabel?: string;
  align?: "between" | "center";
  id?: string;
}) {
  const label = linkLabel ?? (await getI18n()).t.common.viewAll;
  if (align === "center") {
    return (
      <div className="mb-8 text-center md:mb-12">
        {eyebrow && <p className="label mb-3 text-stone-500">{eyebrow}</p>}
        <h2 id={id} className="display text-3xl md:text-5xl">
          {title}
        </h2>
        {href && (
          <Link href={href} className="label link-underline mt-5 inline-block pb-1">
            {label}
          </Link>
        )}
      </div>
    );
  }
  return (
    <div className="mb-6 flex items-end justify-between gap-6 md:mb-10">
      <div>
        {eyebrow && <p className="label mb-2 text-stone-500">{eyebrow}</p>}
        <h2 id={id} className="display text-3xl md:text-[2.75rem]">
          {title}
        </h2>
      </div>
      {href && (
        <Link href={href} className="label group flex shrink-0 items-center gap-2 pb-1">
          <span className="link-underline">{label}</span>
          <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.5} />
        </Link>
      )}
    </div>
  );
}
