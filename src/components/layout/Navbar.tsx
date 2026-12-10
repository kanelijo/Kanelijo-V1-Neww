"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import dynamic from "next/dynamic";
import { KanelijoLogo } from "@/components/ui/KanelijoLogo";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/utils";

const NotificationBell = dynamic(() => import("./NotificationBell"), {
  ssr: false,
});

const NAV_LINKS = [
  { href: "/rooms", label: "Rooms", match: (p: string) => p === "/rooms" || p.startsWith("/rooms/") },
  { href: "/properties", label: "Properties", match: (p: string) => p === "/properties" || p.startsWith("/properties/") },
  { href: "/libraries", label: "Libraries", match: (p: string) => p === "/libraries" || p.startsWith("/libraries/") },
  { href: "/education", label: "Students", match: (p: string) => p === "/education" || p.startsWith("/education/") },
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
    ? "/quick-list"
    : user.role === "owner" || user.role === "referrer"
    ? "/list-room"
    : "/become-a-host";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full pt-[env(safe-area-inset-top,0px)]">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="py-1 pr-2 transition-opacity hover:opacity-80 shrink-0"
            aria-label="Kanelijo home"
          >
            <KanelijoLogo size="sm" />
          </Link>

          {/* Clean Borderless Text Nav */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_LINKS.map((item) => {
              const isActive = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  prefetch={true}
                  href={item.href}
                  className={cn(
                    "whitespace-nowrap text-sm font-medium transition-colors",
                    isActive
                      ? "text-[#B24B2B] font-semibold"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Simple Right Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle variant="compact" className="hidden sm:inline-flex" />

            {!loading && user ? (
              <>
                <NotificationBell userId={user.id} />
                <Link
                  href="/dashboard"
                  className="hidden md:inline-flex h-9 items-center px-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  Dashboard
                </Link>
              </>
            ) : (
              <Link
                href="/login"
                className="hidden md:inline-flex h-9 items-center px-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Sign in
              </Link>
            )}

            <Link
              href={listHref}
              className="hidden md:inline-flex h-9 items-center justify-center rounded-full bg-[#1A1A1A] dark:bg-[#F5F4F0] px-4 text-sm font-medium text-white dark:text-[#121210] hover:opacity-90 transition-opacity"
            >
              List a space
            </Link>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] md:hidden transition-colors"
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

      {/* Minimal Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 md:hidden shadow-sm">
          <div className="flex flex-col space-y-1 mb-4">
            {NAV_LINKS.map((item) => {
              const isActive = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-medium",
                    isActive
                      ? "bg-[#F8EAE3] text-[#A84928] font-semibold"
                      : "text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/referral"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
            >
              Referrals
            </Link>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              {!loading && user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="inline-flex h-9 items-center px-4 rounded-full border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)]"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="inline-flex h-9 items-center px-4 rounded-full border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)]"
                >
                  Sign in
                </Link>
              )}
              <Link
                href={listHref}
                onClick={() => setIsMobileMenuOpen(false)}
                className="inline-flex h-9 items-center px-4 rounded-full bg-[#1A1A1A] dark:bg-[#F5F4F0] text-white dark:text-[#121210] text-sm font-medium"
              >
                List a space
              </Link>
            </div>
            <ThemeToggle variant="compact" />
          </div>
        </div>
      )}
    </header>
  );
}
