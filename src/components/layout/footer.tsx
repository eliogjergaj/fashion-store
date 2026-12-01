import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { fmt } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { socialUrl } from "@/lib/social";
import { createContactUrl } from "@/lib/whatsapp";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/ui/icons";
import { NewsletterForm } from "./newsletter-form";

export async function Footer() {
  const { t, href } = await getI18n();
  const f = t.footer;
  const columns = [
    {
      title: f.shop,
      links: [
        { label: t.nav.newIn, href: "/collections/new-in" },
        { label: t.nav.women, href: "/collections/women" },
        { label: t.nav.men, href: "/collections/men" },
        { label: t.nav.brands, href: "/brands" },
        { label: t.nav.sale, href: "/collections/sale" },
      ],
    },
    {
      title: f.help,
      links: [
        { label: f.howToOrder, href: "/info/how-to-order" },
        { label: f.shipping, href: "/info/shipping" },
        { label: f.returns, href: "/info/returns" },
        { label: f.sizeGuide, href: "/info/size-guide" },
        { label: f.contact, href: "/info/contact" },
      ],
    },
    {
      title: f.info,
      links: [
        { label: f.about, href: "/info/about" },
        { label: f.privacy, href: "/info/privacy" },
        { label: f.terms, href: "/info/terms" },
        { label: t.common.wishlist, href: "/wishlist" },
        { label: t.common.cart, href: "/cart" },
      ],
    },
  ];

  const whatsapp = createContactUrl(siteConfig.whatsappNumber, fmt(t.common.contactMessage, { store: siteConfig.name }));
  const socials = [
    { label: "Instagram", href: socialUrl("instagram", siteConfig.instagram), Icon: InstagramIcon },
    { label: "TikTok", href: socialUrl("tiktok", siteConfig.tiktok), Icon: TikTokIcon },
    { label: "Facebook", href: socialUrl("facebook", siteConfig.facebook), Icon: FacebookIcon },
  ].filter((s): s is typeof s & { href: string } => Boolean(s.href));

  return (
    <footer className="mt-24 bg-ink text-paper md:mt-32">
      <div className="mx-auto max-w-[1600px] px-5 pt-16 pb-10 md:px-8 md:pt-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)]">
          <div className="max-w-md">
            <p className="display text-3xl tracking-[0.3em]">{siteConfig.name}</p>
            <p className="mt-4 text-sm leading-relaxed text-paper/70">{f.blurb}</p>
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="label mt-6 inline-flex items-center gap-2 text-paper/90 transition-opacity hover:opacity-70">
                <WhatsAppIcon className="size-4" /> {t.common.whatsappContact}
              </a>
            )}
            {socials.length > 0 && (
              <ul className="mt-5 flex gap-3">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      className="flex size-10 items-center justify-center rounded-full border border-paper/25 transition-colors hover:border-paper hover:bg-paper hover:text-ink"
                    >
                      <s.Icon className="size-[1.1rem]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-10">
              <p className="label mb-3">{f.newsletter}</p>
              <p className="mb-4 text-sm text-paper/70">{f.newsletterBlurb}</p>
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
                      <Link href={href(l.href)} className="link-underline text-sm text-paper/70 hover:text-paper">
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
          <p>{fmt(f.rights, { store: siteConfig.name })}</p>
          <p>{f.ordersNote}</p>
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
