import { MapPin } from "lucide-react";
import Image from "next/image";

export default function ExpansionPlan() {
    return (
        <section className="py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Outer card — the map sits INSIDE as the background */}
                <div className="relative bg-white border border-gray-200 rounded-xl overflow-hidden text-center">

                    {/* The map image fills the bottom half of the card, fading into the white top */}
                    <div className="absolute bottom-0 left-0 right-0 h-[70%]">
                        <Image
                            src="/expansion-map.webp"
                            alt="Kanelijo expanding to your city across India"
                            fill
                            className="object-cover object-top opacity-25"
                            sizes="(max-width: 768px) 100vw, 1280px"
                        />
                        {/* Top fade — map dissolves into the card's white background */}
                        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/60 to-transparent" />
                        {/* Bottom fade — map dissolves cleanly into card bottom */}
                        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-white to-transparent" />
                    </div>

                    {/* Content sits above the map image via z-10 */}
                    <div className="relative z-10 flex flex-col items-center px-8 md:px-12 pt-10 pb-12">
                        <div className="w-14 h-14 bg-[#E83A30] rounded-xl flex items-center justify-center mb-6">
                            <MapPin className="w-10 h-10 text-white" />
                        </div>

                        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-6 tracking-tight">
                            Currently Active in Sehore
                        </h2>

                        <p className="text-lg md:text-xl text-gray-600 font-medium max-w-2xl leading-relaxed">
                            Our entire team is sharply focused on making Sehore the safest and easiest city for students to live in. We love our community here, but we're working hard to spread our services to new regions very soon!
                        </p>

                        <div className="mt-8 bg-white/80 backdrop-blur-sm border border-gray-200 px-6 py-3 rounded-full text-gray-500 font-bold text-sm tracking-widest uppercase shadow-sm">
                            Expanding to your city 2026
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
