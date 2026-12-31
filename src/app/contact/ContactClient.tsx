"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import WhatsAppSupportLink from "@/components/WhatsAppSupportLink";
import {
  Mail,
  Copy,
  Check,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  HelpCircle,
  Clock,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

export default function ContactClient() {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const contactEmail = "abdullah1shahbaz12@gmail.com";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    topic: "Curriculum & Proof Question",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  const topics = [
    "Curriculum & Proof Question",
    "Physics & Mathematical Intuition",
    "School / Board Exam Integration",
    "Research Collaboration",
    "Platform Errata / Bug Report",
    "General Inquiry",
  ];

  const handleCopyEmail = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(contactEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus({ type: null, message: "" });

    if (!formData.name.trim()) {
      setStatus({ type: "error", message: "Please enter your name." });
      return;
    }

    if (!formData.email.trim() || !formData.email.includes("@")) {
      setStatus({ type: "error", message: "Please enter a valid email address." });
      return;
    }

    if (formData.message.trim().length < 10) {
      setStatus({
        type: "error",
        message:
          "Please describe your question or problem in a bit more detail (at least 10 characters).",
      });
      return;
    }

    setLoading(true);

    try {
      const emailSubject = formData.subject.trim()
        ? `[Theory of Intelligence - ${formData.topic}] ${formData.subject.trim()}`
        : `[Theory of Intelligence - ${formData.topic}] Inquiry from ${formData.name.trim()}`;

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: emailSubject,
          message: formData.message.trim(),
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        setStatus({
          type: "success",
          message:
            "Thank you! Your message was delivered directly to Abdullah Shahbaz's inbox. You will receive a thoughtful reply shortly.",
        });
        setFormData({
          name: "",
          email: "",
          topic: "Curriculum & Proof Question",
          subject: "",
          message: "",
        });
      } else {
        setStatus({
          type: "error",
          message:
            data?.message ||
            "Unable to deliver automatically. Please email directly to abdullah1shahbaz12@gmail.com",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message:
          "Network error occurred. Please reach out directly to abdullah1shahbaz12@gmail.com",
      });
    } finally {
      setLoading(false);
    }
  };

  const faqs = [
    {
      q: "How quickly do you reply?",
      a: "Technical derivations, syllabus suggestions, and academic inquiries are typically reviewed and answered within 24 hours directly by founder Abdullah Shahbaz.",
    },
    {
      q: "Found an erratum or mathematical typo?",
      a: "We hold mathematical rigor in the highest regard. Please include the page URL or lesson title along with the step number, and we will update the derivation promptly.",
    },
    {
      q: "Can our school, college, or study group adopt this curriculum?",
      a: "Yes! Theory of Intelligence is 100% free and open-access. High schools, FSc academies, and university students are welcome to use our lessons and 33+ GPU simulations.",
    },
    {
      q: "How can I contribute code or simulations?",
      a: "Our codebase is on GitHub. You can explore repositories, open issues for feature requests, or discuss WebGL shaders and interactive Pyodide labs.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#0F172A] selection:bg-[#CCFBF1] selection:text-[#0F766E]">
      {/* =========================================================================
          1. BOLD MONUMENTAL HERO
         ========================================================================= */}
      <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00D2B4]/10 border border-[#00D2B4]/30 text-[#0F766E] text-xs font-mono font-bold uppercase tracking-wider">
              <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
              Direct Communication Desk
            </span>
          </div>

          <h1 className="space-y-1 sm:space-y-2 max-w-6xl">
            <span className="block text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9]">
              Direct Lines.
            </span>
            <span className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] flex flex-wrap items-baseline gap-4">
              <span>To The Founder.</span>
              <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                editorial &amp; research.
              </span>
            </span>
            <span className="block text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter text-slate-400 uppercase leading-[0.9]">
              For Thinkers &amp; Builders.
            </span>
          </h1>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 pt-6 sm:pt-8">
            <div className="lg:col-span-8">
              <p className="text-lg sm:text-xl font-medium text-slate-700 leading-snug max-w-3xl">
                Have a question on continuous loss geometry, an erratum in a mathematical proof, or interest in classroom integration? No automated gatekeepers or corporate PR filters — every thoughtful inquiry reaches founder Abdullah Shahbaz directly.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-xs font-bold text-white hover:bg-[#1E293B] transition-all shadow-xs cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-4 h-4 text-[#00D2B4]" />
                    <span>Email Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#00D2B4]" />
                    <span>Copy Direct Email</span>
                  </>
                )}
              </button>
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-[#0F172A] border border-slate-200/80 shadow-2xs hover:border-[#00D2B4] hover:bg-slate-50 transition-all"
              >
                <span>Open Mail Client</span>
                <span className="text-[#00D2B4]">↗</span>
              </a>
              <WhatsAppSupportLink label="Chat on WhatsApp"
                className="inline-flex border border-emerald-200 bg-emerald-50 px-5 py-3 text-xs font-bold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300" />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. CLEAN HIGH-TRUST 4-METRICS RIBBON
         ========================================================================= */}
      <section className="border-b border-slate-200/60 bg-white py-8 px-6 font-mono shadow-2xs">
        <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="border-l-[3px] border-[#00D2B4] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              &lt; 24h
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Average Turnaround
            </div>
          </div>
          <div className="border-l-[3px] border-[#8B5CF6] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              1-on-1
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-slate-400" />
              Direct to Founder
            </div>
          </div>
          <div className="border-l-[3px] border-[#FBB05B] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              100%
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              Open-Access Ethos
            </div>
          </div>
          <div className="border-l-[3px] border-[#047857] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] font-sans">
              0
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#047857]" />
              AI Gatekeepers or Spam
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. MAIN CONTACT CONSOLE (FOCUSED, CLEAN, ZERO EXTRA CARDS)
         ========================================================================= */}
      <main className="mx-auto max-w-4xl px-6 py-14 sm:py-20">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-12 shadow-sm space-y-8">
          {/* Header */}
          <div className="border-b border-slate-100 pb-6 space-y-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              Direct Message Console
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              Send a Message to Abdullah
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed max-w-2xl">
              Describe your question, curriculum suggestion, or erratum in detail below. Messages are delivered directly to Abdullah Shahbaz&apos;s primary inbox.
            </p>
          </div>

          {status.type === "success" ? (
            <div className="p-8 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800 space-y-4 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-teal-900">
                Message Dispatched Successfully!
              </h3>
              <p className="text-sm text-teal-800 max-w-md mx-auto leading-relaxed">
                {status.message}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setStatus({ type: null, message: "" })}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Another Message</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {status.type === "error" && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{status.message}</span>
                </div>
              )}

              {/* Topic Selector */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-bold mb-2">
                  1. Inquiry Category <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {topics.map((t) => {
                    const isSelected = formData.topic === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, topic: t }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs font-bold"
                            : "bg-[#f8fafc] text-slate-700 border-slate-200 hover:border-slate-400"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-bold mb-1.5">
                    Your Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g. Richard Feynman"
                    required
                    className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:bg-white focus:ring-1 focus:ring-[#00D2B4] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-bold mb-1.5">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="e.g. name@university.edu"
                    required
                    className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:bg-white focus:ring-1 focus:ring-[#00D2B4] transition-all"
                  />
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-bold mb-1.5">
                  Subject (Optional)
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, subject: e.target.value }))
                  }
                  placeholder="e.g. Question on Chapter 4 Backpropagation Proof"
                  className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:bg-white focus:ring-1 focus:ring-[#00D2B4] transition-all"
                />
              </div>

              {/* Detailed Problem or Inquiry Area */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-900 font-bold">
                    Tell Us Your Problem or Inquiry in Detail <span className="text-rose-500">*</span>
                  </label>
                  <span className="font-mono text-[10px] text-slate-400">
                    {formData.message.length} chars
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-normal">
                  Include relevant lesson URLs, equation numbers, or code snippets so Abdullah can provide a thorough, accurate response.
                </p>
                <textarea
                  rows={6}
                  value={formData.message}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Share your derivation question, mathematical errata, or collaboration idea in full detail..."
                  required
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all resize-y"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white px-8 py-3.5 text-xs font-bold uppercase tracking-wider transition-all shadow-md hover:shadow-lg disabled:opacity-60 cursor-pointer group"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Dispatching to Abdullah...</span>
                    </>
                  ) : (
                    <>
                      <span>Transmit Message</span>
                      <Send className="w-4 h-4 text-[#00D2B4] group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Direct Profile Footer Bar */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#0F172A] text-white flex items-center justify-center font-black text-xs shrink-0">
                AS
              </div>
              <div>
                <span className="font-bold text-slate-900">Abdullah Shahbaz</span>
                <span className="hidden sm:inline text-slate-400"> • Founder &amp; Author (Theoretical Physics)</span>
              </div>
            </div>
            <a
              href={`mailto:${contactEmail}`}
              className="text-[11px] font-mono font-bold text-teal-700 hover:text-teal-900 transition-colors"
            >
              {contactEmail} ↗
            </a>
          </div>
        </div>

        {/* =========================================================================
            4. COMMON INQUIRY & FAQ MATRIX
           ========================================================================= */}
        <div className="border-t border-slate-200/80 pt-16">
          <div className="max-w-2xl mb-8 space-y-1">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              Immediate Clarifications
            </span>
            <h2 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm">
              Common questions from students, educators, and independent researchers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2"
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900">
                  <HelpCircle className="w-4 h-4 text-[#00A890] shrink-0" />
                  <span>{faq.q}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed pl-6">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
