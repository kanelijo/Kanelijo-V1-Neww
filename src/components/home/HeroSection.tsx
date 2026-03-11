import Link from "next/link";
import { Search, MapPin, Building2, BookOpen, Coffee } from "lucide-react";

export default function HeroSection() {
    return (
        <div className="relative bg-white pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">

            {/* Background Decorative Elements */}
            <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
                <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                <div className="text-center max-w-4xl mx-auto">
                    <h1 className="text-5xl md:text-7xl font-black tracking-tight text-gray-900 mb-8 leading-tight">
                        Find the perfect room. <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                            Discover your neighborhood.
                        </span>
                    </h1>
                    <p className="mt-6 text-xl text-gray-600 leading-relaxed mb-12 max-w-2xl mx-auto">
                        Kanelijo helps students and professionals find the best rooms with all nearby amenities like libraries, coaching centers, and shops right at your fingertips.
                    </p>

                    {/* Call to Action Button */}
                    <div className="flex justify-center mb-12">
                        <Link 
                            href="/signup"
                            className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-10 py-5 rounded-full font-bold transition-all shadow-xl shadow-blue-600/30 flex items-center justify-center gap-3 hover:scale-105"
                        >
                            <Search className="w-6 h-6" />
                            Find Room
                        </Link>
                    </div>

                    {/* Quick Category Chips */}
                    <div className="flex flex-wrap justify-center gap-4 text-sm font-medium">
                        <span className="text-gray-500 mr-2 flex items-center">Popular:</span>
                        <Link href="/rooms" className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-full border border-gray-200 transition-colors">
                            <Building2 className="w-4 h-4 text-blue-500" />
                            Rooms near Colleges
                        </Link>
                        <Link href="/coming-soon" className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-full border border-gray-200 transition-colors">
                            <BookOpen className="w-4 h-4 text-indigo-500" />
                            Top Libraries
                        </Link>
                        <Link href="/coming-soon" className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-full border border-gray-200 transition-colors">
                            <Coffee className="w-4 h-4 text-orange-500" />
                            Study Cafes
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
}
