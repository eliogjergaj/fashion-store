import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { createContactUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";
import { NewsletterForm } from "./newsletter-form";

const columns = [
  {
    title: "Bli",
    links: [
      { label: "New In", href: "/collections/new-in" },
      { label: "Women", href: "/collections/women" },
      { label: "Men", href: "/collections/men" },
      { label: "Brands", href: "/brands" },
      { label: "Sale", href: "/collections/sale" },
    ],
  },
  {
    title: "Ndihmë",
    links: [
      { label: "Si të porosisni", href: "/info/how-to-order" },
      { label: "Transporti", href: "/info/shipping" },
      { label: "Kthimet & ndërrimet", href: "/info/returns" },
      { label: "Udhëzuesi i madhësive", href: "/info/size-guide" },
      { label: "Kontakt", href: "/info/contact" },
    ],
  },
  {
    title: "Informacion",
    links: [
      { label: "Rreth nesh", href: "/info/about" },
      { label: "Politika e privatësisë", href: "/info/privacy" },
      { label: "Kushtet e përdorimit", href: "/info/terms" },
      { label: "Të preferuarat", href: "/wishlist" },
      { label: "Shporta", href: "/cart" },
    ],
  },
];

export function Footer() {
  const whatsapp = createContactUrl(siteConfig.whatsappNumber, `Përshëndetje ${siteConfig.name}! Kam një pyetje.`);
  const socials = [
    { label: "Instagram", href: siteConfig.instagram },
    { label: "TikTok", href: siteConfig.tiktok },
    { label: "Facebook", href: siteConfig.facebook },
  ].filter((s) => s.href);

  return (
    <footer className="mt-24 bg-ink text-paper md:mt-32">
      <div className="mx-auto max-w-[1600px] px-5 pt-16 pb-10 md:px-8 md:pt-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
          <div className="max-w-md">
            <p className="display text-3xl tracking-[0.3em]">{siteConfig.name}</p>
            <p className="mt-4 text-sm leading-relaxed text-paper/70">
              Veshje, këpucë dhe aksesorë të përzgjedhur me kujdes. Zgjidhni produktet, dërgoni porosinë në WhatsApp dhe ne ju konfirmojmë
              gjithçka personalisht.
            </p>
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="label mt-6 inline-flex items-center gap-2 text-paper/90 transition-opacity hover:opacity-70">
                <WhatsAppIcon className="size-4" /> Na shkruani në WhatsApp
              </a>
            )}
            <div className="mt-10">
              <p className="label mb-3">Newsletter</p>
              <p className="mb-4 text-sm text-paper/70">Merrni të parët risitë, koleksionet dhe ofertat ekskluzive.</p>
              <NewsletterForm tone="dark" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <p className="label mb-5">{col.title}</p>
                <ul className="space-y-3">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-underline text-sm text-paper/70 hover:text-paper">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-16 flex flex-col gap-4 border-t border-paper/15 pt-8 text-xs text-paper/50 md:flex-row md:items-center md:justify-between">
          <p>
            © {siteConfig.name}. Të gjitha të drejtat e rezervuara.
          </p>
          <p>Porositë pranohen dhe konfirmohen përmes WhatsApp. Nuk kryhen pagesa online në këtë faqe.</p>
          {socials.length > 0 && (
            <ul className="flex gap-6">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-underline hover:text-paper">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
