"use client";

import Link from 'next/link'
import { MapPin, Users, Shield, Target } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

export default function AboutPage() {
    const { user } = useAuth();
    
    return (
        <div className="bg-gray-50 min-h-screen pb-24 pt-32">
            {/* ... rest of the JSX ... */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-6">
                        About <span className="text-blue-600">Kanelijo</span>
                    </h1>
                    <p className="text-xl text-gray-600">
                        We are on a mission to simplify student and professional housing across India. Finding a room shouldn't be harder than passing your exams.
                    </p>
                </div>

                {/* Main Image / Graphic Area Placeholder */}
                <div className="w-full h-80 md:h-[400px] bg-blue-100 rounded-3xl mb-20 overflow-hidden relative">
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop)` }}
                    />
                    <div className="absolute inset-0 bg-blue-900/20 mix-blend-multiply" />
                </div>

                {/* Core Values Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                            <MapPin className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">Local Focus</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                            Hyper-local in every city. We understand the local colleges, libraries, and the best neighborhoods for students wherever you are.
                        </p>
                    </div>

                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mb-6">
                            <Shield className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">Verified Listings</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                            No scams, no fake photos. Owners are verified so you can book with absolute confidence and safety.
                        </p>
                    </div>

                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mb-6">
                            <Users className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">Community First</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                            Built by students, for students. We understand the struggles of finding a roommate and a decent PG.
                        </p>
                    </div>

                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6">
                            <Target className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">Straightforward</h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                            Direct owner contact. No hidden middle-man fees, just transparent renting prices and direct communication.
                        </p>
                    </div>
                </div>

                {/* Call to Action */}
                <div className="bg-gray-900 rounded-3xl p-10 md:p-16 text-center text-white shadow-xl">
                    <h2 className="text-3xl font-black mb-4">Ready to find your space?</h2>
                    <p className="text-gray-400 max-w-2xl mx-auto mb-8">
                        Join hundreds of other students who have already found their perfect PG or independent flat using Kanelijo.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link href="/rooms" className="px-8 py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-colors">
                            Explore Rooms
                        </Link>
                        {user?.role === 'owner' ? (
                            <Link href="/list-room" className="px-8 py-4 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-colors">
                                List a Property
                            </Link>
                        ) : (
                            <Link href="/contact" className="px-8 py-4 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-colors">
                                Contact Us
                            </Link>
                        )}
                    </div>
                </div>

            </div>
        </div>
    )
}
