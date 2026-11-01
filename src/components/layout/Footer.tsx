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
        <footer className="bg-[#FAF9F6] text-[#1A1A1A] mt-auto pt-14 pb-12 border-t border-stone-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Top Section */}
                <div className="mb-10">

                    {/* Brand Row */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 pb-10 border-b border-stone-200/80">
                        {/* Logo + Tagline */}
                        <div className="flex-1 min-w-0">
                            <Link href="/" className="flex items-center gap-2.5 mb-3 group">
                                <Image
                                    src="/main-logo.jpeg"
                                    alt="Kanelijo Logo"
                                    width={28}
                                    height={28}
                                    className="group-hover:scale-105 transition-transform rounded-md shadow-2xs"
                                />
                                <span className="text-xs font-black tracking-widest uppercase text-stone-900 group-hover:text-black">
                                    KANELIJO
                                </span>
                            </Link>
                            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed max-w-sm">
                                India’s premier student accommodation and lifestyle platform. Verified rooms, student libraries, and everyday student amenities with zero brokerage.
                            </p>
                        </div>

                        {/* Social buttons — pill shape */}
                        <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                            <a
                                href="https://youtube.com/@kanelijo?si=7RLFus1GKYQcwMvY"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-stone-50 text-stone-700 hover:text-black transition-all text-xs font-bold border border-stone-200 shadow-2xs whitespace-nowrap"
                            >
                                <Youtube className="w-3.5 h-3.5 text-red-600" />
                                <span>YouTube</span>
                            </a>
                            <a
                                href="https://www.instagram.com/kanelijo?igsh=NGRiMGFhMjE4cDNy"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-stone-50 text-stone-700 hover:text-black transition-all text-xs font-bold border border-stone-200 shadow-2xs whitespace-nowrap"
                            >
                                <Instagram className="w-3.5 h-3.5 text-pink-600" />
                                <span>Instagram</span>
                            </a>
                            <a
                                href="https://wa.me/919179960232"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-stone-50 text-stone-700 hover:text-black transition-all text-xs font-bold border border-stone-200 shadow-2xs whitespace-nowrap"
                            >
                                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                                <span>WhatsApp</span>
                            </a>
                        </div>
                    </div>

                    {/* 3 Link Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-8">

                        {/* Explore & Build (Ordered as requested) */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4">
                                Explore &amp; Build
                            </h3>
                            <ul className="space-y-3">
                                <li>
                                    <Link href="/rooms" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Find Rooms
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/education" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Coachings &amp; Libraries
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/properties" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Properties &amp; Plots
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/team43" className="text-stone-900 hover:text-[#D95338] transition-colors text-xs sm:text-sm font-bold flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#E05A38]" />
                                        <span>Team43</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/securebox" className="text-[#D95338] hover:text-[#b83b22] transition-colors text-xs sm:text-sm font-bold flex items-center gap-1.5">
                                        <span>Crafting: SecureBox</span>
                                        <span className="text-[9px] uppercase font-black px-2 py-0.5 rounded-full bg-[#FDECE7] text-[#D95338] border border-[#E05A38]/30">
                                            New App
                                        </span>
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/blog" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Blog &amp; Insights
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Partners & Referrals */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4">
                                Partners &amp; Referrals
                            </h3>
                            <ul className="space-y-3">
                                <li><Link href="/list-room" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">List a Room Free</Link></li>
                                <li><Link href="/referral" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">Referral Program (KRP)</Link></li>
                                <li><Link href="/trust-and-safety" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">Trust &amp; Verification</Link></li>
                                <li><Link href="/join" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">Join Team43</Link></li>
                            </ul>
                        </div>

                        {/* Contact & Legal */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4">
                                Contact &amp; Legal
                            </h3>
                            <ul className="space-y-3">
                                <li><Link href="/contact" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">Contact Support</Link></li>
                                <li><Link href="/privacy" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">Privacy Policy</Link></li>
                                <li><Link href="/zenza-privacy" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">Zenza Privacy &amp; Safety</Link></li>
                                <li><Link href="/terms" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">Terms of Service</Link></li>
                                <li><Link href="/refund-policy" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">Refund Policy</Link></li>
                                <li><Link href="/shipping-policy" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">Shipping &amp; Service Policy</Link></li>
                            </ul>
                        </div>

                    </div>
                </div>

                {/* Bottom Bar — Impressive Minimal Style matching Screenshot 2 */}
                <div className="border-t border-stone-200/80 pt-8 mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
                    <div className="flex items-center gap-2">
                        <span className="font-serif font-normal text-stone-900 text-sm">Team43</span>
                        <span>•</span>
                        <span>A Cataverse Collective</span>
                    </div>

                    <div className="flex items-center gap-4 font-medium text-stone-600">
                        <Link href="/securebox" className="hover:text-black transition-colors">SecureBox APK</Link>
                        <Link href="/rooms" className="hover:text-black transition-colors">Kanelijo</Link>
                        <Link href="/team43" className="hover:text-black transition-colors">Team43</Link>
                        <Link href="/join" className="hover:text-black transition-colors">Join Us</Link>
                        <Link href="/contact" className="hover:text-black transition-colors">Contact</Link>
                    </div>

                    <p className="text-stone-400">
                        © {new Date().getFullYear()} Kanelijo. Built with purpose by <Link href="/team43" className="text-stone-800 font-semibold underline underline-offset-2">Team43</Link> (Nilesh Kuntal).
                    </p>
                </div>

            </div>
        </footer>
    );
}
