import { ShieldCheck, IndianRupee, SearchCheck, HeartHandshake } from "lucide-react";

export default function FeaturesHighlight() {
    return (
        <section className="py-24 bg-white relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">
                        Why Choose Kanelijo?
                    </h2>
                    <p className="text-lg text-gray-600 leading-relaxed">
                        We are revolutionizing how students and professionals find accommodation by making the process transparent, safe, and entirely free of hidden charges.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    
                    {/* Feature 1 */}
                    <div className="bg-blue-50/50 p-8 rounded-3xl border border-blue-100 hover:shadow-lg transition-all hover:-translate-y-1">
                        <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-md shadow-blue-600/20">
                            <IndianRupee className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">Zero Brokerage</h3>
                        <p className="text-gray-600 leading-relaxed">
                            Connect directly with property owners. We never charge a middleman fee or brokerage. Ever.
                        </p>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-indigo-50/50 p-8 rounded-3xl border border-indigo-100 hover:shadow-lg transition-all hover:-translate-y-1">
                        <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-md shadow-indigo-600/20">
                            <ShieldCheck className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">Verified Listings</h3>
                        <p className="text-gray-600 leading-relaxed">
                            Every property and owner passes our strict safety and identity verification process to ensure your security.
                        </p>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-purple-50/50 p-8 rounded-3xl border border-purple-100 hover:shadow-lg transition-all hover:-translate-y-1">
                        <div className="w-14 h-14 bg-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-md shadow-purple-600/20">
                            <SearchCheck className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">Smart Filters</h3>
                        <p className="text-gray-600 leading-relaxed">
                            Find exactly what you need. Filter by budget, room type, amenities, and specific tenant preferences.
                        </p>
                    </div>

                    {/* Feature 4 */}
                    <div className="bg-rose-50/50 p-8 rounded-3xl border border-rose-100 hover:shadow-lg transition-all hover:-translate-y-1">
                        <div className="w-14 h-14 bg-rose-600 rounded-2xl flex items-center justify-center mb-6 shadow-md shadow-rose-600/20">
                            <HeartHandshake className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3">Student First</h3>
                        <p className="text-gray-600 leading-relaxed">
                            Built by students, for students. We deeply understand the struggles of finding a good room in a new city.
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
}
