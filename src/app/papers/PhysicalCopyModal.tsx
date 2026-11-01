"use client";

import React, { useState } from "react";
import { SeminalBook } from "@/lib/content/papersData";
import { BookCoverPreview } from "./BookCoverPreview";

interface PhysicalCopyModalProps {
  book: SeminalBook | null;
  onClose: () => void;
  onAddToCart: (book: SeminalBook) => void;
}

export function PhysicalCopyModal({
  book,
  onClose,
  onAddToCart,
}: PhysicalCopyModalProps) {
  const [destination, setDestination] = useState<"PK" | "GLOBAL">("PK");

  if (!book) return null;

  const generateWhatsAppUrl = () => {
    const phoneNum = "923120000000";
    const message = `*Salam! Theory of Intelligence Books*%0A%0AI would like to order a physical copy of:*%0A• *${book.title}* by ${book.author}%0A• Price: Rs. ${book.pricePKR.toLocaleString()}%0A• Payment: Cash on Delivery (COD)%0A%0APlease let me know delivery details.`;
    return `https://wa.me/${phoneNum}?text=${message}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white dark:bg-[#0A0A0A] shadow-2xl border border-slate-200 dark:border-[#1F1F1F] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1F1F1F] bg-[#f7f9fb] dark:bg-[#0D0D0D] px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">📖</span>
            <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">
              Get Physical Edition
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#1A1A1A] transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Book Preview Strip */}
        <div className="p-6 border-b border-slate-100 dark:border-[#1F1F1F] bg-white dark:bg-[#0A0A0A]">
          <div className="flex items-start gap-4">
            <BookCoverPreview book={book} size="sm" />
            <div className="flex-1 min-w-0">
              <span className="inline-block rounded-md bg-slate-100 dark:bg-[#161616] dark:border dark:border-[#222222] px-2 py-0.5 text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300 mb-1">
                {book.year} · {book.pages} PAGES · {book.level}
              </span>
              <h4 className="text-base font-bold text-[#0F172A] dark:text-white leading-snug">
                {book.title}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                By {book.author}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-2 line-clamp-2">
                {book.summary}
              </p>
            </div>
          </div>
        </div>

        {/* Location Selector Tabs */}
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Select Delivery Destination:
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#141414] border border-slate-200 dark:border-[#1F1F1F]">
              <button
                type="button"
                onClick={() => setDestination("PK")}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
                  destination === "PK"
                    ? "bg-white text-[#0F172A] shadow-xs dark:bg-[#222222] dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <span>🇵🇰</span>
                <span>Pakistan Delivery</span>
              </button>
              <button
                type="button"
                onClick={() => setDestination("GLOBAL")}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition-all cursor-pointer ${
                  destination === "GLOBAL"
                    ? "bg-white text-[#0F172A] shadow-xs dark:bg-[#222222] dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <span>🌍</span>
                <span>Abroad / Global</span>
              </button>
            </div>
          </div>

          {/* Pakistan Details */}
          {destination === "PK" ? (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="rounded-2xl border border-teal-200/80 bg-teal-50/40 dark:border-[#1F1F1F] dark:bg-[#0D0D0D] p-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Physical Edition (Pakistan):
                  </span>
                  <div className="text-xl font-extrabold text-[#0F172A] dark:text-white font-mono">
                    Rs. {book.pricePKR.toLocaleString()}
                  </div>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 border-t border-teal-100 dark:border-[#1F1F1F] pt-3">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>High-quality softcover/hardback library binding</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>Doorstep delivery across Pakistan (2–4 business days)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span className="font-semibold text-emerald-400">Cash on Delivery (COD) available</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => onAddToCart(book)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] py-3 text-xs font-bold text-white hover:bg-slate-800 dark:bg-[#161616] dark:border dark:border-[#262626] dark:hover:bg-[#202020] transition shadow-xs cursor-pointer"
                >
                  <span>Add to Delivery Cart</span>
                  <span className="text-[#00D2B4]">+</span>
                </button>

                <a
                  href={generateWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-xs"
                >
                  <span>1-Click Order via WhatsApp</span>
                  <span>💬</span>
                </a>
              </div>
            </div>
          ) : (
            /* Abroad / International Details */
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 dark:border-[#1F1F1F] dark:bg-[#0D0D0D] p-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    Official Publisher Edition:
                  </span>
                  <div className="text-xl font-extrabold text-[#0F172A] dark:text-white font-mono">
                    ~${book.priceUSD} USD
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  Available in hardcover and paperback with worldwide shipping through Amazon Global.
                </p>
              </div>

              <div className="pt-2">
                <a
                  href={book.amazonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] py-3 text-xs font-bold text-white hover:bg-slate-800 dark:bg-[#161616] dark:border dark:border-[#262626] dark:hover:bg-[#202020] transition shadow-xs"
                >
                  <span>Purchase on Amazon</span>
                  <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                </a>
              </div>
            </div>
          )}

          {/* Official Free PDF Reader Fallback */}
          {book.isFreeOnline && (
            <div className="pt-2 border-t border-slate-100 dark:border-[#1F1F1F] text-center">
              <span className="text-xs text-slate-500 dark:text-slate-400">Don't need a physical copy? </span>
              <a
                href={book.readUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#00A890] dark:text-[#00D2B4] hover:underline"
              >
                Read Official Online Edition for Free ↗
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
