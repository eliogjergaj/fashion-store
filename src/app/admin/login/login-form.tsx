"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { signIn } from "../actions";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState(signIn, {
    error: params.get("error") === "unauthorized" ? "Sesioni ka skaduar ose llogaria nuk ka të drejta administratori." : null,
  });

  return (
    <form action={action} className="mt-8 space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium">Email</span>
        <input name="email" type="email" required autoComplete="username" className="input" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium">Fjalëkalimi</span>
        <input name="password" type="password" required autoComplete="current-password" minLength={6} className="input" />
      </label>
      {state.error && (
        <p className="text-sm text-sale" role="alert">
          {state.error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Duke hyrë…" : "Hyr"}
      </Button>
    </form>
  );
}
