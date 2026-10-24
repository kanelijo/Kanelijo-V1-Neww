import Link from "next/link";
import Image from "next/image";
import { Instagram, Youtube, MessageCircle, Hexagon } from "lucide-react";

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-white mt-auto pt-10 pb-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Top Section */}
                <div className="mb-8">

                    {/* Brand Row */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-8 border-b border-gray-800">
                        {/* Logo + Tagline */}
                        <div className="flex-1 min-w-0">
                            <Link href="/" className="flex items-center gap-2 mb-2 group">
                                <Image src="/main-logo.jpeg" alt="Kanelijo Logo" width={32} height={32} className="group-hover:scale-110 transition-transform rounded-md" />
                                <span className="text-xl font-black tracking-tight"><span className="text-white">Kane</span><span className="text-[#E83A30]">lijo</span></span>
                            </Link>
                            <p className="text-gray-400 text-xs leading-relaxed max-w-xs">
                                Your all-in-one platform to find the perfect room and discover nearby amenities.
                            </p>
                        </div>

                        {/* Social buttons — always in one row */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <a href="https://youtube.com/@kanelijo?si=7RLFus1GKYQcwMvY" target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-gray-800 text-gray-400 hover:bg-red-600 hover:text-white transition-all text-xs font-bold border border-gray-700 hover:border-transparent whitespace-nowrap">
                                <Youtube className="w-3.5 h-3.5" /> YouTube
                            </a>
                            <a href="https://www.instagram.com/kanelijo?igsh=NGRiMGFhMjE4cDNy" target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-gray-800 text-gray-400 hover:bg-gradient-to-tr hover:from-purple-500 hover:via-pink-500 hover:to-orange-500 hover:text-white transition-all text-xs font-bold border border-gray-700 hover:border-transparent whitespace-nowrap">
                                <Instagram className="w-3.5 h-3.5" /> Instagram
                            </a>
                            <a href="https://wa.me/919179960232" target="_blank" rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-gray-800 text-gray-400 hover:bg-green-500 hover:text-white transition-all text-xs font-bold border border-gray-700 hover:border-transparent whitespace-nowrap">
                                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                            </a>
                        </div>
                    </div>

                    {/* 3 Link Columns — always side by side, even on mobile */}
                    <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-8">

                        {/* Explore */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-3">Explore</h3>
                            <ul className="space-y-2.5">
                                <li><Link href="/rooms" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm">Find Room</Link></li>
                                <li><Link href="/properties" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm">Properties</Link></li>
                                <li><Link href="/coming-soon" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm">Study Spaces</Link></li>
                                <li><Link href="/blog" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm">Blog & Updates</Link></li>
                                <li><Link href="/network" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm">Founders Hub</Link></li>
                                <li><Link href="/securebox" className="text-emerald-400 hover:text-emerald-300 transition-colors text-xs sm:text-sm font-bold flex items-center gap-1.5"><span>🛡️ SecureBox App</span> <span className="text-[9px] uppercase font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">New</span></Link></li>
                            </ul>
                        </div>

                        {/* For Partners */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-3">Partners</h3>
                            <ul className="space-y-2.5">
                                <li><Link href="/list-room" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm">List Property</Link></li>
                                <li><Link href="/referral" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm">Referral Program</Link></li>
                                <li><Link href="/trust-and-safety" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm">Trust & Safety</Link></li>
                                <li><Link href="/join" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm">Join the Team</Link></li>
                            </ul>
                        </div>

                        {/* Contact & Legal */}
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-3">Contact & Legal</h3>
                            <ul className="space-y-2.5">
                                <li><Link href="/contact" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm whitespace-nowrap">Contact Us</Link></li>
                                <li><Link href="/privacy" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm whitespace-nowrap">Privacy Policy</Link></li>
                                <li><Link href="/zenza-privacy" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm whitespace-nowrap font-bold text-orange-400">Zenza Privacy & Safety</Link></li>
                                <li><Link href="/terms" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm whitespace-nowrap">Terms of Service</Link></li>
                                <li><Link href="/refund-policy" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm whitespace-nowrap">Cancellation/Refunds</Link></li>
                                <li><Link href="/shipping-policy" className="text-gray-400 hover:text-[#E83A30] transition-colors text-xs sm:text-sm whitespace-nowrap">Shipping/Delivery</Link></li>
                            </ul>
                        </div>

                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-800 pt-4 flex flex-col sm:flex-row items-center justify-between gap-1 text-gray-600 text-xs">
                    <p>Made with 💖 Team43 | © {new Date().getFullYear()} Kanelijo.</p>
                    <p>Sehore, Madhya Pradesh, 466115</p>
                </div>

            </div>
        </footer>
    );
}
