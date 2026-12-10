"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { KanelijoLogo } from "@/components/ui/KanelijoLogo";
import { PillLink } from "@/components/ui/PillButton";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/utils";

const NotificationBell = dynamic(() => import("./NotificationBell"), {
  ssr: false,
});

const NAV_LINKS = [
  { href: "/rooms", label: "Find Rooms", match: (p: string) => p === "/rooms" || p.startsWith("/rooms/") },
  { href: "/properties", label: "Properties", match: (p: string) => p === "/properties" || p.startsWith("/properties/") },
  { href: "/education", label: "Education", match: (p: string) => p === "/education" || p.startsWith("/education/") },
  { href: "/contact", label: "Contact", match: (p: string) => p === "/contact" },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  if (
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/complete-profile" ||
    pathname === "/blog" ||
    pathname.startsWith("/blog/") ||
    pathname.startsWith("/dev")
  ) {
    return null;
  }

  const listHref = !user
    ? "/signup"
    : user.role === "owner" || user.role === "referrer"
    ? "/list-room"
    : "/become-a-host";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full pt-[env(safe-area-inset-top,0px)]">
      {/* Frosted glass navbar matching Mango / Apple aesthetic */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-2xl supports-[backdrop-filter]:bg-[var(--bg-glass)] transition-colors">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand Logo */}
          <Link
            href="/"
            className="rounded-full py-1 pr-2 transition-opacity hover:opacity-85 shrink-0"
            aria-label="Kanelijo home"
          >
            <KanelijoLogo size="sm" />
          </Link>

          {/* Desktop Center Pill Strip */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1.5"
          >
            {NAV_LINKS.map((item) => {
              const isActive = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  prefetch={true}
                  href={item.href}
                  className={cn(
                    "whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium tracking-[-0.01em] transition-colors",
                    isActive
                      ? "bg-[#1D1D1F] text-[#F5F5F7] shadow-sm dark:bg-[#F5F5F7] dark:text-[#0B0B0F]"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle variant="compact" className="hidden sm:inline-flex" />

            {!loading && user ? (
              <>
                <NotificationBell userId={user.id} />
                <PillLink
                  href="/dashboard"
                  variant="ghost"
                  size="sm"
                  className="hidden md:inline-flex"
                >
                  Dashboard
                </PillLink>
                <PillLink
                  href="/referral"
                  variant="ghost"
                  size="sm"
                  className="hidden lg:inline-flex"
                >
                  Referral
                </PillLink>
              </>
            ) : (
              <>
                <PillLink
                  href="/login"
                  variant="ghost"
                  size="sm"
                  className="hidden md:inline-flex"
                >
                  Sign In
                </PillLink>
                <PillLink
                  href="/quick-list"
                  variant="glass"
                  size="sm"
                  className="hidden lg:inline-flex"
                >
                  Quick List
                </PillLink>
              </>
            )}

            <PillLink
              href={listHref}
              variant="mango"
              size="sm"
              className="hidden md:inline-flex h-9 px-4 text-xs"
            >
              <span>{!user ? "Get Started" : "List Room"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </PillLink>

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 text-[var(--text-primary)] md:hidden transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Animated Mobile Pill Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 py-4 backdrop-blur-2xl md:hidden shadow-[var(--shadow-glass)]"
          >
            <div className="flex flex-wrap gap-2 mb-4">
              {NAV_LINKS.map((item) => {
                const isActive = item.match(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "inline-flex min-h-[38px] items-center rounded-full px-4 text-xs font-medium",
                      isActive
                        ? "bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F]"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/referral"
                onClick={() => setIsMobileMenuOpen(false)}
                className="inline-flex min-h-[38px] items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-xs font-medium text-[var(--text-primary)]"
              >
                Referral Program
              </Link>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                {!loading && user ? (
                  <PillLink
                    href="/dashboard"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Dashboard
                  </PillLink>
                ) : (
                  <PillLink
                    href="/login"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Sign In
                  </PillLink>
                )}
                <PillLink
                  href={listHref}
                  variant="mango"
                  size="sm"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {!user ? "Sign Up Free" : "List Room"}
                </PillLink>
              </div>
              <ThemeToggle variant="compact" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
