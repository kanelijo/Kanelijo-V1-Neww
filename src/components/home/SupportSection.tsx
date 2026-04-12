import Image from "next/image";
import { Heart, Coffee } from "lucide-react";

export default function SupportSection() {
    return (
        <section className="py-16 border-t border-gray-100">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="rounded-xl border border-gray-200 overflow-hidden">

                    {/* Illustration — fully visible */}
                    <div className="relative w-full h-52 md:h-64">
                        <Image
                            src="/support-team.webp"
                            alt="Kanelijo team working late at night"
                            fill
                            className="object-cover object-center"
                            sizes="(max-width: 768px) 100vw, 896px"
                        />
                        <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-white to-transparent" />
                    </div>

                    {/* Content — clean white */}
                    <div className="bg-white px-8 md:px-12 pt-4 pb-10 flex flex-col md:flex-row items-center gap-10">
                        <div className="flex-1 text-center md:text-left">
                            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E83A30] mb-4">
                                <Heart className="w-3.5 h-3.5" />
                                Support Our Mission
                            </div>
                            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-3 tracking-tight">
                                Help Us Keep Kanelijo Growing.
                            </h2>
                            <p className="text-base text-gray-500 leading-relaxed mb-6">
                                Our team works hard to keep platform costs extremely low for everyone. If we helped you find a great place or tenant, consider donating to keep our servers running!
                            </p>
                            <button className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-[#E83A30] hover:bg-[#d03326] rounded-lg transition-colors shadow-sm">
                                <Coffee className="w-4 h-4" />
                                Support Kanelijo
                            </button>
                        </div>

                        <div className="flex-shrink-0 border border-gray-200 rounded-xl p-5 flex flex-col items-center">
                            <div className="relative w-36 h-36 mb-3">
                                <Image
                                    src="/qr-code.jpeg"
                                    alt="Donation QR Code"
                                    fill
                                    className="object-contain rounded-lg"
                                />
                            </div>
                            <p className="text-xs font-semibold text-gray-400 text-center">Scan to Donate via UPI</p>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
