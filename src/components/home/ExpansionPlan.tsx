// Icons powered by Font Awesome Kit
import Image from "next/image";

export default function ExpansionPlan() {
    return (
        <section className="relative rounded-[36px] bg-white border border-stone-200/80 shadow-xs overflow-hidden text-center p-8 sm:p-12 md:p-16">
            {/* The map image in the background with subtle fade */}
            <div className="absolute inset-0 pointer-events-none opacity-20">
                <Image
                    src="/expansion-map.webp"
                    alt="Kanelijo expanding across India"
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 768px) 100vw, 1200px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-white/40" />
            </div>

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center max-w-2xl mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mb-4">
                    <i className="fa-solid fa-location-dot text-xl text-[#D95338]" />
                </div>

                <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                    #KANELIJOCOMMUNITI · NATIONWIDE
                </p>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#111111] font-normal mb-4 tracking-tight">
                    Properties, Stay &amp; Financing across India
                </h2>

                <p className="text-base sm:text-lg text-stone-600 font-normal leading-relaxed mb-6">
                    From our initial room-finding foundation to nationwide Real Estate, Personal Financing, and #kanelijocommuniti &mdash; Kanelijo connects every city, campus, and neighborhood in India.
                </p>

                <div className="inline-flex items-center gap-2 bg-[#FAF9F6] border border-stone-200 px-5 py-2 rounded-full text-stone-700 font-bold text-xs tracking-wider uppercase shadow-2xs">
                    <span>Growing Nationwide</span>
                    <span>🇮🇳</span>
                </div>
            </div>
        </section>
    );
}
