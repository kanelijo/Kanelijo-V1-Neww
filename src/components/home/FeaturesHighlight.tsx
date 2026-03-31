import { ShieldCheck, IndianRupee, SearchCheck, HeartHandshake } from "lucide-react";

export default function FeaturesHighlight() {
    return (
        <section className="py-12 relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-16 animate-in slide-in-from-bottom-8 duration-700">
                    <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">
                        Why Choose Kanelijo?
                    </h2>
                    <p className="text-lg text-gray-600 leading-relaxed font-medium">
                        Transparent, safe, and free of hidden charges. We bring premium living to your fingertips.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    
                    {/* Feature 1 */}
                    <div className="bg-gradient-to-br from-white to-blue-50 p-8 rounded-3xl border border-blue-100 hover:shadow-xl hover:shadow-blue-900/5 transition-all hover:-translate-y-2 group duration-300">
                        <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-600/30 group-hover:scale-110 transition-transform">
                            <IndianRupee className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-xl font-black text-gray-900 mb-3 tracking-tight">Premium Listings for Owners</h3>
                        <p className="text-gray-500 font-medium leading-relaxed">
                            Are you a property owner? List up to 3 rooms for just ₹49 for 1 full year! Start connecting directly with amazing students today.
                        </p>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-gradient-to-br from-white to-orange-50 p-8 rounded-3xl border border-orange-100 hover:shadow-xl hover:shadow-orange-900/5 transition-all hover:-translate-y-2 group duration-300 delay-100">
                        <div className="w-14 h-14 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-orange-600/30 group-hover:scale-110 transition-transform">
                            <ShieldCheck className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-xl font-black text-gray-900 mb-3 tracking-tight">100% Verified Homes</h3>
                        <p className="text-gray-500 font-medium leading-relaxed">
                            We personally verify every owner and property in person. Sleep peacefully knowing you're stepping into a safe, trusted space.
                        </p>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-gradient-to-br from-white to-purple-50 p-8 rounded-3xl border border-purple-100 hover:shadow-xl hover:shadow-purple-900/5 transition-all hover:-translate-y-2 group duration-300 delay-200">
                        <div className="w-14 h-14 bg-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-purple-600/30 group-hover:scale-110 transition-transform">
                            <SearchCheck className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-xl font-black text-gray-900 mb-3 tracking-tight">No Endless Scrolling</h3>
                        <p className="text-gray-500 font-medium leading-relaxed">
                            Tell us exactly what you want—budget, AC, Wi-Fi. We cut the noise and show you the perfect matches instantly.
                        </p>
                    </div>

                    {/* Feature 4 */}
                    <div className="bg-gradient-to-br from-white to-emerald-50 p-8 rounded-3xl border border-emerald-100 hover:shadow-xl hover:shadow-emerald-900/5 transition-all hover:-translate-y-2 group duration-300 delay-300">
                        <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-600/30 group-hover:scale-110 transition-transform">
                            <HeartHandshake className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="text-xl font-black text-gray-900 mb-3 tracking-tight">Built by Students</h3>
                        <p className="text-gray-500 font-medium leading-relaxed">
                            We've been in your shoes. We built Kanelijo to solve the exact headaches we faced when hunting for a decent room.
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
}
