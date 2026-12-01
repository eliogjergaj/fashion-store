import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { WishlistClient } from "./wishlist-client";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.wishlist.title, robots: { index: false, follow: false } };
}

export default function WishlistPage() {
  return <WishlistClient />;
}
