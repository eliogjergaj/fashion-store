import { notFound } from "next/navigation";

/** Any unknown store URL renders the store's 404 page (inside the header/footer, in the right language). */
export default function UnknownStorePage(): never {
  notFound();
}
