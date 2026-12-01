"use client";

import { Trash2 } from "lucide-react";
import { deleteSubscriber } from "../../actions";
import { useAction } from "@/components/admin/toast";
import { formatStoreDateTime } from "@/lib/stock-movements";

export function SubscriberList({ subscribers }: { subscribers: { id: string; email: string; created_at: string }[] }) {
  const { run, pending } = useAction();
  return (
    <div className="border border-stone-200 bg-paper">
      <div className="overflow-x-auto">
        <table className={`table-stack w-full text-sm ${pending ? "opacity-70" : ""}`}>
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs text-stone-500">
              <th className="px-4 py-3 font-normal">Email</th>
              <th className="px-4 py-3 font-normal">Data</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {subscribers.map((s) => (
              <tr key={s.id} className="border-b border-stone-100">
                <td className="stack-main px-4 py-2.5 break-all">{s.email}</td>
                <td data-label="Data" className="px-4 py-2.5 whitespace-nowrap text-stone-500">{formatStoreDateTime(s.created_at).slice(0, 10)}</td>
                <td className="stack-actions px-4 py-2.5 text-right">
                  <button
                    className="p-2 text-stone-500 hover:text-sale"
                    aria-label={`Fshi ${s.email}`}
                    onClick={() => window.confirm(`Ta fshij ${s.email}? (p.sh. me kërkesë të përdoruesit)`) && run(() => deleteSubscriber(s.id))}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
            {subscribers.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-12 text-center text-stone-500">
                  Asnjë abonent ende.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
