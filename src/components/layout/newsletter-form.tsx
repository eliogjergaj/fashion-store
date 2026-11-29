"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { subscribeNewsletter } from "@/app/actions/storefront";

const schema = z.object({
  email: z.string().trim().min(1, "Shkruani email-in tuaj.").email("Email-i nuk është i vlefshëm."),
  consent: z.boolean().refine((v) => v, "Ju lutem konfirmoni pëlqimin."),
  company: z.string().optional(),
});
type Values = z.infer<typeof schema>;

export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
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
    const res = await subscribeNewsletter({ email: values.email, consent: values.consent, company: values.company ?? "" });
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
          Email
        </label>
        <input
          id={`nl-email-${tone}`}
          type="email"
          autoComplete="email"
          placeholder="Adresa juaj e email-it"
          className={`w-full bg-transparent py-3 text-sm outline-none ${dark ? "placeholder:text-paper/50" : "placeholder:text-stone-400"}`}
          aria-invalid={errors.email ? "true" : "false"}
          aria-describedby={errors.email ? `nl-err-${tone}` : undefined}
          {...register("email")}
        />
        <input type="text" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" {...register("company")} />
        <button type="submit" disabled={isSubmitting} className="p-2 transition-transform hover:translate-x-1" aria-label="Abonohu">
          <ArrowRight className="size-4" strokeWidth={1.5} />
        </button>
      </div>
      <label className={`mt-3 flex items-start gap-2 text-xs ${dark ? "text-paper/70" : "text-stone-500"}`}>
        <input type="checkbox" className="mt-0.5 accent-current" {...register("consent")} />
        <span>Pranoj të marr email-e me risi dhe oferta. Mund të çabonohem në çdo kohë.</span>
      </label>
      {(errors.email || errors.consent || serverError) && (
        <p id={`nl-err-${tone}`} className={`mt-2 text-xs ${dark ? "text-red-300" : "text-sale"}`} role="alert">
          {errors.email?.message ?? errors.consent?.message ?? serverError}
        </p>
      )}
    </form>
  );
}
