"use client";

import Link from "next/link";
import { Users } from "lucide-react";
import { KanelijoLogo } from "@/components/ui/KanelijoLogo";

export default function Footer() {
  return (
    <footer className="bg-[var(--bg-canvas)] text-[var(--text-primary)] mt-auto pt-14 pb-12 border-t border-[var(--border-subtle)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top Section */}
        <div className="mb-10">
          {/* Brand Row */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 pb-10 border-b border-[var(--border-subtle)]">
            <div className="flex-1 min-w-0">
              <Link href="/" className="inline-flex items-center mb-3">
                <KanelijoLogo size="sm" />
              </Link>
              <p className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed max-w-md">
                Starting with zero-brokerage room finding, Kanelijo has expanded into Real Estate &amp; Properties, Verified Stay, Personal Financing, and Student Services across India.
              </p>
            </div>

            {/* Social Pills */}
            <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
              <a
                href="https://youtube.com/@kanelijo?si=7RLFus1GKYQcwMvY"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-all text-xs font-medium border border-[var(--border-subtle)] shadow-2xs whitespace-nowrap"
              >
                <i className="fa-brands fa-youtube text-[#FF375F] text-sm" />
                <span>YouTube</span>
              </a>
              <a
                href="https://www.instagram.com/kanelijo?igsh=NGRiMGFhMjE4cDNy"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-all text-xs font-medium border border-[var(--border-subtle)] shadow-2xs whitespace-nowrap"
              >
                <i className="fa-brands fa-instagram text-[#AF52DE] text-sm" />
                <span>Instagram</span>
              </a>
              <a
                href="https://wa.me/919179960232"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-all text-xs font-medium border border-[var(--border-subtle)] shadow-2xs whitespace-nowrap"
              >
                <i className="fa-brands fa-whatsapp text-[#30D158] text-sm" />
                <span>WhatsApp</span>
              </a>
              <Link
                href="/communities"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1D1D1F] text-[#F5F5F7] hover:bg-[#2C2C30] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] dark:hover:bg-white transition-all text-xs font-medium shadow-2xs whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5 text-[#FF9F0A]" aria-hidden="true" />
                <span>Communities</span>
              </Link>
            </div>
          </div>

          {/* 4 Link Blocks */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8">
            {/* Block 1: Properties & Stays */}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4">
                Properties &amp; Stays
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/rooms"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Find Rooms
                  </Link>
                </li>
                <li>
                  <Link
                    href="/list-room"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    List Room Free
                  </Link>
                </li>
                <li>
                  <Link
                    href="/properties"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Properties
                  </Link>
                </li>
                <li>
                  <Link
                    href="/list-property"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    List Properties
                  </Link>
                </li>
              </ul>
            </div>

            {/* Block 2: Students */}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4">
                Students
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/education"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Education
                  </Link>
                </li>
                <li>
                  <Link
                    href="/referral"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Referral Program
                  </Link>
                </li>
                <li>
                  <Link
                    href="/coming-soon"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Kanelijo Learns
                  </Link>
                </li>
              </ul>
            </div>

            {/* Block 3: Financing & Partners */}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4">
                Financing &amp; Partners
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/about"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    About Kanelijo
                  </Link>
                </li>
                <li>
                  <Link
                    href="/join"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Join Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Blogs
                  </Link>
                </li>
              </ul>
            </div>

            {/* Block 4: Contact & Legal (Unified Single Block) */}
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4">
                Contact &amp; Legal
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/contact"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Contact Support
                  </Link>
                </li>
                <li>
                  <Link
                    href="/help"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Help &amp; FAQs
                  </Link>
                </li>
                <li>
                  <Link
                    href="/trust-and-safety"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Trust &amp; Verification
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    href="/refund-policy"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/shipping-policy"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm font-medium"
                  >
                    Shipping &amp; Service Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[var(--border-subtle)] pt-8 mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <p className="font-medium tabular-nums">
            © {new Date().getFullYear()} Kanelijo. All rights reserved.
          </p>

          <p className="font-medium">
            Real Estate · Stay · Personal Financing ·{" "}
            <span className="mango-text-gradient font-semibold">
              #kanelijocommunity
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
