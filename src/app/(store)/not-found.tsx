import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center md:py-40">
      <p className="label text-stone-500">404</p>
      <h1 className="display mt-4 text-4xl md:text-6xl">Faqja nuk u gjet</h1>
      <p className="mt-4 text-sm text-stone-500">Produkti ose faqja që kërkoni mund të jetë hequr ose nuk ekziston më.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Faqja Kryesore</ButtonLink>
        <ButtonLink href="/collections/new-in" variant="outline">
          New In
        </ButtonLink>
      </div>
    </div>
  );
}
