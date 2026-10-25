"use client";

import { useState, useEffect, type FormEvent } from "react";
import { MessageSquare, Send, CheckCircle2, User, Clock, Loader2 } from "lucide-react";

interface Comment {
  id: string;
  pageSlug: string;
  pageTitle: string;
  authorName: string;
  authorEmail?: string;
  content: string;
  createdAt: string;
}

interface CommentSectionProps {
  pageSlug: string;
  pageTitle: string;
}

export default function CommentSection({
  pageSlug,
  pageTitle,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [content, setContent] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Load comments
  useEffect(() => {
    let isMounted = true;
    async function fetchComments() {
      try {
        const res = await fetch(`/api/comments?slug=${encodeURIComponent(pageSlug)}`);
        const data = await res.json().catch(() => null);
        if (isMounted && data?.success && Array.isArray(data.comments)) {
          setComments(data.comments);
        }
      } catch (err) {
        console.error("Failed to load comments:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchComments();
    return () => {
      isMounted = false;
    };
  }, [pageSlug]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!authorName.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }

    if (!content.trim() || content.trim().length < 3) {
      setErrorMsg("Please write at least a few words.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageSlug,
          pageTitle,
          authorName: authorName.trim(),
          authorEmail: authorEmail.trim() || undefined,
          content: content.trim(),
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.success && data.comment) {
        setComments((prev) => [data.comment, ...prev]);
        setContent("");
        setSuccessMsg(
          "Your comment has been posted! Abdullah has been notified in his inbox."
        );
        setTimeout(() => setSuccessMsg(null), 6000);

        // Fire direct Web3Forms email notification from browser
        try {
          fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              access_key: "f8164ab3-3d37-4779-a15c-a598216f159b",
              subject: `💬 New Reader Comment on "${pageTitle}" from ${authorName.trim()}`,
              from_name: authorName.trim(),
              replyto: authorEmail.trim() || "no-reply@theoryofintelligence.com",
              email: authorEmail.trim() || undefined,
              message: `A new comment was posted on Theory of Intelligence:\n\nArticle: ${pageTitle}\nPage: ${pageSlug}\nAuthor: ${authorName.trim()} (${authorEmail.trim() || "No email provided"})\n\nComment:\n"${content.trim()}"\n\nTimestamp: ${new Date().toISOString()}`,
            }),
          }).catch(() => {});
        } catch {}
      } else {
        setErrorMsg(data?.error || "Failed to post comment. Please try again.");
      }
    } catch {
      setErrorMsg("Network error. Please check your connection and retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Recent";
    }
  };

  return (
    <section className="mt-16 pt-10 border-t border-slate-200/80">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600">
            <MessageSquare className="w-5 h-5 text-[#0F766E]" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">
              Discussion &amp; Questions
            </h3>
            <p className="text-xs text-slate-500 font-mono">
              Ask a question about this derivation or share your intuition
            </p>
          </div>
        </div>
        <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </span>
      </div>

      {/* Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 mb-8 shadow-2xs space-y-4"
      >
        {successMsg && (
          <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-bold mb-1">
              Your Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="e.g. Ali Raza"
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00D2B4] transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-bold mb-1">
              Your Email <span className="text-slate-400 font-normal">(optional, for reply)</span>
            </label>
            <input
              type="email"
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00D2B4] transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-600 font-bold mb-1">
            Question or Comment <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your observation, question, or derivation clarification..."
            required
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#00D2B4] transition-all"
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
            Directly dispatched to author inbox
          </span>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shadow-2xs"
          >
            {submitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00D2B4]" />
                <span>Posting...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5 text-[#00D2B4]" />
                <span>Post Comment</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-8 text-center text-xs font-mono text-slate-400">
            Loading discussion...
          </div>
        ) : comments.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50">
            <p className="text-xs font-medium text-slate-600">
              No comments yet on this topic. Be the first to start the discussion!
            </p>
          </div>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2.5 transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-900">
                      {comment.authorName}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
                  <Clock className="w-3 h-3" />
                  <span>{formatDate(comment.createdAt)}</span>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-9 whitespace-pre-wrap">
                {comment.content}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
