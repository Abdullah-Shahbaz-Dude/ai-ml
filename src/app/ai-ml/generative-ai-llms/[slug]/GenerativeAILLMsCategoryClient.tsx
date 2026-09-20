"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

interface Category {
  slug: string;
  title: string;
  description: string;
  topics: string[];
  color: string;
}

interface Chapter {
  title: string;
  description: string;
  slug: string;
}

interface Props {
  category: Category;
  categories: Category[];
  chapters: Chapter[];
  currentSlug: string;
}

export default function GenerativeAILLMsCategoryClient({
  category,
  categories,
  chapters,
  currentSlug,
}: Props) {
  const searchParams = useSearchParams();
  const topicParam = searchParams.get("topic");

  const [isScrolled, setIsScrolled] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState(() => {
    // Find the chapter index from URL parameter
    if (topicParam) {
      const chapterIndex = chapters.findIndex(
        (chapter) => chapter.title === topicParam,
      );
      return chapterIndex !== -1 ? chapterIndex : 0;
    }
    return 0;
  });
  const [contentsOpen, setContentsOpen] = useState(true);
  const [hideMainNav, setHideMainNav] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 50);

      // Hide main nav when scrolling down past 100px
      if (currentScrollY > 100) {
        setHideMainNav(true);
      } else {
        setHideMainNav(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Hide/show main navigation based on scroll and make it fixed
  useEffect(() => {
    const mainNav =
      document.querySelector("header") ||
      document.querySelector("nav") ||
      document.querySelector('[role="banner"]');
    const body = document.body;
    const html = document.documentElement;

    if (mainNav) {
      // Store original styles
      const originalPosition = mainNav.style.position;
      const originalTop = mainNav.style.top;
      const originalZIndex = mainNav.style.zIndex;
      const originalTransform = mainNav.style.transform;
      const originalTransition = mainNav.style.transition;
      const originalWidth = mainNav.style.width;
      const originalMargin = mainNav.style.margin;
      const originalPadding = mainNav.style.padding;

      // Store body/html original styles
      const originalBodyMargin = body.style.marginTop;
      const originalHtmlMargin = html.style.marginTop;

      // Remove any top margins/padding that might cause gaps
      body.style.marginTop = "0";
      html.style.marginTop = "0";

      // Make main nav fixed and positioned correctly
      mainNav.style.position = "fixed";
      mainNav.style.top = "0";
      mainNav.style.left = "0";
      mainNav.style.right = "0";
      mainNav.style.width = "100%";
      mainNav.style.zIndex = "50";
      mainNav.style.margin = "0";

      if (hideMainNav) {
        mainNav.style.transform = "translateY(-100%)";
        mainNav.style.transition = "transform 0.3s ease-in-out";
      } else {
        mainNav.style.transform = "translateY(0)";
        mainNav.style.transition = "transform 0.3s ease-in-out";
      }

      // Cleanup function to restore original styles when component unmounts
      return () => {
        if (mainNav) {
          mainNav.style.position = originalPosition;
          mainNav.style.top = originalTop;
          mainNav.style.zIndex = originalZIndex;
          mainNav.style.transform = originalTransform;
          mainNav.style.transition = originalTransition;
          mainNav.style.width = originalWidth;
          mainNav.style.margin = originalMargin;
          mainNav.style.padding = originalPadding;
        }
        body.style.marginTop = originalBodyMargin;
        html.style.marginTop = originalHtmlMargin;
      };
    }
  }, [hideMainNav]);

  return (
    <div className="min-h-screen" style={{ marginTop: "0", paddingTop: "0" }}>
      {/* Add space for main nav */}
      <div className="h-24 w-full"></div>

      {/* Generative AI & LLMs Categories Navigation - Full width, positioned directly below main nav */}
      <div
        className={`fixed left-0 right-0 w-full z-40 bg-white border-b border-slate-200 ${
          isScrolled ? "shadow-sm " : ""
        }`}
        style={{
          top: hideMainNav ? "0px" : "96px", // 88px spacing to prevent overlap
          marginTop: "0",
          paddingTop: "10px",
          transition: "top 0.3s ease-in-out",
        }}
      >
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12">
            <button
              type="button"
              onClick={() => setContentsOpen((o) => !o)}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                contentsOpen
                  ? "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
              aria-expanded={contentsOpen}
              aria-label="Toggle contents list"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
              {contentsOpen ? "Hide" : "Contents"}
            </button>
            <div className="flex items-center space-x-6">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/learn/generative-ai-llms/${cat.slug}`}
                  className={`text-sm font-medium transition-colors ${
                    cat.slug === currentSlug
                      ? "text-emerald-600 border-b-2 border-emerald-600"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {cat.title}
                </Link>
              ))}
            </div>
            <div></div>
          </div>
        </div>
      </div>

      {/* Add space for fixed GenAI nav */}
      <div className="h-12"></div>

      {/* Contents Sidebar - Fixed to left edge of screen */}
      {contentsOpen && (
        <aside
          className="fixed left-0 w-48 bg-slate-50 border-r border-slate-200 p-3 shadow-sm z-30"
          style={{
            top: hideMainNav ? "48px" : "144px",
            height: hideMainNav ? "calc(100vh - 48px)" : "calc(100vh - 144px)",
          }}
        >
          <div className="mb-3">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Contents
            </p>
          </div>
          <nav className="space-y-1 overflow-y-auto">
            {chapters.map((chapter, index) => (
              <button
                key={index}
                onClick={() => setSelectedChapter(index)}
                className={`w-full text-left rounded-md px-3 py-2 text-sm transition-colors ${
                  selectedChapter === index
                    ? "bg-emerald-100 text-emerald-700 font-medium"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {chapter.title}
              </button>
            ))}
          </nav>
        </aside>
      )}

      {/* Main Content - Always centered regardless of sidebar */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center space-x-2 text-sm font-medium uppercase tracking-wider text-emerald-600 mb-6">
          <Link
            href="/learn"
            className="hover:text-emerald-800 transition-colors"
          >
            Learn
          </Link>
          <span>/</span>
          <Link
            href="/learn/generative-ai-llms"
            className="hover:text-emerald-800 transition-colors"
          >
            Generative AI & LLMs
          </Link>
          <span>/</span>
          <span className="text-emerald-600">{category.title}</span>
        </nav>

        <article className="prose prose-slate max-w-none">
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-4">
                {chapters[selectedChapter]?.title}
              </h1>
              <div className="space-y-4">
                <p className="text-slate-700">
                  {chapters[selectedChapter]?.description}
                </p>

                <div>
                  <h2 className="text-xl font-semibold text-slate-900 mb-3">
                    Overview
                  </h2>
                  <p className="text-slate-700 mb-3">
                    This section covers{" "}
                    {chapters[selectedChapter]?.title.toLowerCase()} in{" "}
                    {category.title.toLowerCase()}. Learn cutting-edge
                    techniques used in 2026 generative AI systems and large
                    language model applications.
                  </p>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-sm text-slate-100">
                      <code>{`# ${chapters[selectedChapter]?.title} - 2026 Implementation
import openai
from transformers import AutoTokenizer, AutoModelForCausalLM
from langchain import LLMChain, PromptTemplate
import torch

# Modern LLM and generative AI techniques
# Content will be added with practical examples`}</code>
                    </pre>
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-slate-900 mb-3">
                    Key Concepts
                  </h2>
                  <p className="text-slate-700 mb-3">
                    Essential concepts for modern generative AI:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-slate-700 mb-3">
                    <li>
                      <strong>Model Architecture</strong>: Transformer variants,
                      attention mechanisms, and scaling laws
                    </li>
                    <li>
                      <strong>Training Strategies</strong>: Pre-training,
                      fine-tuning, and alignment techniques
                    </li>
                    <li>
                      <strong>Prompt Engineering</strong>: Advanced prompting,
                      in-context learning, and tool integration
                    </li>
                    <li>
                      <strong>Production Systems</strong>: Deployment,
                      optimization, and real-world applications
                    </li>
                  </ul>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-sm text-slate-100">
                      <code>{`# Practical implementation examples
# Modern frameworks and techniques for 2026
# Step-by-step tutorials coming soon`}</code>
                    </pre>
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-slate-900 mb-3">
                    Practical Applications
                  </h2>
                  <ul className="list-disc list-inside space-y-1 text-slate-700 mb-3">
                    <li>Build production-ready LLM applications</li>
                    <li>Implement advanced prompt engineering techniques</li>
                    <li>Fine-tune models for specific domains</li>
                    <li>Deploy scalable generative AI systems</li>
                  </ul>
                  <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                    <pre className="text-sm text-slate-100">
                      <code>{`# Real-world project examples
# Industry best practices
# Comprehensive tutorials coming soon`}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
