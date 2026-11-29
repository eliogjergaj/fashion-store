import Image from "next/image";
import Link from "next/link";

/** Image tile with text overlay — used for collections, categories, campaigns. */
export function EditorialTile({
  href,
  image,
  title,
  eyebrow,
  cta,
  aspect = "aspect-[3/4]",
  sizes = "(min-width:1024px) 33vw, 100vw",
  size = "md",
}: {
  href: string;
  image: string | null;
  title: string;
  eyebrow?: string | null;
  cta?: string | null;
  aspect?: string;
  sizes?: string;
  size?: "sm" | "md" | "lg";
}) {
  const titleSize = size === "lg" ? "text-4xl md:text-6xl" : size === "sm" ? "text-xl md:text-2xl" : "text-3xl md:text-4xl";
  return (
    <Link href={href} className={`group relative block overflow-hidden bg-sand ${aspect}`}>
      {image && (
        <Image src={image} alt="" fill sizes={sizes} className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-soft)] group-hover:scale-[1.04]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent transition-opacity duration-500 group-hover:opacity-90" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-paper md:p-8">
        {eyebrow && <p className="label mb-2 text-[0.62rem] opacity-90">{eyebrow}</p>}
        <h3 className={`display ${titleSize}`}>{title}</h3>
        {cta && (
          <span className="label mt-4 inline-block border-b border-paper/70 pb-1 text-[0.62rem] transition-colors group-hover:border-paper">{cta}</span>
        )}
      </div>
    </Link>
  );
}
