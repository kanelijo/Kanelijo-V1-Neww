"use client";

import Link from "next/link";
import Image from "next/image";

export default function Footer() {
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
                                <span className="font-brand text-base font-extrabold tracking-tight text-stone-900 group-hover:text-[#E05A38] transition-colors">
                                    Kane<span className="text-[#E83A30]">lijo</span>
                                </span>
                            </Link>
                            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed max-w-md">
                                Starting with zero-brokerage room finding, Kanelijo has expanded into Real Estate &amp; Properties, Verified Stay, Personal Financing, Students, and #kanelijocommuniti across India.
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
                                <i className="fa-brands fa-youtube text-red-600 text-sm" />
                                <span>YouTube</span>
                            </a>
                            <a
                                href="https://www.instagram.com/kanelijo?igsh=NGRiMGFhMjE4cDNy"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-stone-50 text-stone-700 hover:text-black transition-all text-xs font-bold border border-stone-200 shadow-2xs whitespace-nowrap"
                            >
                                <i className="fa-brands fa-instagram text-pink-600 text-sm" />
                                <span>Instagram</span>
                            </a>
                            <a
                                href="https://wa.me/919179960232"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-stone-50 text-stone-700 hover:text-black transition-all text-xs font-bold border border-stone-200 shadow-2xs whitespace-nowrap"
                            >
                                <i className="fa-brands fa-whatsapp text-emerald-600 text-sm" />
                                <span>WhatsApp</span>
                            </a>
                        </div>
                    </div>

                    {/* 4 Link Blocks */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8">

                        {/* Block 1: Properties & Stay */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4">
                                Properties &amp; Stay
                            </h3>
                            <ul className="space-y-3">
                                <li>
                                    <Link href="/properties" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Properties &amp; Plots
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/properties?intent=sale" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Buy &amp; Sell Real Estate
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/rooms" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Find Stay &amp; Rooms
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/list-property" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        List Property Free
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/list-room" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        List Stay / Room Free
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Block 2: Students (#kanelijocommuniti) */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4">
                                Students
                            </h3>
                            <ul className="space-y-3">
                                <li>
                                    <Link href="/referral" className="text-stone-900 hover:text-[#D95338] transition-colors text-xs sm:text-sm font-bold">
                                        #kanelijocommuniti
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/help/student-guide" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Student Guide
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/libraries" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Study Libraries
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/education" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Coachings &amp; Education
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/shops" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Student Shops &amp; Mess
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/jobs" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Student Gigs &amp; Jobs
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Block 3: Financing & Partners */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4">
                                Financing &amp; Partners
                            </h3>
                            <ul className="space-y-3">
                                <li>
                                    <Link href="/contact?subject=Personal+Financing" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Personal Financing
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/referral" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Referral Program (KRP)
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/help/owner-handbook" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Owner Handbook
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/about" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        About Kanelijo
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/join" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Join Us
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/blog" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Blog &amp; Insights
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        {/* Block 4: Contact & Legal (Unified Single Block) */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-stone-500 mb-4">
                                Contact &amp; Legal
                            </h3>
                            <ul className="space-y-3">
                                <li>
                                    <Link href="/contact" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Contact Support
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/help" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Help &amp; FAQs
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/trust-and-safety" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Trust &amp; Verification
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/privacy" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Privacy Policy
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/terms" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Terms of Service
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/refund-policy" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Refund Policy
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/shipping-policy" className="text-stone-600 hover:text-black transition-colors text-xs sm:text-sm font-medium">
                                        Shipping &amp; Service Policy
                                    </Link>
                                </li>
                            </ul>
                        </div>

                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-stone-200/80 pt-8 mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
                    <p className="text-stone-500 font-medium">
                        © {new Date().getFullYear()} Kanelijo. All rights reserved.
                    </p>

                    <p className="text-stone-400 font-medium">
                        Real Estate · Stay · Personal Financing · <span className="text-[#D95338] font-bold">#kanelijocommuniti</span>
                    </p>
                </div>

            </div>
        </footer>
    );
}
