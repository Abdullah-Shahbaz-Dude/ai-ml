"use client";

import { useEffect, useState } from "react";
import type { ReaderTab, ReaderTheme } from "./LessonPageLayout";

export type LessonReply = {
  id: string;
  author: string;
  role?: "Student" | "Mentor" | "Contributor";
  avatarColor: string;
  createdAt: string;
  content: string;
  upvotes: number;
  userUpvoted?: boolean;
};

export type LessonComment = {
  id: string;
  author: string;
  role?: "Student" | "Mentor" | "Contributor";
  avatarColor: string;
  createdAt: string;
  content: string;
  upvotes: number;
  userUpvoted?: boolean;
  replies?: LessonReply[];
};

type Props = {
  lessonKey: string;
  lessonTitle: string;
  activeTab?: ReaderTab;
  tabLabel?: string;
  theme?: ReaderTheme;
};

const AVATAR_COLORS = [
  "from-blue-600 to-indigo-600",
  "from-emerald-600 to-teal-600",
  "from-violet-600 to-purple-600",
  "from-amber-600 to-orange-600",
  "from-rose-600 to-pink-600",
  "from-cyan-600 to-blue-600",
];

const TAB_BADGE_CONFIG: Record<
  ReaderTab,
  { label: string; icon: string; subtitle: string }
