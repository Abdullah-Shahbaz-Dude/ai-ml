"use client";

import { useState, type FormEvent } from "react";
import { sendContactRequest } from "@/lib/contactRequest";
import ContactFallback from "@/components/ContactFallback";

const styles = {
  footer: {
    form: "flex flex-col sm:flex-row gap-2",
    input: "flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:bg-white transition-colors",
    button: "rounded-xl bg-[#0F172A] hover:bg-slate-800 px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-white transition-all shrink-0 cursor-pointer shadow-xs",
    note: "text-slate-500",
    success: "text-emerald-700 bg-emerald-50 border-emerald-200",
    error: "text-rose-700 bg-rose-50 border-rose-200",
  },
  about: {
    form: "flex flex-col gap-2.5 sm:flex-row",
    input: "flex-1 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 shadow-inner focus:border-[#00D2B4] focus:outline-none focus:ring-1 focus:ring-[#00D2B4]",
    button: "rounded-xl bg-[#00D2B4] px-5 py-3 text-xs font-bold text-[#0F172A] hover:bg-[#00BF9A] transition-all shadow-xs cursor-pointer whitespace-nowrap",
    note: "text-slate-400",
    success: "text-emerald-200 bg-emerald-950 border-emerald-800",
    error: "text-rose-200 bg-rose-950 border-rose-800",
  },
  newsletter: {
    form: "flex flex-col gap-2 sm:flex-row",
    input: "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none",
    button: "shrink-0 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-100",
    note: "text-slate-500",
    success: "text-emerald-700 bg-emerald-50 border-emerald-200",
    error: "text-rose-700 bg-rose-50 border-rose-200",
  },
  blog: {
    form: "flex flex-col sm:flex-row gap-2.5",
    input: "rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-xs text-white placeholder:text-slate-500 focus:border-[#00D2B4] focus:outline-none sm:w-72",
    button: "rounded-xl bg-[#00D2B4] px-6 py-3 text-xs font-bold text-[#0F172A] transition-all hover:bg-teal-300 active:scale-95 whitespace-nowrap cursor-pointer",
    note: "text-slate-400",
    success: "text-emerald-200 bg-emerald-950 border-emerald-800",
    error: "text-rose-200 bg-rose-950 border-rose-800",
  },
};

export default function NewsletterRequestForm({ variant = "footer" }: { variant?: keyof typeof styles }) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const style = styles[variant];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || !email.trim()) return;
    setPending(true);
    setError("");
    try {
      const result = await sendContactRequest({
        name: "Newsletter Subscriber",
        email: email.trim(),
        subject: "Weekly First Principles newsletter request",
        message: "Please add my email address to the Weekly First Principles newsletter when available.",
      });
      if (result.accepted) {
        setAccepted(true);
        setEmail("");
      } else {
        setError(result.error);
      }
    } finally {
      setPending(false);
    }
  };

  if (accepted) {
    return (
      <div role="status" className={`rounded-xl border px-4 py-2.5 text-xs font-semibold ${style.success}`}>
        Thank you! Your newsletter request was accepted for delivery. This is not a confirmed subscription yet.
      </div>
    );
  }

  return (
    <div className={variant === "about" ? "w-full max-w-md" : "w-full"}>
      <form onSubmit={handleSubmit} className={style.form}>
        <input
          type="email"
          aria-label="Newsletter email address"
          required
          maxLength={200}
          value={email}
          disabled={pending}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={variant === "blog" ? "name@university.edu" : variant === "newsletter" ? "you@email.com" : "Enter your email address..."}
          className={style.input}
        />
        <button type="submit" disabled={pending}
          className={`${style.button} disabled:cursor-wait disabled:opacity-60`}>
          {pending ? "Sending..." : "Request updates"}
        </button>
      </form>
      {error && (
        <div role="alert" className={`mt-2 rounded-xl border px-3 py-2 text-xs ${style.error}`}>
          {error}
          <ContactFallback />
        </div>
      )}
      <p className={`mt-2 text-[10px] ${style.note}`}>
        Request to receive future issues. Your email address is used for this request.
      </p>
    </div>
  );
}
