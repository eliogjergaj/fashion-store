import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/lib/config";
import { fontClasses } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `Admin — ${siteConfig.name}`, template: `%s · Admin ${siteConfig.name}` },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

/** Root layout of the admin panel (Albanian only), separate from the store's [lang] root. */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="sq" className={fontClasses}>
      <body className="min-h-dvh">
        <div className="min-h-dvh bg-stone-100 text-ink">{children}</div>
      </body>
    </html>
  );
}
