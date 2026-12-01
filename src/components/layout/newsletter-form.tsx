"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { subscribeNewsletter } from "@/app/actions/storefront";
import { useI18n } from "@/components/providers/i18n-provider";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const makeSchema = (t: Dictionary["newsletter"]) =>
  z.object({
    email: z.string().trim().min(1, t.emailRequired).email(t.emailInvalid),
    consent: z.boolean().refine((v) => v, t.consentRequired),
    company: z.string().optional(),
  });
type Values = z.infer<ReturnType<typeof makeSchema>>;

export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { lang, t } = useI18n();
  const n = t.newsletter;
  const [schema] = useState(() => makeSchema(n));
  const [done, setDone] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", consent: false, company: "" } });

  const dark = tone === "dark";

  const onSubmit = async (values: Values) => {
    setServerError(null);
    const res = await subscribeNewsletter({ email: values.email, consent: values.consent, company: values.company ?? "", lang });
    if (res.ok) {
      setDone(res.message);
      reset();
    } else setServerError(res.message);
  };

  if (done) {
    return (
      <p className="flex items-center gap-2 text-sm" role="status">
        <Check className="size-4" strokeWidth={1.5} /> {done}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full">
      <div className={`flex items-center border-b ${dark ? "border-paper/50 focus-within:border-paper" : "border-ink/40 focus-within:border-ink"} transition-colors`}>
        <label htmlFor={`nl-email-${tone}`} className="sr-only">
          {n.email}
        </label>
        <input
          id={`nl-email-${tone}`}
          type="email"
          autoComplete="email"
          placeholder={n.placeholder}
          className={`w-full bg-transparent py-3 text-sm outline-none ${dark ? "placeholder:text-paper/50" : "placeholder:text-stone-400"}`}
          aria-invalid={errors.email ? "true" : "false"}
          aria-describedby={errors.email ? `nl-err-${tone}` : undefined}
          {...register("email")}
        />
        <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" {...register("company")} />
        <button type="submit" disabled={isSubmitting} className="p-2 transition-transform hover:translate-x-1" aria-label={n.subscribe}>
          <ArrowRight className="size-4" strokeWidth={1.5} />
        </button>
      </div>
      <label className={`mt-3 flex items-start gap-2 text-xs ${dark ? "text-paper/70" : "text-stone-500"}`}>
        <input type="checkbox" className="mt-0.5 accent-current" {...register("consent")} />
        <span>{n.consent}</span>
      </label>
      {(errors.email || errors.consent || serverError) && (
        <p id={`nl-err-${tone}`} className={`mt-2 text-xs ${dark ? "text-red-300" : "text-sale"}`} role="alert">
          {errors.email?.message ?? errors.consent?.message ?? serverError}
        </p>
      )}
    </form>
  );
}
