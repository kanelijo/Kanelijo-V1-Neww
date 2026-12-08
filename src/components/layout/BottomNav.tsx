"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Building2, Home, Plus, Search, User } from "lucide-react";

export default function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (window.scrollY === 0) {
        window.scrollTo(0, 1);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [pathname]);

  const hiddenPaths = [
    "/login",
    "/signup",
    "/complete-profile",
    "/verify-otp",
    "/dev-dashboard",
    "/dev",
  ];
  if (hiddenPaths.includes(pathname)) return null;

  const addHref = user
    ? user.role === "owner" || user.role === "referrer"
      ? "/list-room"
      : "/become-a-host"
    : "/login";

  const profileHref = user ? "/dashboard" : "/login";

  const getActive = () => {
    if (pathname === "/") return "home";
    if (
      pathname.startsWith("/rooms") ||
      pathname.startsWith("/libraries") ||
      pathname.startsWith("/shops") ||
      pathname.startsWith("/education")
    )
      return "explore";
    if (pathname.startsWith("/properties")) return "property";
    if (
      pathname.startsWith("/list-room") ||
      pathname.startsWith("/list-library") ||
      pathname.startsWith("/list-property") ||
      pathname.startsWith("/list-shop") ||
      pathname.startsWith("/list-education") ||
      pathname.startsWith("/quick-list")
    )
      return "add";
    if (
      pathname.startsWith("/dashboard") ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/signup")
    )
      return "profile";
    return "";
  };

  const activeTab = getActive();

  const tabs = [
    { key: "home", label: "Home", Icon: Home, href: "/" },
    { key: "explore", label: "Explore", Icon: Search, href: "/rooms" },
    { key: "add", label: "List", Icon: Plus, href: addHref },
    { key: "property", label: "Property", Icon: Building2, href: "/properties" },
    { key: "profile", label: "Profile", Icon: User, href: profileHref },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[var(--bg-glass)] backdrop-blur-2xl border-t border-[var(--border-subtle)] safe-area-bottom">
      <div className="flex items-stretch h-[60px]">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          const isAddButton = tab.key === "add";
          const Icon = tab.Icon;

          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
                isAddButton
                  ? ""
                  : isActive
                  ? "text-[#FF9F0A]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isAddButton ? (
                <>
                  <div
                    className="absolute -top-4 w-12 h-12 rounded-full bg-gradient-to-br from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] flex items-center justify-center shadow-[0_10px_28px_-10px_rgba(255,107,74,0.65)] border-[3px] border-[var(--bg-canvas)] active:scale-95 transition-transform"
                  >
                    <Plus className="h-5 w-5 text-white" strokeWidth={2.5} aria-hidden="true" />
                  </div>
                  <span className="absolute bottom-1 text-[10px] font-semibold text-[var(--text-secondary)]">
                    List
                  </span>
                </>
              ) : (
                <>
                  {isActive && (
                    <span className="w-1 h-1 rounded-full bg-[#FF9F0A] absolute top-1.5" />
                  )}
                  <Icon
                    className={`h-[18px] w-[18px] transition-transform ${
                      isActive ? "scale-110 text-[#FF9F0A]" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-[10px] ${
                      isActive
                        ? "font-semibold text-[#FF9F0A]"
                        : "font-medium text-[var(--text-secondary)]"
                    }`}
                  >
                    {tab.label}
                  </span>
                </>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
