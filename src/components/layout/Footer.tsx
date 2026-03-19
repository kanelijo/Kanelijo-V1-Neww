import Link from "next/link";
import Image from "next/image";
import { Instagram, Youtube, MessageCircle } from "lucide-react";

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-white mt-auto pt-12 pb-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-10">

                    {/* Brand & About */}
                    <div className="md:col-span-1">
                        <Link href="/" className="flex items-center gap-2 mb-4">
                            <div className="relative w-10 h-10 rounded-xl overflow-hidden">
                                <Image
                                    src="/logo.png"
                                    alt="Kanelijo Logo"
                                    fill
                                    className="object-contain"
                                    sizes="40px"
                                />
                            </div>
                            <span className="text-2xl font-black tracking-tight text-white">Kanelijo</span>
                        </Link>
                        <p className="text-gray-400 leading-relaxed mb-4 text-sm">
                            Your all-in-one platform to find the perfect room and discover nearby amenities.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <a href="https://youtube.com/@kanelijo?si=7RLFus1GKYQcwMvY" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-800 text-gray-400 hover:bg-red-600 hover:text-white transition-all text-sm font-bold border border-gray-700 hover:border-transparent shadow-sm">
                                <Youtube className="w-4 h-4" /> YouTube
                            </a>
                            <a href="https://www.instagram.com/kanelijo?igsh=NGRiMGFhMjE4cDNy" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-800 text-gray-400 hover:bg-gradient-to-tr hover:from-purple-500 hover:via-pink-500 hover:to-orange-500 hover:text-white transition-all text-sm font-bold border border-gray-700 hover:border-transparent shadow-sm">
                                <Instagram className="w-4 h-4" /> Instagram
                            </a>
                            <a href="https://wa.me/919179960232" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-800 text-gray-400 hover:bg-green-500 hover:text-white transition-all text-sm font-bold border border-gray-700 hover:border-transparent shadow-sm">
                                <MessageCircle className="w-4 h-4" /> WhatsApp
                            </a>
                        </div>
                    </div>

                    {/* Explore Column */}
                    <div>
                        <h3 className="text-base font-bold mb-4 text-white">Explore</h3>
                        <ul className="space-y-3">
                            <li><Link href="/rooms" className="text-gray-400 hover:text-[#E83A30] transition-colors text-sm">Find Room</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-[#E83A30] transition-colors text-sm">Study Spaces</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-[#E83A30] transition-colors text-sm">Nearby Shops</Link></li>
                        </ul>
                    </div>

                    {/* For Partners Column */}
                    <div>
                        <h3 className="text-base font-bold mb-4 text-white">For Partners</h3>
                        <ul className="space-y-3">
                            <li><Link href="/list-room" className="text-gray-400 hover:text-[#E83A30] transition-colors text-sm">List Your Property</Link></li>
                            <li><Link href="/trust-and-safety" className="text-gray-400 hover:text-[#E83A30] transition-colors text-sm">Trust & Safety</Link></li>
                            <li><Link href="/join" className="text-gray-400 hover:text-[#E83A30] transition-colors text-sm">Join the Team</Link></li>
                        </ul>
                    </div>

                    {/* Contact & Legal Column */}
                    <div>
                        <h3 className="text-base font-bold mb-4 text-white">Contact & Legal</h3>
                        <ul className="space-y-3">
                            <li><Link href="/contact" className="text-gray-400 hover:text-[#E83A30] transition-colors text-sm">Contact Us</Link></li>
                            <li>
                                <a href="https://wa.me/919179960232" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-green-400 transition-colors text-sm">
                                    WhatsApp Support
                                </a>
                            </li>
                            <li><Link href="/privacy" className="text-gray-400 hover:text-[#E83A30] transition-colors text-sm">Privacy Policy</Link></li>
                            <li><Link href="/terms" className="text-gray-400 hover:text-[#E83A30] transition-colors text-sm">Terms of Service</Link></li>
                        </ul>
                    </div>

                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-800 pt-4 text-center space-y-1">
                    <p className="text-gray-500 text-xs">Sehore, Madhya Pradesh</p>
                    <p className="text-gray-500 text-xs">© {new Date().getFullYear()} Kanelijo. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
