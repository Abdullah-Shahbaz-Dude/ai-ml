"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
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
  FileCode2,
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
        message: "Please write at least 10 characters so we can understand your inquiry.",
      });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject.trim()
            ? `[${formData.topic}] ${formData.subject.trim()}`
            : `[${formData.topic}] Inquiry from ${formData.name}`,
          message: formData.message,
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
          message: data?.error || "Failed to dispatch message. Please try again or email directly.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Network error occurred. Please check your connection or reach out via direct email.",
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
          1. BOLD MONUMENTAL HERO (IDENTICAL TO WHOLE WEBSITE BRAND DESIGN)
         ========================================================================= */}
      <section className="relative border-b border-slate-200/60 bg-[#f7f9fb] px-6 pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00D2B4]/10 border border-[#00D2B4]/30 text-[#0F766E] text-xs font-mono font-bold uppercase tracking-wider">
              <span className="h-2 w-2 rounded-full bg-[#00D2B4] animate-pulse" />
              Direct Communication Desk
            </span>
          </div>

          {/* Monumental Headline */}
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

          {/* Subtitle & Direct Action Strip */}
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
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. STANDALONE HIGH-TRUST 4-DISCIPLINE METRICS BAR
         ========================================================================= */}
      <section className="border-b border-slate-200/60 bg-white py-8 px-6 font-mono shadow-2xs">
        <div className="mx-auto max-w-7xl grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="border-l-[3px] border-[#00D2B4] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans flex items-center gap-1.5">
              <span>&lt; 24h</span>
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
          3. MAIN CONTENT: CONTACT WORKSTATION & DIRECT INQUIRY FORMS
         ========================================================================= */}
      <main className="mx-auto max-w-7xl px-6 py-16 space-y-16 sm:space-y-20">
        {/* Direct Channels Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Primary Email */}
          <div className="p-7 rounded-3xl border border-slate-200/90 bg-white shadow-2xs hover:shadow-sm hover:border-[#00D2B4]/60 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-[#00A890] flex items-center justify-center font-bold">
                <Mail className="w-6 h-6" />
              </div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-teal-700">
                Primary Inbox
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Direct Inquiries &amp; Feedback
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Send questions on derivations, suggestions for new topics, or institutional inquiries.
              </p>
            </div>
            <div className="pt-6">
              <a
                href={`mailto:${contactEmail}`}
                className="w-full inline-flex items-center justify-center gap-2 font-mono text-xs font-bold text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-4 py-2.5 rounded-xl transition-all"
              >
                <span>{contactEmail}</span>
                <span className="text-teal-600">↗</span>
              </a>
            </div>
          </div>

          {/* Card 2: Open Source Repository */}
          <div className="p-7 rounded-3xl border border-slate-200/90 bg-white shadow-2xs hover:shadow-sm hover:border-slate-400 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-900/10 text-slate-900 flex items-center justify-center font-bold">
                <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
              </div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Code &amp; Content Repos
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Open-Source Contributions
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Review source code, submit pull requests, or explore curriculum markdown and GPU shader files.
              </p>
            </div>
            <div className="pt-6">
              <a
                href="https://github.com/abdullah-shahbaz"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 font-mono text-xs font-bold text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-4 py-2.5 rounded-xl transition-all"
              >
                <span>github.com/abdullah-shahbaz</span>
                <span className="text-slate-500">↗</span>
              </a>
            </div>
          </div>

          {/* Card 3: Research & Errata Verification */}
          <div className="p-7 rounded-3xl border border-slate-200/90 bg-white shadow-2xs hover:shadow-sm hover:border-[#8B5CF6]/60 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center font-bold">
                <FileCode2 className="w-6 h-6" />
              </div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-purple-700">
                Proof &amp; Paper Rigor
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Mathematical Verification
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Found a subtle algebraic error, sign mistake, or want to challenge an architectural derivation?
              </p>
            </div>
            <div className="pt-6">
              <Link
                href="/papers"
                className="w-full inline-flex items-center justify-center gap-2 font-mono text-xs font-bold text-purple-800 bg-purple-50 hover:bg-purple-100 border border-purple-200 px-4 py-2.5 rounded-xl transition-all"
              >
                <span>Explore Papers Vault</span>
                <span>→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Flagship Interactive Message Console */}
        <section className="bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-12 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Form Left Side: Editorial Manifesto & Guidance */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  Encrypted Dispatch Console
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-2">
                  Send a Direct Message
                </h2>
                <p className="text-slate-600 text-sm mt-3 leading-relaxed">
                  Fill in your details and message below. Your inquiry is formatted cleanly and delivered instantly into our primary inbox.
                </p>
              </div>

              {/* Inquiry Protocol Checklist */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
                  What makes a great inquiry?
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00A890] shrink-0 mt-0.5" />
                    <span>Include lesson URL or specific equation number when reporting errata.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00A890] shrink-0 mt-0.5" />
                    <span>Specify your school, board, or organization for institutional questions.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00A890] shrink-0 mt-0.5" />
                    <span>Feel free to share code or LaTeX snippets directly in the message body.</span>
                  </li>
                </ul>
              </div>

              {/* Direct Founder Profile Pill */}
              <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#f7f9fb] border border-slate-200">
                <div className="w-11 h-11 rounded-full bg-[#0F172A] text-white flex items-center justify-center font-black text-xs tracking-wider shrink-0 shadow-2xs">
                  AS
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-xs text-slate-900">
                    Abdullah Shahbaz
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    Founder &amp; Author • Theoretical Physics Background
                  </div>
                </div>
              </div>
            </div>

            {/* Form Right Side: Interactive Form Fields */}
            <div className="lg:col-span-7 bg-[#f7f9fb] border border-slate-200/80 rounded-2xl p-6 sm:p-8">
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
                <form onSubmit={handleSubmit} className="space-y-5">
                  {status.type === "error" && (
                    <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{status.message}</span>
                    </div>
                  )}

                  {/* Topic Selector Chips */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-bold mb-2">
                      Inquiry Category
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {topics.map((t) => {
                        const isSelected = formData.topic === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setFormData((prev) => ({ ...prev, topic: t }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs font-bold"
                                : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Name and Email Grid */}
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
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all"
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
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all"
                      />
                    </div>
                  </div>

                  {/* Subject Line */}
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
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all"
                    />
                  </div>

                  {/* Message Body */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-bold">
                        Message &amp; Technical Details <span className="text-rose-500">*</span>
                      </label>
                      <span className="font-mono text-[10px] text-slate-400">
                        {formData.message.length} chars
                      </span>
                    </div>
                    <textarea
                      rows={5}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, message: e.target.value }))
                      }
                      placeholder="Share your thoughts, mathematical question, errata, or collaboration proposition..."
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
            </div>
          </div>
        </section>

        {/* =========================================================================
            4. COMMON INQUIRY & FAQ MATRIX
           ========================================================================= */}
        <section className="border-t border-slate-200/80 pt-16">
          <div className="max-w-3xl mb-10">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              Immediate Clarifications
            </span>
            <h2 className="text-3xl font-extrabold text-[#0F172A] tracking-tight mt-1">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Common questions from students, educators, and independent researchers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-2xs space-y-2.5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <HelpCircle className="w-4 h-4 text-[#00A890] shrink-0" />
                  <span>{faq.q}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-6">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* =========================================================================
            5. EDITORIAL MASTHEAD & ACADEMIC MISSION
           ========================================================================= */}
        <section className="border-t border-slate-200/80 pt-12 pb-4">
          <div className="p-8 sm:p-10 rounded-3xl bg-[#0F172A] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#00D2B4]">
                Theory of Intelligence • Editorial Masthead
              </span>
              <h3 className="text-2xl font-bold tracking-tight">
                First-Principles Rigor. Zero Compromise.
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Authored and engineered by Abdullah Shahbaz. Bridging continuous physics, tensor geometry, and production machine learning for the next generation of engineers.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl bg-white text-[#0F172A] px-5 py-3 text-xs font-bold hover:bg-slate-100 transition-all shadow-xs"
              >
                <span>Read Full Manifesto</span>
                <span>→</span>
              </Link>
              <Link
                href="/ai-ml"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-800 text-white border border-slate-700 px-5 py-3 text-xs font-bold hover:bg-slate-700 transition-all shadow-xs"
              >
                <span>Explore Curriculum</span>
                <span className="text-[#00D2B4]">●</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
