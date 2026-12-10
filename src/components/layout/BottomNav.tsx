"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Building2, Compass, Plus, Search, User } from "lucide-react";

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
    : "/quick-list";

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
    { key: "home", label: "Discover", Icon: Compass, href: "/" },
    { key: "explore", label: "Rooms", Icon: Search, href: "/rooms" },
    { key: "add", label: "List", Icon: Plus, href: addHref },
    { key: "property", label: "Properties", Icon: Building2, href: "/properties" },
    { key: "profile", label: "Saved", Icon: User, href: profileHref },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-subtle)] safe-area-bottom">
      <div className="flex items-stretch h-[58px]">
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
                  ? "text-[#B24B2B]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isAddButton ? (
                <>
                  <div className="w-9 h-9 rounded-full bg-[#B24B2B] text-white flex items-center justify-center shadow-sm active:scale-95 transition-transform">
                    <Plus className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                  </div>
                  <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                    List
                  </span>
                </>
              ) : (
                <>
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span className={`text-[10px] ${isActive ? "font-semibold text-[#B24B2B]" : "font-medium"}`}>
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
