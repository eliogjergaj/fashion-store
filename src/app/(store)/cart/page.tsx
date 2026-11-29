import type { Metadata } from "next";
import { CartPageClient } from "./cart-client";

export const metadata: Metadata = {
  title: "Shporta",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return <CartPageClient />;
}
