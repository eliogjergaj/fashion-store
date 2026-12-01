import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogHeader } from "@/components/catalog/catalog-view";
import { alternatesFor } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { getInfoPage, INFO_SLUGS } from "@/lib/info-pages";

export function generateStaticParams() {
  return INFO_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/info/[slug]">): Promise<Metadata> {
  const [{ slug }, { lang, t }] = await Promise.all([params, getI18n()]);
  const page = getInfoPage(lang, slug);
  if (!page) return { title: t.meta.notFound };
  return { title: page.title, description: page.description, alternates: alternatesFor(lang, `/info/${slug}`) };
}

export default function InfoPage(props: PageProps<"/[lang]/info/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <InfoContent {...props} />
    </Suspense>
  );
}

async function InfoContent({ params }: PageProps<"/[lang]/info/[slug]">) {
  const { lang, t, href } = await getI18n();
  const { slug } = await params;
  const page = getInfoPage(lang, slug);
  if (!page) notFound();
  return (
    <>
      <CatalogHeader title={page.title} description={page.description} crumbs={[{ label: t.common.home, href: href("/") }, { label: page.title }]} />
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
