import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <p className="label text-stone-500">404</p>
      <h1 className="mt-4 text-3xl font-medium">Faqja nuk u gjet</h1>
      <Link href="/admin" className="label link-underline mt-8">
        Kthehu te paneli
      </Link>
    </div>
  );
}
