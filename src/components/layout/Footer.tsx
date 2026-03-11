import Link from "next/link";
import Image from "next/image";
import { Instagram, MapPin, Youtube, MessageCircle } from "lucide-react";

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-white mt-auto pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">

                    {/* Brand & About */}
                    <div className="col-span-1">
                        <Link href="/" className="flex items-center gap-2 mb-6">
                            <div className="w-10 h-10 relative flex items-center justify-center rounded-xl overflow-hidden bg-white shadow-lg shadow-white/10">
                                <Image 
                                    src="/logo.png" 
                                    alt="Kanelijo Logo" 
                                    fill 
                                    className="object-contain"
                                    sizes="40px"
                                />
                            </div>
                            <span className="text-2xl font-black tracking-tight text-white">
                                Kanelijo
                            </span>
                        </Link>
                        <p className="text-gray-400 leading-relaxed mb-6">
                            Your all-in-one platform to find the perfect room and discover nearby libraries, shops, and amenities.
                        </p>
                        <div className="flex gap-4">
                            <a href="https://youtube.com/@kanelijo?si=7RLFus1GKYQcwMvY" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-red-600 hover:text-white transition-all">
                                <Youtube className="w-5 h-5" />
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-pink-600 hover:text-white transition-all">
                                <Instagram className="w-5 h-5" />
                            </a>
                            <a href="https://wa.me/919179960232" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-green-500 hover:text-white transition-all">
                                <MessageCircle className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Explore Column */}
                    <div>
                        <h3 className="text-lg font-bold mb-6 text-white">Explore</h3>
                        <ul className="space-y-4">
                            <li><Link href="/rooms" className="text-gray-400 hover:text-blue-500 transition-colors">Find Room</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">Study Spaces</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">Nearby Fascinating Things</Link></li>
                        </ul>
                    </div>

                    {/* For Partners Column */}
                    <div>
                        <h3 className="text-lg font-bold mb-6 text-white">For Partners</h3>
                        <ul className="space-y-4">
                            <li><Link href="/list-room" className="text-gray-400 hover:text-blue-500 transition-colors">List Your Property</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">Library Partnership</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">Trust & Safety</Link></li>
                            <li><Link href="/coming-soon" className="text-gray-400 hover:text-blue-500 transition-colors">Join the Kanelijo Team</Link></li>
                        </ul>
                    </div>

                </div>

                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="text-gray-500 text-sm flex flex-col md:flex-row gap-4 items-center">
                        <p>© {new Date().getFullYear()} Kanelijo. All rights reserved.</p>
                        <div className="hidden md:block w-1 h-1 bg-gray-600 rounded-full"></div>
                        <p>Sehore, Madhya Pradesh</p>
                        <div className="hidden md:block w-1 h-1 bg-gray-600 rounded-full"></div>
                        <p>kannelijo@gmail.com</p>
                    </div>
                    
                    <div className="flex gap-6 text-sm mt-4 md:mt-0">
                        <Link href="/contact" className="text-gray-500 hover:text-white transition-colors">Contact Us</Link>
                        <Link href="/coming-soon" className="text-gray-500 hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/coming-soon" className="text-gray-500 hover:text-white transition-colors">Terms of Service</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
