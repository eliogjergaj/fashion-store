import { Download } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminSubscribers } from "@/lib/data/admin";
import { PageHeader } from "@/components/admin/shell";
import { SubscriberList } from "./subscriber-list";

// Per-request admin page (auth): navigations are allowed to block.
export const instant = false;

export default async function NewsletterPage() {
  const { supabase } = await requireAdmin();
  const subscribers = await adminSubscribers(supabase);
  return (
    <>
      <PageHeader
        title="Newsletter"
        description={`${subscribers.length} abonentë. Abonimi është opsional dhe i ndarë plotësisht nga porositë.`}
        actions={
          <a href="/admin/newsletter/export" download className="flex items-center gap-2 border border-ink px-4 py-2 text-xs tracking-wide uppercase hover:bg-ink hover:text-paper">
            <Download className="size-3.5" /> Eksporto CSV
          </a>
        }
      />
      <SubscriberList subscribers={subscribers} />
    </>
  );
}
