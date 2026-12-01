import Link from "next/link";

export default function RootNotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <p className="label text-stone-500">404</p>
      <h1 className="display mt-4 text-5xl">Faqja nuk u gjet</h1>
      <Link href="/" className="label link-underline mt-8">
        Kthehu në Faqen Kryesore
      </Link>
    </div>
  );
}
