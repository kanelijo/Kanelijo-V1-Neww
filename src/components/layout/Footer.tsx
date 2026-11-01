"use client";

import Link from "next/link";
import Image from "next/image";
import { Instagram, Youtube, MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";

export default function Footer() {
    const pathname = usePathname();

    // Standalone apps and Team43 have their own independent editorial footers
    if (pathname === '/securebox' || pathname === '/team43') {
        return null;
    }

    return (
        <footer className="bg-[#141518] text-white mt-auto pt-14 pb-10 border-t border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Top Section */}
                <div className="mb-12">

                    {/* Brand Row */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 pb-10 border-b border-white/10">
                        {/* Logo + Tagline */}
                        <div className="flex-1 min-w-0">
                            <Link href="/" className="flex items-center gap-2.5 mb-3 group">
                                <Image
                                    src="/main-logo.jpeg"
                                    alt="Kanelijo Logo"
                                    width={28}
                                    height={28}
                                    className="group-hover:scale-105 transition-transform rounded-md"
                                />
                                <span className="text-xs font-black tracking-widest uppercase text-white group-hover:text-stone-300">
                                    KANELIJO
                                </span>
                            </Link>
                            <p className="text-stone-400 text-xs sm:text-sm leading-relaxed max-w-sm">
                                India’s premier student accommodation and lifestyle platform. Verified rooms, student libraries, and everyday student amenities with zero brokerage.
                            </p>
                        </div>

                        {/* Social buttons — pill shape */}
                        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                            <a
                                href="https://youtube.com/@kanelijo?si=7RLFus1GKYQcwMvY"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 text-stone-300 hover:text-white transition-all text-xs font-bold border border-white/10 whitespace-nowrap"
                            >
                                <Youtube className="w-3.5 h-3.5 text-red-400" />
                                <span>YouTube</span>
                            </a>
                            <a
                                href="https://www.instagram.com/kanelijo?igsh=NGRiMGFhMjE4cDNy"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 text-stone-300 hover:text-white transition-all text-xs font-bold border border-white/10 whitespace-nowrap"
                            >
                                <Instagram className="w-3.5 h-3.5 text-pink-400" />
                                <span>Instagram</span>
                            </a>
                            <a
                                href="https://wa.me/919179960232"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/15 text-stone-300 hover:text-white transition-all text-xs font-bold border border-white/10 whitespace-nowrap"
                            >
                                <MessageCircle className="w-3.5 h-3.5 text-green-400" />
                                <span>WhatsApp</span>
                            </a>
                        </div>
                    </div>

                    {/* 3 Link Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8">

                        {/* Explore & Builds */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4">
                                Explore & Builds
                            </h3>
                            <ul className="space-y-3">
                                <li><Link href="/rooms" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Find Rooms</Link></li>
                                <li><Link href="/properties" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Properties & Plots</Link></li>
                                <li><Link href="/education" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Coaching & Libraries</Link></li>
                                <li>
                                    <Link href="/securebox" className="text-[#E86043] hover:text-[#f2745a] transition-colors text-xs sm:text-sm font-bold flex items-center gap-1.5">
                                        <span>🛡️ SecureBox Android</span>
                                        <span className="text-[9px] uppercase font-black px-2 py-0.5 rounded-full bg-[#E86043]/15 text-[#E86043] border border-[#E86043]/30">
                                            New App
                                        </span>
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/team43" className="text-white hover:text-stone-200 transition-colors text-xs sm:text-sm font-semibold flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#E05A38]" />
                                        <span>Team43 (Builds & Ecosystem)</span>
                                    </Link>
                                </li>
                                <li><Link href="/blog" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Blog & Insights</Link></li>
                            </ul>
                        </div>

                        {/* For Partners */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4">
                                Partners & Referrals
                            </h3>
                            <ul className="space-y-3">
                                <li><Link href="/list-room" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">List a Room Free</Link></li>
                                <li><Link href="/referral" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Referral Program (KRP)</Link></li>
                                <li><Link href="/trust-and-safety" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Trust & Verification</Link></li>
                                <li><Link href="/join" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Join Team43</Link></li>
                            </ul>
                        </div>

                        {/* Contact & Legal */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4">
                                Contact & Legal
                            </h3>
                            <ul className="space-y-3">
                                <li><Link href="/contact" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Contact Support</Link></li>
                                <li><Link href="/privacy" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Privacy Policy</Link></li>
                                <li><Link href="/zenza-privacy" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Zenza Privacy & Safety</Link></li>
                                <li><Link href="/terms" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Terms of Service</Link></li>
                                <li><Link href="/refund-policy" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Refund Policy</Link></li>
                                <li><Link href="/shipping-policy" className="text-stone-400 hover:text-white transition-colors text-xs sm:text-sm">Shipping & Service Policy</Link></li>
                            </ul>
                        </div>

                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-stone-500 text-xs">
                    <p>© {new Date().getFullYear()} Kanelijo. Built with purpose by <Link href="/team43" className="text-stone-300 hover:text-white underline underline-offset-2">Team43</Link> (Cataverse).</p>
                    <p className="font-mono text-stone-600">Sehore, Madhya Pradesh, 466115</p>
                </div>

            </div>
        </footer>
    );
}
