import { notFound } from "next/navigation";

/** Unknown admin URLs render the admin 404 page. */
export default function UnknownAdminPage(): never {
  notFound();
}