> = {
  theory: {
    label: "Theory",
    icon: "menu_book",
    subtitle: "Discuss theoretical concepts, mathematical formulas, and architectural foundations.",
  },
  exercise: {
    label: "Exercises",
    icon: "assignment",
    subtitle: "Discuss practice problems, challenge solutions, algorithms, and edge cases.",
  },
  examples: {
    label: "Examples",
    icon: "lightbulb",
    subtitle: "Share implementation patterns, idiomatic pythonic refactors, and clean code tips.",
  },
  lab: {
    label: "Lab Playground",
    icon: "science",
    subtitle: "Ask questions about the sandbox runtime, share live experiments, or debug errors.",
  },
  lecture: {
    label: "Lecture",
    icon: "smart_display",
    subtitle: "Discuss visual walkthroughs, video explanations, diagrams, and timestamps.",
  },
  quiz: {
    label: "Diagnostic Quiz",
    icon: "quiz",
    subtitle: "Discuss quiz questions, analyze tricky distractors, and verify explanations.",
  },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getRandomColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

function getStarterComments(lessonTitle: string, tab: ReaderTab = "theory"): LessonComment[] {
  if (tab === "exercise") {
    return [
      {
        id: "seed-ex-1",
        author: "Marcus Chen",
        role: "Student",
        avatarColor: "from-blue-600 to-indigo-600",
        createdAt: "1 day ago",
        content: `For the coding challenge in this exercise, I initially wrote a nested loop, but refactoring with a lookup set dropped the execution time from O(n²) to O(n).`,
        upvotes: 7,
        userUpvoted: false,
        replies: [
          {
            id: "seed-ex-reply-1",
            author: "Elena Vance",
            role: "Mentor",
            avatarColor: "from-purple-600 to-indigo-600",
            createdAt: "20 hours ago",
            content: `Excellent optimization, Marcus! Set hashing in Python provides amortized O(1) membership checks, which is the idiomatic way to solve lookup challenges.`,
            upvotes: 4,
            userUpvoted: false,
          },
        ],
      },
      {
        id: "seed-ex-2",
        author: "Zainab Malik",
        role: "Student",
        avatarColor: "from-emerald-600 to-teal-600",
        createdAt: "2 days ago",
        content: `On the multiple-choice question about mutable defaults, remember that default arguments are evaluated once when the function is defined, not every time it is called!`,
        upvotes: 5,
        userUpvoted: false,
        replies: [
          {
            id: "seed-ex-reply-2",
            author: "Devon Miller",
            role: "Contributor",
            avatarColor: "from-amber-600 to-orange-600",
            createdAt: "1 day ago",
            content: `Spot on, Zainab! That's one of the classic Python pitfalls. Always default to \`None\` and initialize inside the function body if needed.`,
            upvotes: 3,
            userUpvoted: false,
          },
        ],
      },
    ];
  }

  if (tab === "examples") {
    return [
      {
        id: "seed-eg-1",
        author: "David Kim",
        role: "Student",
        avatarColor: "from-emerald-600 to-teal-600",
        createdAt: "1 day ago",
        content: `In Example 2, the idiomatic use of \`enumerate(..., start=1)\` and zip packing made the loop so readable. Much cleaner than manual indexing.`,
        upvotes: 6,
        userUpvoted: false,
        replies: [
          {
            id: "seed-eg-reply-1",
            author: "Elena Vance",
            role: "Mentor",
            avatarColor: "from-purple-600 to-indigo-600",
            createdAt: "16 hours ago",
            content: `Clean readability is central to PEP 20 (The Zen of Python). Eliminating counter variables avoids off-by-one errors completely.`,
            upvotes: 4,
            userUpvoted: false,
          },
        ],
      },
      {
        id: "seed-eg-2",
        author: "Sofia Torres",
        role: "Student",
        avatarColor: "from-violet-600 to-purple-600",
        createdAt: "3 days ago",
        content: `Has anyone adapted Example 3 for asynchronous streaming pipelines? Wondering if generator expressions keep memory consumption strictly bounded.`,
        upvotes: 4,
        userUpvoted: false,
        replies: [
          {
            id: "seed-eg-reply-2",
            author: "Alex Rivera",
            role: "Student",
            avatarColor: "from-blue-600 to-indigo-600",
            createdAt: "2 days ago",
            content: `Yes! Combining \`async for\` with an async generator worked seamlessly and kept memory flat when iterating through large records.`,
            upvotes: 3,
            userUpvoted: false,
          },
        ],
      },
    ];
  }

  if (tab === "lab") {
    return [
      {
        id: "seed-lab-1",
        author: "Jordan Lee",
        role: "Student",
        avatarColor: "from-cyan-600 to-blue-600",
        createdAt: "1 day ago",
        content: `The interactive Pyodide playground runs right in WebAssembly! Being able to tweak the parameters directly in the sandbox without leaving the lesson is super fast.`,
        upvotes: 8,
        userUpvoted: false,
        replies: [
          {
            id: "seed-lab-reply-1",
            author: "Elena Vance",
            role: "Mentor",
            avatarColor: "from-purple-600 to-indigo-600",
            createdAt: "14 hours ago",
            content: `Tip for the lab: you can also test edge conditions like empty collections or negative values directly in the code editor to verify your assertions!`,
            upvotes: 5,
            userUpvoted: false,
          },
        ],
      },
      {
        id: "seed-lab-2",
        author: "Lucas Bennett",
        role: "Student",
        avatarColor: "from-amber-600 to-orange-600",
        createdAt: "2 days ago",
        content: `If you get a \`NameError\` in the interactive editor, ensure you hit 'Run Code' on the prerequisite definition block first so the scope is populated.`,
        upvotes: 5,
        userUpvoted: false,
        replies: [
          {
            id: "seed-lab-reply-2",
            author: "Devon Miller",
            role: "Contributor",
            avatarColor: "from-rose-600 to-pink-600",
            createdAt: "1 day ago",
            content: `Exactly. Pyodide preserves state across executions in the same browser session, so subsequent code cells share the global namespace.`,
            upvotes: 4,
            userUpvoted: false,
          },
        ],
      },
    ];
  }

  if (tab === "lecture") {
    return [
      {
        id: "seed-lec-1",
        author: "Amina Yusuf",
        role: "Student",
        avatarColor: "from-purple-600 to-indigo-600",
        createdAt: "2 days ago",
        content: `The visual walkthrough around 04:15 really clarified how memory allocation and reference counting work under the hood.`,
        upvotes: 6,
        userUpvoted: false,
        replies: [
          {
            id: "seed-lec-reply-1",
            author: "Elena Vance",
            role: "Mentor",
            avatarColor: "from-emerald-600 to-teal-600",
            createdAt: "1 day ago",
            content: `Visual diagrams make all the difference for abstract concepts! Feel free to pause and test the same snippet directly in the Lab tab.`,
            upvotes: 4,
            userUpvoted: false,
          },
        ],
      },
      {
        id: "seed-lec-2",
        author: "Christopher Davis",
        role: "Student",
        avatarColor: "from-blue-600 to-indigo-600",
        createdAt: "3 days ago",
        content: `Great lecture delivery. The architectural comparison table presented halfway through gave a really clear mental model of trade-offs.`,
        upvotes: 5,
        userUpvoted: false,
      },
    ];
  }

  if (tab === "quiz") {
    return [
      {
        id: "seed-qz-1",
        author: "Tariq Mahmood",
        role: "Student",
        avatarColor: "from-rose-600 to-pink-600",
        createdAt: "1 day ago",
        content: `Question 2 was a great trick question—it tested operator precedence between bitwise and comparison operators. Make sure to use parentheses!`,
        upvotes: 7,
        userUpvoted: false,
        replies: [
          {
            id: "seed-qz-reply-1",
            author: "Elena Vance",
            role: "Mentor",
            avatarColor: "from-purple-600 to-indigo-600",
            createdAt: "18 hours ago",
            content: `Great catch, Tariq! In Python, comparison operators like \`<, >\` have higher precedence than bitwise operators \`&, |\`, which catches many people off guard.`,
            upvotes: 4,
            userUpvoted: false,
          },
        ],
      },
      {
        id: "seed-qz-2",
        author: "Rachel Green",
        role: "Student",
        avatarColor: "from-emerald-600 to-teal-600",
        createdAt: "2 days ago",
        content: `Scored 100% on the diagnostic quiz after working through the exercises and theory tab! Excellent knowledge check for this unit.`,
        upvotes: 6,
        userUpvoted: false,
      },
    ];
  }

  // Default: theory tab
  return [
    {
      id: "seed-comm-1",
      author: "Alex Rivera",
      role: "Student",
      avatarColor: "from-blue-600 to-indigo-600",
      createdAt: "1 day ago",
      content: `Really helpful foundational walkthrough on ${lessonTitle}! Understanding the conceptual invariants and why this architecture was chosen makes the practical code much easier to reason about.`,
      upvotes: 6,
      userUpvoted: false,
      replies: [
        {
          id: "seed-reply-1",
          author: "Elena Vance",
          role: "Mentor",
          avatarColor: "from-purple-600 to-indigo-600",
          createdAt: "18 hours ago",
          content: `Glad it resonated, Alex! When you understand the conceptual invariant, adapting it across different domains becomes second nature.`,
          upvotes: 3,
          userUpvoted: false,
        },
      ],
    },
    {
      id: "seed-comm-2",
      author: "Priya Sharma",
      role: "Student",
      avatarColor: "from-emerald-600 to-teal-600",
      createdAt: "3 days ago",
      content: `Quick question: In Python 3.10+, does pattern matching replace standard \`if/elif/else\` blocks completely for this pattern, or should we still stick to standard idioms?`,
      upvotes: 4,
      userUpvoted: false,
      replies: [
        {
          id: "seed-reply-2",
          author: "Devon Miller",
          role: "Contributor",
          avatarColor: "from-amber-600 to-orange-600",
          createdAt: "2 days ago",
          content: `Standard \`if/elif/else\` remains best for simple boolean decisions. Pattern matching (\`match/case\`) shines when deconstructing nested data structures, tuples, or dictionaries!`,
          upvotes: 5,
          userUpvoted: false,
        },
      ],
    },
  ];
}

export default function LessonDiscussion({
  lessonKey,
  lessonTitle,
  activeTab = "theory",
  tabLabel,
  theme = "paper",
}: Props) {
  const storageKey = `aiml_comments_${lessonKey}`;
  const [comments, setComments] = useState<LessonComment[]>([]);
  const [sortBy, setSortBy] = useState<"newest" | "helpful" | "oldest">("newest");
  const [authorName, setAuthorName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyText, setReplyText] = useState("");
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleHash = () => {
      if (typeof window !== "undefined" && window.location.hash === "#lesson-discussion") {
        setIsOpen(true);
      }
    };
    handleHash();
    const handleOpenDiscussion = () => {
      setIsOpen(true);
      setTimeout(() => {
        document.getElementById("lesson-discussion")?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    };
    window.addEventListener("hashchange", handleHash);
    window.addEventListener("aiml:open-discussion", handleOpenDiscussion);
    return () => {
      window.removeEventListener("hashchange", handleHash);
      window.removeEventListener("aiml:open-discussion", handleOpenDiscussion);
    };
  }, []);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setComments(JSON.parse(saved));
      } else {
        const seed = getStarterComments(lessonTitle, activeTab);
        setComments(seed);
        localStorage.setItem(storageKey, JSON.stringify(seed));
      }
      const savedAuthor = localStorage.getItem("aiml_comment_author");
      if (savedAuthor) {
        setAuthorName(savedAuthor);
        setReplyAuthor(savedAuthor);
      }
    } catch {
      setComments(getStarterComments(lessonTitle, activeTab));
    }
  }, [storageKey, lessonTitle, activeTab]);

  const saveComments = (newComments: LessonComment[]) => {
    setComments(newComments);
    try {
      localStorage.setItem(storageKey, JSON.stringify(newComments));
    } catch {}
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;

    const name = authorName.trim() || "Learner";
    try {
      localStorage.setItem("aiml_comment_author", name);
    } catch {}

    const newComment: LessonComment = {
      id: `comm-${Date.now()}`,
      author: name,
      role: "Student",
      avatarColor: getRandomColor(name),
      createdAt: "Just now",
      content: trimmed,
      upvotes: 0,
      userUpvoted: false,
      replies: [],
    };

    const updated = [newComment, ...comments];
    saveComments(updated);
    setCommentText("");

    // 1. Notify locally via /api/comments
    try {
      fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageSlug: lessonKey,
          pageTitle: lessonTitle,
          authorName: name,
          content: trimmed,
        }),
      }).catch(() => {});
    } catch {}

    // 2. Fire direct Web3Forms email notification from browser
    try {
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: "f8164ab3-3d37-4779-a15c-a598216f159b",
          subject: `💬 New Lesson Comment on "${lessonTitle}" from ${name}`,
          from_name: name,
          message: `A new comment was posted on Theory of Intelligence:\n\nLesson: ${lessonTitle}\nLesson ID: ${lessonKey}\nAuthor: ${name}\n\nComment:\n"${trimmed}"\n\nTimestamp: ${new Date().toISOString()}`,
        }),
      }).catch(() => {});
    } catch {}
  };

  const handlePostReply = (commentId: string) => {
    const trimmed = replyText.trim();
    if (!trimmed) return;

    const name = replyAuthor.trim() || authorName.trim() || "Learner";
    try {
      localStorage.setItem("aiml_comment_author", name);
    } catch {}

    const newReply: LessonReply = {
      id: `reply-${Date.now()}`,
      author: name,
      role: "Student",
      avatarColor: getRandomColor(name),
      createdAt: "Just now",
      content: trimmed,
      upvotes: 0,
      userUpvoted: false,
    };

    const updated = comments.map((c) => {
      if (c.id === commentId) {
        return {
          ...c,
          replies: [...(c.replies ?? []), newReply],
        };
      }
      return c;
    });

    saveComments(updated);
    setReplyText("");
    setActiveReplyId(null);

    // 1. Notify locally via /api/comments
    try {
      fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageSlug: lessonKey,
          pageTitle: `${lessonTitle} (Reply)`,
          authorName: name,
          content: trimmed,
        }),
      }).catch(() => {});
    } catch {}

    // 2. Fire direct Web3Forms email notification from browser
    try {
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: "f8164ab3-3d37-4779-a15c-a598216f159b",
          subject: `💬 New Reply on "${lessonTitle}" from ${name}`,
          from_name: name,
          message: `A new reply was posted on Theory of Intelligence:\n\nLesson: ${lessonTitle}\nLesson ID: ${lessonKey}\nAuthor: ${name}\n\nReply:\n"${trimmed}"\n\nTimestamp: ${new Date().toISOString()}`,
        }),
      }).catch(() => {});
    } catch {}
  };

  const toggleUpvoteComment = (commentId: string) => {
    const updated = comments.map((c) => {
      if (c.id === commentId) {
        const nextUpvoted = !c.userUpvoted;
        return {
          ...c,
          userUpvoted: nextUpvoted,
          upvotes: nextUpvoted ? c.upvotes + 1 : Math.max(0, c.upvotes - 1),
        };
      }
      return c;
    });
    saveComments(updated);
  };

  const toggleUpvoteReply = (commentId: string, replyId: string) => {
    const updated = comments.map((c) => {
      if (c.id === commentId && c.replies) {
        return {
          ...c,
          replies: c.replies.map((r) => {
            if (r.id === replyId) {
              const nextUpvoted = !r.userUpvoted;
              return {
                ...r,
                userUpvoted: nextUpvoted,
                upvotes: nextUpvoted ? r.upvotes + 1 : Math.max(0, r.upvotes - 1),
              };
            }
            return r;
          }),
        };
      }
      return c;
    });
    saveComments(updated);
  };

  const sortedComments = [...comments].sort((a, b) => {
    if (sortBy === "helpful") {
      return b.upvotes - a.upvotes;
    }
    if (sortBy === "oldest") {
      return a.id.localeCompare(b.id);
    }
    return b.id.localeCompare(a.id);
  });

  const totalCount = comments.reduce(
    (acc, curr) => acc + 1 + (curr.replies?.length ?? 0),
    0,
  );

  const isMidnight = theme === "midnight";
  const isSepia = theme === "sepia";

  // Visual Palette Tokens
  const sectionBg = isMidnight
    ? "border-[#1e293b] bg-[#0b0f19] text-slate-200 shadow-black/40"
    : isSepia
      ? "border-[#e5d8be] bg-[#f5eedc] text-[#292524] shadow-amber-950/5"
      : "border-slate-200 bg-white text-slate-900 shadow-2xs";

  const dividerBorder = isMidnight
    ? "border-[#1e293b]"
    : isSepia
      ? "border-[#e5d8be]"
      : "border-slate-100";

  const headerTitleColor = isMidnight
    ? "text-slate-100"
    : isSepia
      ? "text-[#292524]"
      : "text-slate-900";

  const subTextColor = isMidnight
    ? "text-slate-400"
    : isSepia
      ? "text-[#78716c]"
      : "text-slate-500";

  const countBadgeBg = isMidnight
    ? "bg-slate-800 text-slate-200 border border-slate-700"
    : isSepia
      ? "bg-[#eedcb4] text-amber-900 border border-[#deb887]/60"
      : "bg-slate-100 text-[#0F172A] border border-slate-200";

  const sortBarBg = isMidnight
    ? "bg-[#161f33]"
    : isSepia
      ? "bg-[#ece0c5]"
      : "bg-slate-100/80";

  const sortActiveBtn = isMidnight
    ? "bg-[#243048] text-white shadow-2xs font-bold"
    : isSepia
      ? "bg-[#fbf7ee] text-amber-900 shadow-2xs font-bold"
      : "bg-[#0F172A] text-white shadow-2xs font-bold";

  const sortInactiveBtn = isMidnight
    ? "text-slate-400 hover:text-slate-200"
    : isSepia
      ? "text-[#78716c] hover:text-[#292524]"
      : "text-slate-600 hover:text-slate-900";

  const inputBg = isMidnight
    ? "border-[#1e293b] bg-[#111827] text-slate-100 placeholder:text-slate-500 focus:border-[#00D2B4] focus:bg-[#161f33]"
    : isSepia
      ? "border-[#e5d8be] bg-[#fbf7ee] text-[#292524] placeholder:text-[#a8a29e] focus:border-amber-600 focus:bg-[#fffdf9]"
      : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-[#0F172A] focus:bg-white";

  const commentCardBg = isMidnight
    ? "border-[#1e293b] bg-[#111827]/80 text-slate-200"
    : isSepia
      ? "border-[#e5d8be] bg-[#fbf7ee]/90 text-[#292524]"
      : "border-slate-200/80 bg-slate-50/80 text-slate-800";

  const replyCardBg = isMidnight
    ? "border-[#1e293b] bg-[#090d16] text-slate-200 shadow-2xs"
    : isSepia
      ? "border-[#e5d8be] bg-[#fffdf9] text-[#292524] shadow-2xs"
      : "border-slate-200 bg-white text-slate-800 shadow-2xs";

  const authorNameColor = isMidnight
    ? "text-slate-100"
    : isSepia
      ? "text-[#292524]"
      : "text-slate-900";

  const bodyContentColor = isMidnight
    ? "text-slate-300"
    : isSepia
      ? "text-[#44403c]"
      : "text-slate-700";

  const codeBg = isMidnight
    ? "bg-[#1e293b] text-cyan-300"
    : isSepia
      ? "bg-[#ecdcb8] text-amber-950"
      : "bg-slate-200 text-slate-800";

  const threadBorder = isMidnight
    ? "border-[#1e293b]"
    : isSepia
      ? "border-[#e5d8be]"
      : "border-slate-200";

  const tabConfig = TAB_BADGE_CONFIG[activeTab] ?? TAB_BADGE_CONFIG.theory;
  const tabBadgeStyle = isMidnight
    ? "bg-slate-800/90 text-slate-200 border-slate-700"
    : isSepia
      ? "bg-[#eedcb4] text-amber-950 border-[#deb887]/70"
      : "bg-slate-100 text-slate-800 border-slate-200";

  return (
    <section
      id="lesson-discussion"
      className={`rounded-2xl border transition-colors duration-200 p-4 sm:p-5 ${sectionBg}`}
      aria-label="Lesson discussion and comments"
    >
      {/* Collapsible Header Bar */}
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center justify-between gap-3 cursor-pointer select-none group"
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl shrink-0 transition-transform group-hover:scale-105 ${
              isMidnight
                ? "bg-slate-800 text-[#00D2B4]"
                : isSepia
                  ? "bg-[#ecdcb8] text-amber-900"
                  : "bg-slate-100 text-[#00D2B4]"
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">forum</span>
          </div>
          <div className="min-w-0 flex items-center gap-2 flex-wrap">
            <h3 className={`text-base font-bold truncate ${headerTitleColor}`}>
              Discussion & Community
            </h3>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${tabBadgeStyle}`}>
              <span className="material-symbols-outlined text-[13px]">{tabConfig.icon}</span>
              <span className="truncate">{tabLabel || tabConfig.label}</span>
            </span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold ${countBadgeBg}`}>
              {mounted ? totalCount : "..."}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-semibold hidden sm:inline-block transition-colors ${subTextColor}`}>
            {isOpen ? "Hide discussion" : mounted && totalCount > 0 ? "View discussion" : "Start discussion"}
          </span>
          <div
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition-all ${
              isMidnight
                ? "border-slate-700 bg-slate-800 text-slate-300 group-hover:bg-slate-700"
                : isSepia
                  ? "border-[#e5d8be] bg-[#fbf7ee] text-amber-900 group-hover:bg-[#ecdcb8]"
                  : "border-slate-200 bg-slate-100 text-slate-600 group-hover:bg-slate-200"
            }`}
          >
            <span
              className={`material-symbols-outlined text-[18px] transition-transform duration-300 ${
                isOpen ? "rotate-180" : "rotate-0"
              }`}
            >
              keyboard_arrow_down
            </span>
          </div>
        </div>
      </div>

      {/* Animated Dropdown Content */}
      <div className={`discussion-accordion-content ${isOpen ? "is-open" : ""}`}>
        <div className="discussion-accordion-inner">
          <div className={`pt-5 mt-4 border-t space-y-6 ${dividerBorder}`}>
            {/* Subtitle & Sort Controls Row */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className={`text-xs ${subTextColor}`}>
                {tabConfig.subtitle}
              </p>

            {/* Sort Controls */}
            <div className={`flex items-center gap-1.5 self-start sm:self-auto p-1 rounded-xl text-xs font-semibold ${sortBarBg}`}>
              <button
                type="button"
                onClick={() => setSortBy("newest")}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  sortBy === "newest" ? sortActiveBtn : sortInactiveBtn
                }`}
              >
                Newest
              </button>
              <button
                type="button"
                onClick={() => setSortBy("helpful")}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  sortBy === "helpful" ? sortActiveBtn : sortInactiveBtn
                }`}
              >
                Top Helpful
              </button>
              <button
                type="button"
                onClick={() => setSortBy("oldest")}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  sortBy === "oldest" ? sortActiveBtn : sortInactiveBtn
                }`}
              >
                Oldest
              </button>
            </div>
          </div>

          {/* Main Comment Composer Form */}
          <form onSubmit={handlePostComment} className="mt-2 space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Your Name (e.g. Abdullah)"
            className={`w-full sm:w-64 rounded-xl border px-3.5 py-2 text-xs font-medium focus:outline-none transition-all ${inputBg}`}
          />
          <span className={`text-[11px] hidden sm:inline ${subTextColor}`}>
            Posting publicly to {lessonTitle}
          </span>
        </div>

        <div className="relative">
          <textarea
            rows={3}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Share a question, solution, or insight about this lesson..."
            className={`w-full rounded-xl border p-3.5 text-xs focus:outline-none transition-all resize-y leading-relaxed ${inputBg}`}
          />
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className={`text-[11px] ${subTextColor}`}>
            Supports inline code with <code className={`px-1 py-0.5 rounded text-[10px] font-mono ${codeBg}`}>`backticks`</code>
          </span>
          <button
            type="submit"
            disabled={!commentText.trim()}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-2xs cursor-pointer ${
              isSepia
                ? "bg-amber-800 hover:bg-amber-900 text-white disabled:opacity-40"
                : "bg-[#0F172A] hover:bg-[#1E293B] text-white disabled:opacity-40 border border-[#0F172A]"
            }`}
          >
            <span className="material-symbols-outlined text-[15px] text-[#00D2B4]">send</span>
            <span>Post Comment</span>
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="mt-8 space-y-6">
        {sortedComments.length === 0 ? (
          <div className={`py-10 text-center text-xs ${subTextColor}`}>
            No comments yet. Be the first to start the discussion!
          </div>
        ) : (
          sortedComments.map((comment) => {
            const isReplying = activeReplyId === comment.id;
            return (
              <div
                key={comment.id}
                className={`group rounded-xl border p-4 sm:p-5 transition-all ${commentCardBg}`}
              >
                {/* Author row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br ${comment.avatarColor} text-[11px] font-bold text-white shadow-2xs shrink-0`}
                    >
                      {getInitials(comment.author)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold ${authorNameColor}`}>
                          {comment.author}
                        </span>
                        {comment.role ? (
                          <span
                            className={`inline-flex items-center rounded px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider ${
                              isMidnight
                                ? "bg-slate-800 text-slate-300 border border-slate-700"
                                : isSepia
                                  ? "bg-[#eedcb4] text-amber-900 border border-[#deb887]/60"
                                  : "bg-slate-100 text-slate-700 border border-slate-200"
                            }`}
                          >
                            {comment.role}
                          </span>
                        ) : null}
                      </div>
                      <span className={`text-[10px] ${subTextColor}`}>
                        {comment.createdAt}
                      </span>
                    </div>
                  </div>

                  {/* Upvote button */}
                  <button
                    type="button"
                    onClick={() => toggleUpvoteComment(comment.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-all cursor-pointer ${
                      comment.userUpvoted
                        ? isSepia
                          ? "bg-[#eedcb4] text-rose-800 border border-rose-300 font-bold"
                          : isMidnight
                            ? "bg-rose-950 text-rose-300 border border-rose-800 font-bold"
                            : "bg-rose-50 text-rose-700 border border-rose-200 font-bold"
                        : `${subTextColor} hover:${authorNameColor}`
                    }`}
                    title="Upvote comment"
                  >
                    <span
                      className={`material-symbols-outlined text-[15px] ${
                        comment.userUpvoted ? "text-rose-600" : ""
                      }`}
                      style={
                        comment.userUpvoted
                          ? { fontVariationSettings: "'FILL' 1" }
                          : undefined
                      }
                    >
                      favorite
                    </span>
                    <span>{comment.upvotes}</span>
                  </button>
                </div>

                {/* Comment content */}
                <div className={`mt-3 pl-11 text-xs leading-relaxed whitespace-pre-line ${bodyContentColor}`}>
                  {comment.content}
                </div>

                {/* Action Bar */}
                <div className="mt-3 pl-11 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveReplyId(isReplying ? null : comment.id);
                      setReplyText("");
                    }}
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold hover:underline cursor-pointer ${
                      isSepia ? "text-amber-800" : "text-slate-700 hover:text-[#0F172A]"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[14px] text-[#00D2B4]">
                      reply
                    </span>
                    <span>{isReplying ? "Cancel Reply" : "Reply"}</span>
                  </button>
                  {comment.replies && comment.replies.length > 0 ? (
                    <span className={`text-[11px] font-medium ${subTextColor}`}>
                      {comment.replies.length}{" "}
                      {comment.replies.length === 1 ? "reply" : "replies"}
                    </span>
                  ) : null}
                </div>

                {/* Reply Composer */}
                {isReplying ? (
                  <div className="mt-3 pl-11 space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={replyAuthor}
                        onChange={(e) => setReplyAuthor(e.target.value)}
                        placeholder="Your Name"
                        className={`w-40 rounded-lg border px-2.5 py-1 text-xs focus:outline-none ${inputBg}`}
                      />
                    </div>
                    <div className="flex items-start gap-2">
                      <textarea
                        rows={2}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write a reply..."
                        className={`flex-1 rounded-lg border p-2.5 text-xs focus:outline-none resize-y ${inputBg}`}
                      />
                      <button
                        type="button"
                        onClick={() => handlePostReply(comment.id)}
                        disabled={!replyText.trim()}
                        className={`rounded-lg px-3 py-2 text-xs font-bold transition-all cursor-pointer shrink-0 ${
                          isSepia
                            ? "bg-amber-800 hover:bg-amber-900 text-white disabled:opacity-40"
                            : "bg-[#0F172A] hover:bg-[#1E293B] text-white disabled:opacity-40 border border-[#0F172A]"
                        }`}
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* Nested Threaded Replies */}
                {comment.replies && comment.replies.length > 0 ? (
                  <div className={`mt-4 pl-11 space-y-3 border-l-2 ml-4 ${threadBorder}`}>
                    {comment.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className={`rounded-lg p-3.5 border ml-2 ${replyCardBg}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-full bg-linear-to-br ${reply.avatarColor} text-[9px] font-bold text-white shrink-0`}
                            >
                              {getInitials(reply.author)}
                            </div>
                            <span className={`text-xs font-bold ${authorNameColor}`}>
                              {reply.author}
                            </span>
                            {reply.role ? (
                              <span
                                className={`inline-flex items-center rounded px-1.5 py-0.2 text-[8px] font-bold uppercase tracking-wider ${
                                  isMidnight
                                    ? "bg-purple-950 text-purple-300"
                                    : isSepia
                                      ? "bg-[#eedcb4] text-amber-900"
                                      : "bg-purple-50 text-purple-700"
                                }`}
                              >
                                {reply.role}
                              </span>
                            ) : null}
                            <span className={`text-[10px] ${subTextColor}`}>
                              • {reply.createdAt}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleUpvoteReply(comment.id, reply.id)}
                            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition-all cursor-pointer ${
                              reply.userUpvoted
                                ? isSepia
                                  ? "bg-[#eedcb4] text-rose-800 font-bold"
                                  : isMidnight
                                    ? "bg-rose-950 text-rose-300 font-bold"
                                    : "bg-rose-50 text-rose-700 font-bold"
                                : `${subTextColor} hover:${authorNameColor}`
                            }`}
                          >
                            <span
                              className={`material-symbols-outlined text-[13px] ${
                                reply.userUpvoted ? "text-rose-600" : ""
                              }`}
                              style={
                                reply.userUpvoted
                                  ? { fontVariationSettings: "'FILL' 1" }
                                  : undefined
                              }
                            >
                              favorite
                            </span>
                            <span>{reply.upvotes}</span>
                          </button>
                        </div>
                        <div className={`mt-2 text-xs leading-relaxed whitespace-pre-line pl-8 ${bodyContentColor}`}>
                          {reply.content}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>
          </div>
        </div>
      </div>
    </section>
  );
}
