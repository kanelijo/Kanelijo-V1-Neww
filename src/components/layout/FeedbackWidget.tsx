"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import { CheckCircle2, MessageSquare, Sparkles, X } from "lucide-react";

const types = [
  { value: "bug", emoji: "🐛", label: "Bug Report" },
  { value: "feature", emoji: "✨", label: "Feature Request" },
  { value: "general", emoji: "💬", label: "General Feedback" },
];

export default function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState("general");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");
  const [isNearFooter, setIsNearFooter] = useState(false);
  const footerRef = useRef<Element | null>(null);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    footerRef.current = footer;

    const observer = new IntersectionObserver(
      ([entry]) => setIsNearFooter(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const handleClose = () => {
    if (isSubmitting) return;
    setIsOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError("Please write your feedback.");
      return;
    }
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase.from("feedback").insert({
        type,
        message: message.trim(),
        email: email.trim(),
      });
      if (dbError) throw dbError;
      setIsSuccess(true);
      setMessage("");
      setEmail("");
      setType("general");
      setTimeout(() => {
        setIsOpen(false);
        setIsSuccess(false);
      }, 2500);
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isNearFooter) return null;

  return (
    <div className="fixed bottom-[76px] md:bottom-6 right-4 sm:right-6 z-[500] flex flex-col items-end gap-3 feedback-widget-container transition-all duration-300">
      {isOpen && (
        <div className="bg-[var(--bg-surface)] rounded-[24px] shadow-[var(--shadow-glass)] border border-[var(--border-subtle)] w-[calc(100vw-2rem)] sm:w-80 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] px-5 py-4 flex items-center justify-between">
            <div>
              <p className="text-white font-semibold text-sm tracking-[-0.01em] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Share Feedback
              </p>
              <p className="text-white/80 text-xs font-medium">
                Your input shapes Kanelijo
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close feedback panel"
              className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-5">
            {isSuccess ? (
              <div className="text-center py-6">
                <div className="w-12 h-12 bg-[#30D158]/15 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="h-6 w-6 text-[#30D158]" aria-hidden="true" />
                </div>
                <p className="font-semibold text-[var(--text-primary)]">
                  Thanks a lot!
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  We genuinely read every single submission.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2 block">
                    Type
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {types.map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setType(t.value)}
                        className={`flex flex-col items-center p-2 rounded-xl border text-xs font-medium transition-all ${
                          type === t.value
                            ? "border-[#FF9F0A] bg-[#FF9F0A]/10 text-[#FF9F0A]"
                            : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <span className="text-base leading-none mb-1">{t.emoji}</span>
                        <span className="text-center leading-tight text-[11px]">
                          {t.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5 block">
                    Message <span className="text-[#FF375F]">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what's on your mind..."
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#FF9F0A] transition-colors resize-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5 block">
                    Your Email <span className="text-[#FF375F]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#FF9F0A] transition-colors"
                  />
                </div>

                {error && (
                  <p className="text-[#FF375F] text-xs font-medium">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white font-semibold rounded-full py-2.5 text-sm flex items-center justify-center gap-2 hover:brightness-105 shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] transition-all disabled:opacity-60"
                >
                  {isSubmitting ? "Sending..." : "Send Feedback"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={
          isOpen
            ? handleClose
            : () => {
                setIsOpen(true);
                setIsSuccess(false);
                setError("");
              }
        }
        aria-label="Give feedback"
        className={`group flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold transition-all active:scale-95 ${
          isOpen
            ? "bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#0B0B0F]"
            : "bg-gradient-to-r from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] text-white shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] hover:brightness-105"
        }`}
      >
        {isOpen ? (
          <>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Close</span>
          </>
        ) : (
          <>
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Feedback</span>
          </>
        )}
      </button>
    </div>
  );
}
