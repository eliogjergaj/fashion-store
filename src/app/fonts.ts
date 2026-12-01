import { Cormorant_Garamond, Jost } from "next/font/google";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
});

/** Font CSS variables for the <html> element of each root layout (store, admin). */
export const fontClasses = `${jost.variable} ${cormorant.variable} antialiased`;
