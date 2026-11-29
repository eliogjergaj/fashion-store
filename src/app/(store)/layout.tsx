import { Suspense } from "react";
import { StoreProvider } from "@/components/providers/store-provider";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { WhatsAppFloat } from "@/components/layout/whatsapp-float";
import { getBannersFor, usingDemoData } from "@/lib/data/catalog";
import { getNavigation } from "@/lib/navigation";
import { siteConfig } from "@/lib/config";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [nav, announcements] = await Promise.all([getNavigation(), getBannersFor("announcement")]);
  const items =
    announcements.length > 0
      ? announcements.map((a) => ({ id: a.id, text: a.title, href: a.ctaHref, cta: a.ctaLabel }))
      : siteConfig.defaultAnnouncements.map((text, i) => ({ id: `default-${i}`, text, href: null, cta: null }));

  return (
    <StoreProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-paper focus:px-4 focus:py-2">
        Kalo te përmbajtja
      </a>
      {usingDemoData && (
        <div className="bg-sand px-4 py-1.5 text-center text-[0.65rem] tracking-wide text-ink-soft">
          Modaliteti demo — produktet janë shembuj. Lidhni Supabase për katalogun real.
        </div>
      )}
      <AnnouncementBar items={items} />
      <Header nav={nav} />
      <main id="main">{children}</main>
      <Footer />
      <CartDrawer />
      <Suspense fallback={null}>
        <WhatsAppFloat />
      </Suspense>
    </StoreProvider>
  );
}
