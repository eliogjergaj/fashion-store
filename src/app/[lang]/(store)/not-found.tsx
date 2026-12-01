import { ButtonLink } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t, href } = await getI18n();
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center md:py-40">
      <p className="label text-stone-500">404</p>
      <h1 className="display mt-4 text-4xl md:text-6xl">{t.notFound.title}</h1>
      <p className="mt-4 text-sm text-stone-500">{t.notFound.text}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink href={href("/")}>{t.common.home}</ButtonLink>
        <ButtonLink href={href("/collections/new-in")} variant="outline">
          {t.notFound.newIn}
        </ButtonLink>
      </div>
    </div>
  );
}
