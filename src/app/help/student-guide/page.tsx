import Link from 'next/link'
import { Shield, Coins, Search, MapPin, ArrowLeft } from 'lucide-react'

export default function StudentGuidePage() {
    return (
        <div className="bg-white min-h-screen pb-24 pt-32">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
                <Link href="/help" className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium mb-8">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Help & Support
                </Link>

                <h1 className="text-4xl font-black text-gray-900 mb-6 font-lobster">Student Guide: Finding Your Perfect Space</h1>
                <p className="text-xl text-gray-600 mb-12">
                    Finding a safe, student-friendly place to stay in a new city can be challenging. This guide covers everything you need to know to find a safe, affordable, and comfortable home.
                </p>

                <div className="space-y-12">
                    {/* Scam Prevention */}
                    <section className="bg-red-50 p-8 rounded-3xl border border-red-100">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center">
                                <Shield className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">How to Spot & Avoid Scams</h2>
                        </div>
                        <ul className="space-y-4 text-gray-700">
                            <li className="flex gap-3">
                                <span className="font-bold text-red-600">•</span>
                                <p><strong>Never pay before visiting:</strong> If an owner asks for a "booking fee" to show you the property, it's a scam.</p>
                            </li>
                            <li className="flex gap-3">
                                <span className="font-bold text-red-600">•</span>
                                <p><strong>Verify the owner:</strong> Ask to see the owner's ID and property documents if something feels off.</p>
                            </li>
                            <li className="flex gap-3">
                                <span className="font-bold text-red-600">•</span>
                                <p><strong>Generic photos:</strong> Beware of listings that use stock photos or photos that look too good for the price.</p>
                            </li>
                        </ul>
                    </section>

                    {/* Rent Negotiation */}
                    <section className="p-8 rounded-3xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center">
                                <Coins className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Negotiating Your Rent</h2>
                        </div>
                        <p className="text-gray-600 mb-6 leading-relaxed">
                            Rent isn't always fixed. Use these tips to get the best deal:
                        </p>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-700">
                            <li className="p-4 bg-gray-50 rounded-2xl">
                                <h3 className="font-bold mb-2">Long-term commitment</h3>
                                <p className="text-sm">Offered a 12-month stay? Ask for a 5-10% discount on the monthly rent.</p>
                            </li>
                            <li className="p-4 bg-gray-50 rounded-2xl">
                                <h3 className="font-bold mb-2">Group bookings</h3>
                                <p className="text-sm">Bringing friends to rent multiple rooms? You have significant leverage.</p>
                            </li>
                        </ul>
                    </section>

                    {/* Finding Best PGs */}
                    <section className="p-8 rounded-3xl border border-gray-100 bg-white shadow-sm">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
                                <MapPin className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Best Areas in Sehore</h2>
                        </div>
                        <p className="text-gray-600 mb-6">
                            For students, location is key. Look for PGs in these areas:
                        </p>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 border-b border-gray-100">
                                <div>
                                    <h4 className="font-bold">Near Kotra Road</h4>
                                    <p className="text-xs text-gray-500">Close to main colleges and libraries</p>
                                </div>
                                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold">Top Choice</span>
                            </div>
                            <div className="flex justify-between items-center p-4 border-b border-gray-100">
                                <div>
                                    <h4 className="font-bold">Englishpura</h4>
                                    <p className="text-xs text-gray-500">Quiet area, good for studying</p>
                                </div>
                                <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-bold">Budget Friendly</span>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}
