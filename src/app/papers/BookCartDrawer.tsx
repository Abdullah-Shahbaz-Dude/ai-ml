"use client";

import React, { useState } from "react";
import { SeminalBook } from "@/lib/content/papersData";
import { BookCoverPreview } from "./BookCoverPreview";

export interface CartItem {
  book: SeminalBook;
  quantity: number;
}

interface BookCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (bookId: string, delta: number) => void;
  onRemoveItem: (bookId: string) => void;
  onClearCart: () => void;
}

export function BookCartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: BookCartDrawerProps) {
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "form" | "confirmed">("cart");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    city: "Lahore",
    notes: "",
  });

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.book.pricePKR * item.quantity,
    0
  );
  const shippingFee = items.length === 0 ? 0 : subtotal >= 3500 ? 0 : 200;
  const total = subtotal + shippingFee;

  // WhatsApp Order Link generator
  const generateWhatsAppUrl = () => {
    const phoneNum = "923120000000"; // Replaceable or general support
    const itemsText = items
      .map(
        (it) => `• ${it.book.title} (Qty: ${it.quantity}) - Rs. ${(it.book.pricePKR * it.quantity).toLocaleString()}`
      )
      .join("%0A");

    const message = `*Salam! Theory of Intelligence Books Order*%0A%0A*Items:*%0A${itemsText}%0A%0A*Subtotal:* Rs. ${subtotal.toLocaleString()}%0A*Shipping:* ${shippingFee === 0 ? "FREE" : `Rs. ${shippingFee}`}%0A*Total Order:* Rs. ${total.toLocaleString()}%0A%0A*Name:* ${encodeURIComponent(formData.name || "[Your Name]")}%0A*City:* ${encodeURIComponent(formData.city)}%0A*Address:* ${encodeURIComponent(formData.address || "[Your Address]")}%0A*Payment:* Cash on Delivery (COD)`;

    return `https://wa.me/${phoneNum}?text=${message}`;
  };

  const handleCodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      alert("Please fill in your name, phone number, and delivery address.");
      return;
    }
    setCheckoutStep("confirmed");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-[#0A0A0A] shadow-2xl flex flex-col justify-between border-l border-slate-200 dark:border-[#1F1F1F]">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 dark:border-[#1F1F1F] flex items-center justify-between bg-[#f7f9fb] dark:bg-[#0D0D0D]">
            <div className="flex items-center gap-2">
              <span className="text-xl">🇵🇰</span>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Pakistan Delivery Cart
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Cash on Delivery · All Pakistan
                </p>
              </div>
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

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {checkoutStep === "confirmed" ? (
              <div className="py-8 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 className="text-lg font-extrabold text-[#0F172A] dark:text-white">
                  Order Confirmed!
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-xs mx-auto">
                  Thank you, <span className="font-bold text-[#0F172A] dark:text-white">{formData.name}</span>. Your order will be dispatched to <span className="font-bold dark:text-white">{formData.city}</span> via courier within 2–4 business days with Cash on Delivery.
                </p>

                <div className="rounded-xl border border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#0D0D0D] p-4 text-left font-mono text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>Order Total (COD):</span>
                    <span className="font-bold text-[#0F172A] dark:text-white">Rs. {total.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>Phone:</span>
                    <span className="dark:text-slate-200">{formData.phone}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>Payment:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">Cash on Delivery</span>
                  </div>
                </div>

                <div className="pt-4 flex flex-col gap-2">
                  <a
                    href={generateWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-xs"
                  >
                    <span>Receive WhatsApp Tracking Update</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      onClearCart();
                      setCheckoutStep("cart");
                      onClose();
                    }}
                    className="rounded-xl border border-slate-200 dark:border-[#1F1F1F] bg-white dark:bg-[#121212] px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1A1A1A]"
                  >
                    Continue Browsing Vault
                  </button>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="text-4xl text-slate-300 dark:text-slate-600">📚</div>
                <h4 className="text-sm font-bold text-[#0F172A] dark:text-white">
                  Your cart is currently empty
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                  Browse the seminal AI textbooks catalog and add physical editions for doorstep delivery anywhere in Pakistan.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#00A890] dark:text-[#00D2B4] hover:underline pt-2 cursor-pointer"
                >
                  <span>Explore Seminal Books</span>
                  <span>→</span>
                </button>
              </div>
            ) : checkoutStep === "cart" ? (
              <>
                {/* Free Shipping Progress */}
                <div className="rounded-xl border border-teal-200/80 bg-teal-50/60 dark:border-[#1F1F1F] dark:bg-[#0D0D0D] p-3 text-xs text-[#0F766E] dark:text-[#00D2B4]">
                  {subtotal >= 3500 ? (
                    <div className="flex items-center gap-2 font-bold">
                      <span>🎉</span>
                      <span>You have unlocked FREE delivery across Pakistan!</span>
                    </div>
                  ) : (
                    <div>
                      Add <span className="font-bold">Rs. {(3500 - subtotal).toLocaleString()}</span> more for <span className="font-bold">FREE shipping</span> anywhere in Pakistan.
                    </div>
                  )}
                </div>

                {/* Items List */}
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.book.id}
                      className="flex items-start gap-3.5 p-3 rounded-xl border border-slate-200/80 dark:border-[#1F1F1F] bg-white dark:bg-[#0D0D0D] hover:border-slate-300 dark:hover:border-[#333333] transition-colors shadow-2xs"
                    >
                      <BookCoverPreview book={item.book} size="sm" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-[#0F172A] dark:text-white leading-snug truncate">
                          {item.book.title}
                        </h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {item.book.author}
                        </p>
                        <div className="text-xs font-mono font-bold text-[#0F172A] dark:text-[#00D2B4] mt-2">
                          Rs. {item.book.pricePKR.toLocaleString()}
                        </div>

                        {/* Quantity and Remove */}
                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100 dark:border-[#1F1F1F]">
                          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-[#1F1F1F] bg-slate-50 dark:bg-[#141414] p-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.book.id, -1)}
                              className="px-2 py-0.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-[#222222] dark:hover:text-white rounded cursor-pointer"
                            >
                              -
                            </button>
                            <span className="px-2 text-xs font-mono font-bold text-slate-800 dark:text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.book.id, 1)}
                              className="px-2 py-0.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-[#222222] dark:hover:text-white rounded cursor-pointer"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.book.id)}
                            className="text-[11px] text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              /* Checkout Form Step */
              <form onSubmit={handleCodSubmit} className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#1F1F1F]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Doorstep Delivery Details
                  </h4>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep("cart")}
                    className="text-xs text-[#00A890] dark:text-[#00D2B4] hover:underline"
                  >
                    ← Edit Items
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Abdullah Shahbaz"
                    className="w-full rounded-xl border border-slate-300 dark:border-[#1F1F1F] bg-white dark:bg-[#121212] px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:border-[#00D2B4] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0300-1234567"
                    className="w-full rounded-xl border border-slate-300 dark:border-[#1F1F1F] bg-white dark:bg-[#121212] px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:border-[#00D2B4] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    City *
                  </label>
                  <select
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 dark:border-[#1F1F1F] px-3 py-2 text-xs text-slate-900 dark:text-white focus:border-[#00D2B4] focus:outline-none bg-white dark:bg-[#121212]"
                  >
                    <option value="Lahore">Lahore</option>
                    <option value="Karachi">Karachi</option>
                    <option value="Islamabad">Islamabad</option>
                    <option value="Rawalpindi">Rawalpindi</option>
                    <option value="Faisalabad">Faisalabad</option>
                    <option value="Multan">Multan</option>
                    <option value="Peshawar">Peshawar</option>
                    <option value="Quetta">Quetta</option>
                    <option value="Sialkot">Sialkot</option>
                    <option value="Gujranwala">Gujranwala</option>
                    <option value="Other">Other City</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Complete Street Address *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="House / Flat #, Street name, Sector / Area"
                    className="w-full rounded-xl border border-slate-300 dark:border-[#1F1F1F] bg-white dark:bg-[#121212] px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:border-[#00D2B4] focus:outline-none"
                  />
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-[#0D0D0D] border border-slate-200 dark:border-[#1F1F1F] p-3 text-xs space-y-1">
                  <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <span>💵</span>
                    <span>Payment Method: Cash on Delivery (COD)</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Pay in cash when courier delivers the package to your doorstep.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#0F172A] py-3 text-xs font-bold text-white hover:bg-slate-800 dark:bg-[#161616] dark:border dark:border-[#262626] dark:hover:bg-[#202020] transition shadow-xs cursor-pointer"
                >
                  Confirm Cash on Delivery Order (Rs. {total.toLocaleString()})
                </button>
              </form>
            )}
          </div>

          {/* Footer Checkout Summary */}
          {items.length > 0 && checkoutStep === "cart" && (
            <div className="p-6 border-t border-slate-200 dark:border-[#1F1F1F] bg-[#f7f9fb] dark:bg-[#0D0D0D] space-y-3">
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Subtotal:</span>
                  <span className="font-bold text-slate-800 dark:text-white">
                    Rs. {subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Courier Delivery:</span>
                  <span>
                    {shippingFee === 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">FREE</span>
                    ) : (
                      `Rs. ${shippingFee}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#0F172A] dark:text-white pt-2 border-t border-slate-200 dark:border-[#1F1F1F]">
                  <span>Total (COD):</span>
                  <span>Rs. {total.toLocaleString()}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCheckoutStep("form")}
                  className="w-full rounded-xl bg-[#0F172A] py-3 text-xs font-bold text-white hover:bg-slate-800 dark:bg-[#161616] dark:border dark:border-[#262626] dark:hover:bg-[#202020] transition shadow-xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Proceed to Doorstep Delivery</span>
                  <span className="text-[#00D2B4]">→</span>
                </button>

                <a
                  href={generateWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-xs flex items-center justify-center gap-2"
                >
                  <span>1-Click Order via WhatsApp</span>
                  <span>💬</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
