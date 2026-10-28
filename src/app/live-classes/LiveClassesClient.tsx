"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Users,
  Video,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  HelpCircle,
  Atom,
  ArrowRight,
  MessageSquareQuote,
  ShieldCheck,
} from "lucide-react";

export default function LiveClassesClient() {
  const [track, setTrack] = useState("Class 11th & 12th STEM (FSc Part I & II)");
  const [mode, setMode] = useState("1-on-1 Mentorship");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    academicLevel: "",
    problemDetails: "",
    availability: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  const tracks = [
    "Class 11th & 12th STEM (FSc Part I & II)",
    "Class 9th & 10th STEM (Matric Part I & II)",
    "Board Exam & Past Paper MCQs Cram",
    "Mathematics for AI (Linear Algebra & Calculus)",
    "Deep Learning & Neural Networks From Scratch",
    "Python Architecture & Systems Programming",
    "Custom 1-on-1 Topic / Research Consultation",
  ];

  const mentorshipModes = [
    {
      id: "1-on-1 Mentorship",
      title: "1-on-1 Mentorship",
      subtitle: "Dedicated personal sessions focused 100% on your pace & doubts",
    },
    {
      id: "Small Cohort (3–5 Peers)",
      title: "Small Cohort (3–5)",
      subtitle: "Collaborate with motivated peers at the same academic level",
    },
    {
      id: "Targeted Exam & Doubt Cram",
      title: "Targeted Exam Cram",
      subtitle: "Fast-paced 1–3 sessions on specific tough chapters or numericals",
    },
  ];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus({ type: null, message: "" });

    if (!formData.name.trim()) {
      setStatus({ type: "error", message: "Please provide your full name." });
      return;
    }

    if (!formData.email.trim() || !formData.email.includes("@")) {
      setStatus({ type: "error", message: "Please provide a valid email address." });
      return;
    }

    if (!formData.phone.trim() || formData.phone.trim().length < 7) {
      setStatus({
        type: "error",
        message: "Please enter your WhatsApp or phone number for scheduling.",
      });
      return;
    }

    if (formData.problemDetails.trim().length < 10) {
      setStatus({
        type: "error",
        message:
          "Please tell us about your topic or problem in a bit more detail (at least 10 characters).",
      });
      return;
    }

    setLoading(true);

    const accessKey = "f8164ab3-3d37-4779-a15c-a598216f159b";

    try {
      const emailSubject = `🎓 Online Class Application: [${track}] - ${formData.name.trim()}`;
      const detailedMessage = `New Online Class / Mentorship Application:\n\nStudent: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\nWhatsApp / Phone: ${formData.phone.trim()}\n\nTrack: ${track}\nFormat: ${mode}\nGrade / Board / University: ${formData.academicLevel.trim() || "Not specified"}\nPreferred Timings: ${formData.availability.trim() || "Flexible"}\n\nProblem / Learning Need in Detail:\n"${formData.problemDetails.trim()}"\n\nSubmitted on: ${new Date().toISOString()}`;

      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: emailSubject,
          from_name: formData.name.trim(),
          name: formData.name.trim(),
          email: formData.email.trim(),
          replyto: formData.email.trim(),
          track,
          mentorship_mode: mode,
          phone: formData.phone.trim(),
          academic_level: formData.academicLevel.trim(),
          message: detailedMessage,
          botcheck: "",
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        setStatus({
          type: "success",
          message:
            "Your application has been received! Abdullah Shahbaz will review your learning goals and reach out to you directly via WhatsApp / Email within 24 hours to schedule your introductory session.",
        });
        setFormData({
          name: "",
          email: "",
          phone: "",
          academicLevel: "",
          problemDetails: "",
          availability: "",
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
          "Network error occurred while submitting. Please reach out directly to abdullah1shahbaz12@gmail.com",
      });
    } finally {
      setLoading(false);
    }
  };

  const faqs = [
    {
      q: "How are the live online classes conducted?",
      a: "Sessions take place live on Google Meet or Zoom. We use high-resolution digital whiteboards, real-time mathematical derivations, and 33+ interactive WebGL loss and tensor visualizers. You can ask questions and clear doubts in real time.",
    },
    {
      q: "Is there a free diagnostic or alignment chat?",
      a: "Yes! Every prospective student receives a free 15-minute diagnostic call with Abdullah to evaluate your current syllabus, understand your specific weak points, and tailor an individual learning roadmap.",
    },
    {
      q: "Can I join for just one or two difficult chapters or numericals?",
      a: "Absolutely. Whether you need full-year syllabus guidance or a fast 2-session cram on FSc Physics Electromagnetism or Matrix SVD, we customize the schedule to fit your exact needs.",
    },
    {
      q: "Do I get recordings and session notes?",
      a: "Yes! Every single lecture is recorded and shared with you, along with annotated high-resolution PDF lecture notes containing all formulas, diagrams, and derivation steps.",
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
              Live Online Mentorship &amp; Classes
            </span>
          </div>

          <h1 className="space-y-1 sm:space-y-2 max-w-6xl">
            <span className="block text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9]">
              Live Mentorship.
            </span>
            <span className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tighter text-[#0F172A] uppercase leading-[0.9] flex flex-wrap items-baseline gap-4">
              <span>Master Any Concept.</span>
              <span className="font-serif italic font-normal text-[#00D2B4] lowercase tracking-normal">
                from first principles.
              </span>
            </span>
            <span className="block text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter text-slate-400 uppercase leading-[0.9]">
              1-On-1 &amp; Small Cohorts.
            </span>
          </h1>

          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-t border-slate-200/60 pt-6 sm:pt-8">
            <div className="lg:col-span-8">
              <p className="text-lg sm:text-xl font-medium text-slate-700 leading-snug max-w-3xl">
                Tired of rote memorization and passive video lectures? Learn directly from founder Abdullah Shahbaz. From Class 9th–12th Board Exam mastery (Physics, Math, Computer) to frontier AI, Python systems architecture, and multivariable derivations.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-3">
              <a
                href="#enroll-form"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-3 text-xs font-bold text-white hover:bg-[#1E293B] transition-all shadow-xs"
              >
                <span>Apply for Mentorship</span>
                <span className="text-[#00D2B4]">↓</span>
              </a>
              <Link
                href="/academy"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-[#0F172A] border border-slate-200/80 shadow-2xs hover:border-[#00D2B4] hover:bg-slate-50 transition-all"
              >
                <span>Explore Notes</span>
                <span className="text-[#00D2B4]">→</span>
              </Link>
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
              1-on-1
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              Tailored Learning Pacing
            </div>
          </div>
          <div className="border-l-[3px] border-[#8B5CF6] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              100%
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1 flex items-center gap-1">
              <Atom className="w-3.5 h-3.5 text-slate-400" />
              First-Principles Intuition
            </div>
          </div>
          <div className="border-l-[3px] border-[#FBB05B] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-sans">
              60 min
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1 flex items-center gap-1">
              <Video className="w-3.5 h-3.5 text-slate-400" />
              Live Whiteboard &amp; Code
            </div>
          </div>
          <div className="border-l-[3px] border-[#047857] pl-4">
            <div className="text-3xl sm:text-4xl font-extrabold text-[#047857] font-sans">
              Free
            </div>
            <div className="text-xs uppercase text-slate-500 mt-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#047857]" />
              15m Diagnostic Intro Call
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. MAIN ADMISSION CONSOLE (CLEAN, FOCUSED, ZERO CLUTTER)
         ========================================================================= */}
      <main className="mx-auto max-w-4xl px-6 py-14 sm:py-20">
        <div
          id="enroll-form"
          className="bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-12 shadow-sm scroll-mt-24 space-y-8"
        >
          {/* Header */}
          <div className="border-b border-slate-100 pb-6 space-y-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              Admission &amp; Mentorship Desk
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              Apply for Online Classes
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed max-w-2xl">
              Fill in your track, describe the problem or topic you are stuck on in detail, and Abdullah will contact you to schedule your free 15-minute diagnostic call.
            </p>
          </div>

          {status.type === "success" ? (
            <div className="p-8 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800 space-y-4 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-teal-900">
                Application Transmitted Successfully!
              </h3>
              <p className="text-sm text-teal-800 max-w-md mx-auto leading-relaxed">
                {status.message}
              </p>
              <div className="pt-3 flex flex-wrap justify-center gap-3">
                <a
                  href="https://wa.me/?text=Hi%20Abdullah,%20I%20just%20submitted%20an%20application%20for%20online%20classes%20on%20Theory%20of%20Intelligence!"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-xs font-bold transition-all shadow-xs"
                >
                  <span>Connect via WhatsApp</span>
                  <span>↗</span>
                </a>
                <button
                  type="button"
                  onClick={() => setStatus({ type: null, message: "" })}
                  className="inline-flex items-center gap-2 rounded-xl bg-white border border-teal-300 text-teal-900 hover:bg-teal-50 px-5 py-2.5 text-xs font-bold transition-all cursor-pointer"
                >
                  <span>Submit Another Form</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7">
              {status.type === "error" && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{status.message}</span>
                </div>
              )}

              {/* 1. Track Selection */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-bold mb-2">
                  1. Target Subject or Track <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={track}
                    onChange={(e) => setTrack(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all cursor-pointer"
                  >
                    {tracks.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 2. Mentorship Format */}
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-bold mb-2">
                  2. Learning Format Preference <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {mentorshipModes.map((m) => {
                    const isSelected = mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMode(m.id)}
                        className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                            : "bg-[#f8fafc] border-slate-200 text-slate-800 hover:border-slate-400"
                        }`}
                      >
                        <div className="font-bold text-xs">{m.title}</div>
                        <div
                          className={`text-[11px] mt-1 line-clamp-2 ${
                            isSelected ? "text-slate-300" : "text-slate-500"
                          }`}
                        >
                          {m.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Tell the Problem in Detail */}
              <div className="p-5 sm:p-6 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-900 font-bold">
                    3. Tell Us Your Problem or Learning Need in Detail <span className="text-rose-500">*</span>
                  </label>
                  <span className="font-mono text-[10px] text-slate-400">
                    {formData.problemDetails.length} chars
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-normal">
                  Be as specific as you like! Mention your textbook, chapter name, derivation steps, or numericals you find difficult.
                </p>
                <textarea
                  rows={5}
                  value={formData.problemDetails}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      problemDetails: e.target.value,
                    }))
                  }
                  placeholder="Example: I am in FSc Part 1 (FBISE). I am struggling with Chapter 3 (Motion and Force) numericals, specifically projectile motion and vectors dot products. I also want past paper questions solved from first principles before my board exams..."
                  required
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all resize-y"
                />
              </div>

              {/* 4. Student Contact Information */}
              <div className="space-y-4">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-700 font-bold">
                  4. Your Contact Details
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="e.g. Ali Ahmed"
                      required
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold mb-1">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="e.g. ali@example.com"
                      required
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold mb-1">
                      WhatsApp / Phone <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="e.g. +92 300 1234567"
                      required
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold mb-1">
                      Grade / Board / University (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.academicLevel}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          academicLevel: e.target.value,
                        }))
                      }
                      placeholder="e.g. Class 11 (FSc Part 1), FBISE"
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold mb-1">
                    Preferred Timings / Availability (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.availability}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        availability: e.target.value,
                      }))
                    }
                    placeholder="e.g. Evenings after 5 PM PKT, or Weekends"
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#00D2B4] focus:ring-1 focus:ring-[#00D2B4] transition-all"
                  />
                </div>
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
                      <span>Transmitting Application...</span>
                    </>
                  ) : (
                    <>
                      <span>Apply for Live Classes</span>
                      <Send className="w-4 h-4 text-[#00D2B4] group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Direct Mentor Profile Bar */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#0F172A] text-white flex items-center justify-center font-black text-xs shrink-0">
                AS
              </div>
              <div>
                <span className="font-bold text-slate-900">Abdullah Shahbaz</span>
                <span className="hidden sm:inline text-slate-400"> • Lead Mentor (Theoretical Physics &amp; AI)</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700 font-mono text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Admissions Open</span>
            </div>
          </div>
        </div>

        {/* =========================================================================
            4. FREQUENTLY ASKED QUESTIONS
           ========================================================================= */}
        <div className="border-t border-slate-200/80 pt-16">
          <div className="max-w-2xl mb-8 space-y-1">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              Clear Expectations
            </span>
            <h2 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm">
              Everything you need to know about our live mentorship structure and pacing.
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
