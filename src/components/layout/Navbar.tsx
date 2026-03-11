"use client";

import Link from "next/link";
import Image from "next/image";
import { Search, MapPin, User, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    return (
        <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">

                    {/* Logo */}
                    <div className="flex-shrink-0 flex items-center gap-2">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-10 h-10 relative flex items-center justify-center rounded-xl overflow-hidden shadow-sm">
                                <Image 
                                    src="/logo.png" 
                                    alt="Kanelijo Logo" 
                                    fill 
                                    className="object-contain"
                                    sizes="40px"
                                />
                            </div>
                            <span className="text-2xl font-black tracking-tight text-gray-900">
                                Kanelijo
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation Links */}
                    <div className="hidden md:flex items-center space-x-8">
                        <Link href="/rooms" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
                            Find Rooms
                        </Link>
                        <Link href="/coming-soon" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
                            Libraries
                        </Link>
                        <Link href="/coming-soon" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
                            Nearby Shops
                        </Link>
                    </div>

                    {/* Right Side Actions */}
                    <div className="hidden md:flex items-center space-x-4">
                        <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                            <Search className="w-5 h-5" />
                        </button>
                        <div className="h-6 w-px bg-gray-200"></div>
                        <Link
                            href="/login"
                            className="flex items-center gap-2 text-gray-700 font-medium hover:text-blue-600 transition-colors"
                        >
                            <User className="w-5 h-5" />
                            Sign In
                        </Link>
                        <Link
                            href="/list-room"
                            className="px-5 py-2.5 bg-gray-900 text-white font-medium rounded-full hover:bg-blue-600 transition-colors shadow-sm"
                        >
                            List Room
                        </Link>
                    </div>

                    {/* Mobile menu button */}
                    <div className="flex items-center md:hidden">
                        <button 
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="text-gray-600 hover:text-gray-900 p-2 focus:outline-none"
                            aria-label="Toggle menu"
                        >
                            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>

                </div>
            </div>

            {/* Mobile Navigation Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden bg-white border-b border-gray-100 shadow-lg absolute w-full top-20 left-0">
                    <div className="px-4 pt-2 pb-6 space-y-1">
                        <Link 
                            href="/" 
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50"
                        >
                            Home
                        </Link>
                        <Link 
                            href="/rooms" 
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50"
                        >
                            Find Rooms
                        </Link>
                        <Link 
                            href="/coming-soon" 
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50"
                        >
                            Libraries
                        </Link>
                        <Link 
                            href="/coming-soon" 
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50"
                        >
                            Nearby Shops
                        </Link>
                        <Link 
                            href="/about" 
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50"
                        >
                            About
                        </Link>
                        <Link 
                            href="/contact" 
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50"
                        >
                            Contact
                        </Link>
                        <Link 
                            href="/help" 
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50"
                        >
                            Help & Support
                        </Link>
                        
                        <div className="border-t border-gray-100 my-2 pt-4">
                            <Link 
                                href="/login" 
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="block w-full text-center px-4 py-3 border border-gray-200 text-gray-900 font-bold rounded-xl hover:bg-gray-50 mb-3"
                            >
                                Sign In / Log In
                            </Link>
                            <Link 
                                href="/signup" 
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="block w-full text-center px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 mb-3"
                            >
                                Sign Up
                            </Link>
                            <Link 
                                href="/list-room" 
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="block w-full text-center px-4 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800"
                            >
                                List Room
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}
