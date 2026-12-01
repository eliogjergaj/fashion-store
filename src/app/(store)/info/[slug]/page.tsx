import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogHeader } from "@/components/catalog/catalog-view";
import { infoPages } from "@/lib/info-pages";

export function generateStaticParams() {
  return Object.keys(infoPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/info/[slug]">): Promise<Metadata> {
  const page = infoPages[(await params).slug];
  if (!page) return { title: "Nuk u gjet" };
  return { title: page.title, description: page.description, alternates: { canonical: `/info/${(await params).slug}` } };
}

export default function InfoPage(props: PageProps<"/info/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <InfoContent {...props} />
    </Suspense>
  );
}

async function InfoContent({ params }: PageProps<"/info/[slug]">) {
  const { slug } = await params;
  const page = infoPages[slug];
  if (!page) notFound();
  return (
    <>
      <CatalogHeader title={page.title} description={page.description} crumbs={[{ label: "Faqja Kryesore", href: "/" }, { label: page.title }]} />
      <article className="mx-auto max-w-[1600px] px-5 md:px-8">
        <div className="max-w-2xl space-y-10">
          {page.sections.map((sec, i) => (
            <section key={i}>
              {sec.heading && <h2 className="label mb-4">{sec.heading}</h2>}
              <div className="space-y-3 text-[0.95rem] leading-relaxed text-ink-soft">
                {sec.body.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
