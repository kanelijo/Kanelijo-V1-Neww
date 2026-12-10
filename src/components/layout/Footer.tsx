"use client";

import Link from "next/link";
import { KanelijoLogo } from "@/components/ui/KanelijoLogo";

export default function Footer() {
  return (
    <footer className="bg-[var(--bg-surface)] text-[var(--text-primary)] mt-auto pt-12 pb-10 border-t border-[var(--border-subtle)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-8 border-b border-[var(--border-subtle)]">
            <div>
              <Link href="/" className="inline-flex items-center mb-2">
                <KanelijoLogo size="sm" />
              </Link>
              <p className="text-[var(--text-secondary)] text-xs sm:text-sm max-w-md">
                Zero-brokerage rooms, verified properties, personal financing, and student hubs across India.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <a
                href="https://youtube.com/@kanelijo?si=7RLFus1GKYQcwMvY"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-full bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-colors text-xs font-medium border border-[var(--border-subtle)]"
              >
                YouTube
              </a>
              <a
                href="https://www.instagram.com/kanelijo?igsh=NGRiMGFhMjE4cDNy"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-full bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-colors text-xs font-medium border border-[var(--border-subtle)]"
              >
                Instagram
              </a>
              <a
                href="https://wa.me/919179960232"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-full bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-[var(--text-primary)] transition-colors text-xs font-medium border border-[var(--border-subtle)]"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* 4 Footer Blocks */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8">
            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3.5">
                Properties &amp; Stays
              </h3>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/rooms" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Find Rooms
                  </Link>
                </li>
                <li>
                  <Link href="/list-room" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    List Room Free
                  </Link>
                </li>
                <li>
                  <Link href="/properties" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Properties
                  </Link>
                </li>
                <li>
                  <Link href="/list-property" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    List Properties
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3.5">
                Students
              </h3>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/education" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Education
                  </Link>
                </li>
                <li>
                  <Link href="/referral" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Referral Program
                  </Link>
                </li>
                <li>
                  <Link href="/coming-soon" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Kanelijo Learns
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3.5">
                Financing &amp; Partners
              </h3>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/about" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    About Kanelijo
                  </Link>
                </li>
                <li>
                  <Link href="/join" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Join Us
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Blogs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[var(--text-primary)] mb-3.5">
                Contact &amp; Legal
              </h3>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/contact" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Contact Support
                  </Link>
                </li>
                <li>
                  <Link href="/help" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Help &amp; FAQs
                  </Link>
                </li>
                <li>
                  <Link href="/trust-and-safety" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Trust &amp; Verification
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/refund-policy" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Refund Policy
                  </Link>
                </li>
                <li>
                  <Link href="/shipping-policy" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-xs sm:text-sm">
                    Shipping &amp; Service Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-6 mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
          <p className="tabular-nums">© {new Date().getFullYear()} Kanelijo. All rights reserved.</p>
          <p className="font-medium text-[#B24B2B]">#kanelijocommunity</p>
        </div>
      </div>
    </footer>
  );
}
