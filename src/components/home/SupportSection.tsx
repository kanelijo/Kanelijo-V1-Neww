import Image from "next/image";
import { Heart, Coffee } from "lucide-react";

export default function SupportSection() {
    return (
        <section className="py-12 relative">

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-xl shadow-gray-200 border border-gray-100 p-8 md:p-16 flex flex-col md:flex-row items-center gap-12">
                    
                    <div className="flex-1 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 bg-rose-100 text-rose-600 px-4 py-2 rounded-full font-bold text-sm mb-6">
                            <Heart className="w-4 h-4" />
                            Support Our Mission
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">
                            Help Us Keep Kanelijo Growing.
                        </h2>
                        <p className="text-lg text-gray-600 leading-relaxed mb-8">
                            Our team works hard to keep platforms costs extremely low for everyone. If we helped you uncover your next great place or tenant, consider donating to keep our servers running!
                        </p>
                        <button className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-md shadow-[#E83A30]/20 flex items-center justify-center gap-3 w-full md:w-auto mx-auto md:mx-0 active:scale-95">
                            <Coffee className="w-5 h-5" />
                            Support Kanelijo
                        </button>
                    </div>

                    <div className="flex-shrink-0 bg-white p-6 rounded-3xl shadow-lg border border-gray-100 flex flex-col items-center">
                        <div className="relative w-48 h-48 mb-4">
                            <Image
                                src="/qr-code.jpeg"
                                alt="Donation QR Code"
                                fill
                                className="object-contain rounded-xl"
                            />
                        </div>
                        <p className="text-sm font-bold text-gray-500 text-center">
                            Scan to Donate via UPI
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
}
