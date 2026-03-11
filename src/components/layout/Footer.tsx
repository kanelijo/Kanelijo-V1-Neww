import Link from "next/link";
import { Twitter, Instagram, Linkedin, Mail, MapPin } from "lucide-react";

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-white mt-auto pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">

                    {/* Brand & About */}
                    <div className="col-span-1 md:col-span-1">
                        <Link href="/" className="flex items-center gap-2 mb-6">
                            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                                <MapPin className="text-white w-6 h-6" />
                            </div>
                            <span className="text-2xl font-black tracking-tight text-white">
                                Kanelijo
                            </span>
                        </Link>
                        <p className="text-gray-400 leading-relaxed mb-6">
                            Your all-in-one platform to find the perfect room and discover nearby libraries, shops, and amenities.
                        </p>
                        <div className="flex gap-4">
                            <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-blue-600 hover:text-white transition-all">
                                <Twitter className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-pink-600 hover:text-white transition-all">
                                <Instagram className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-blue-700 hover:text-white transition-all">
                                <Linkedin className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-lg font-bold mb-6 text-white">Explore</h3>
                        <ul className="space-y-4">
                            <li><Link href="/rooms" className="text-gray-400 hover:text-blue-500 transition-colors">Find a Room</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">Study Spaces</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">Nearby Shops</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">City Guides</Link></li>
                        </ul>
                    </div>

                    {/* For Partners */}
                    <div>
                        <h3 className="text-lg font-bold mb-6 text-white">For Partners</h3>
                        <ul className="space-y-4">
                            <li><Link href="/list-room" className="text-gray-400 hover:text-blue-500 transition-colors">List Your Property</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">Library Partnership</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">Become a Vendor</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">Trust & Safety</Link></li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-lg font-bold mb-6 text-white">Contact Us</h3>
                        <ul className="space-y-4">
                            <li className="flex items-center gap-3 text-gray-400 hover:text-white transition-colors">
                                <Mail className="w-5 h-5 text-blue-500" />
                                <span>hello@kanelijo.com</span>
                            </li>
                            <li className="flex items-center gap-3 text-gray-400">
                                <MapPin className="w-5 h-5 text-blue-500" />
                                <span>Sehore, Madhya Pradesh</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-500 text-sm">
                        © {new Date().getFullYear()} Kanelijo. All rights reserved.
                    </p>
                    <div className="flex gap-6 text-sm">
                        <Link href="/coming-soon" className="text-gray-500 hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/coming-soon" className="text-gray-500 hover:text-white transition-colors">Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
