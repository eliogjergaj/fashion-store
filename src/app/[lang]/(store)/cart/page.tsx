import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { CartPageClient } from "./cart-client";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.cart.title, robots: { index: false, follow: false } };
}

export default function CartPage() {
  return <CartPageClient />;
}
