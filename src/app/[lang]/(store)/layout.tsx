import { Suspense } from "react";
import { StoreProvider } from "@/components/providers/store-provider";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { FloatingContact } from "@/components/layout/floating-contact";
import { getBannersFor, usingDemoData } from "@/lib/data/catalog";
import { getNavigation } from "@/lib/navigation";
import { siteConfig } from "@/lib/config";
import { fmt } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

export default async function StoreLayout({ children }: LayoutProps<"/[lang]">) {
  const { lang, t } = await getI18n();
  const [nav, announcements] = await Promise.all([getNavigation(lang), getBannersFor(lang, "announcement")]);
  const items =
    announcements.length > 0
      ? announcements.map((a) => ({ id: a.id, text: a.title, href: a.ctaHref, cta: a.ctaLabel }))
      : t.announcements.map((text, i) => ({
          id: `default-${i}`,
          text: fmt(text, { threshold: siteConfig.shipping.freeThreshold, days: siteConfig.shipping.returnDays }),
          href: null,
          cta: null,
        }));

  return (
    <StoreProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-paper focus:px-4 focus:py-2">
        {t.common.skipToContent}
      </a>
      {usingDemoData && (
        <div className="bg-sand px-4 py-1.5 text-center text-[0.65rem] tracking-wide text-ink-soft">{t.common.demoMode}</div>
      )}
      <AnnouncementBar items={items} />
      <Header nav={nav} />
      <main id="main">{children}</main>
      <Footer />
      <CartDrawer />
      <Suspense fallback={null}>
        <FloatingContact />
      </Suspense>
    </StoreProvider>
  );
}
