import Link from "next/link";
// Icons replaced with Font Awesome
import Image from "next/image";
import { TypewriterAnimation } from "./Typewriter";
import { DetectedCityText, DetailedCityFooter } from "./DetectedCity";

export default function HeroSection({ isLoggedIn }: { isLoggedIn?: boolean }) {
    const focusItems = [
        { icon: "fa-house", label: "Real Estate" },
        { icon: "fa-building", label: "Properties & Plots" },
        { icon: "fa-bed", label: "Stay & Rooms" },
        { icon: "fa-wallet", label: "Personal Financing" },
        { icon: "fa-graduation-cap", label: "Students" },
        { icon: "fa-users", label: "#kanelijocommuniti" },
        { icon: "fa-book-open", label: "Libraries" },
    ];

    // Tripled for seamless infinite marquee loop
    const tickerItems = [...focusItems, ...focusItems, ...focusItems];

    return (
        <div className="pt-4 pb-10 sm:pt-6 sm:pb-16">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">

                {/* Eyebrow and Community Pill */}
                <div className="flex items-center justify-center gap-2 mb-4 flex-wrap">
                    <Link
                        href="/referral"
                        className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FDECE7] text-[#D95338] text-[11px] font-black uppercase tracking-wider hover:brightness-95 transition-all shadow-2xs"
                    >
                        <span>🤝 #kanelijocommuniti · Earn via KRP</span>
                        <span>➜</span>
                    </Link>
                </div>

                <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-4">
                    REAL ESTATE · STAY · PERSONAL FINANCING · STUDENTS
                </p>

                {/* Editorial Serif Heading with dynamic Typewriter */}
                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif tracking-tight text-[#111111] leading-[1.12] mb-6 font-normal">
                    One home for <br className="hidden sm:inline" />
                    <TypewriterAnimation />
                    <span className="block mt-1 text-[#E05A38]">
                        in <DetectedCityText />
                    </span>
                </h1>

                <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl mx-auto mb-8">
                    Beyond room finding services &mdash; Kanelijo has opened wide into <strong className="text-stone-900 font-semibold">Real Estate</strong>, <strong className="text-stone-900 font-semibold">Personal Financing</strong>, <strong className="text-stone-900 font-semibold">Verified Stay</strong>, <strong className="text-stone-900 font-semibold">Students</strong>, and <strong className="text-[#D95338] font-semibold">#kanelijocommuniti</strong>.
                </p>

                {/* Animated Continuous Category Ribbon */}
                <div className="w-full overflow-hidden py-3 mb-10 border-y border-stone-200/70 bg-white/70 backdrop-blur-xs rounded-2xl shadow-2xs">
                    <div className="flex space-x-6 animate-marquee whitespace-nowrap text-xs font-bold uppercase tracking-wider text-stone-700">
                        {tickerItems.map((item, i) => (
                            <span key={i} className="inline-flex items-center gap-2">
                                <i className={`fa-solid ${item.icon} text-[#E05A38] text-xs`} />
                                <span className="text-stone-800">{item.label}</span>
                                <span className="text-stone-300 ml-4">•</span>
                            </span>
                        ))}
                    </div>
                </div>

                {/* Action Card — clean rounded-3xl white surface */}
                <div className="max-w-2xl mx-auto mb-12 p-8 sm:p-10 rounded-[36px] bg-white border border-stone-200/80 shadow-xs">
                    <div className="w-12 h-12 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mx-auto mb-4">
                        <i className="fa-solid fa-compass text-xl" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-serif text-[#111111] font-normal mb-2">
                        Explore Properties, Stay &amp; Personal Financing
                    </h2>
                    <p className="text-stone-500 text-xs sm:text-sm mb-6 max-w-md mx-auto">
                        Starting with zero-brokerage room finding, discover direct-owner properties, student stays, financing guidance, and #kanelijocommuniti across India.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link
                            href="/properties"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#111111] text-white font-bold text-sm hover:bg-black transition-transform active:scale-95 shadow-md"
                        >
                            <i className="fa-solid fa-building text-xs" />
                            <span>Explore Properties</span>
                        </Link>
                        <Link
                            href="/rooms"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white hover:bg-stone-50 border border-stone-200 text-stone-900 font-bold text-sm shadow-xs transition-transform active:scale-95"
                        >
                            <i className="fa-solid fa-bed text-xs" />
                            <span>Find Stay &amp; Rooms</span>
                        </Link>
                        <Link
                            href="/list-property"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#FDECE7] hover:brightness-95 text-[#D95338] font-bold text-sm transition-transform active:scale-95"
                        >
                            <i className="fa-solid fa-plus text-xs" />
                            <span>List Free</span>
                        </Link>
                    </div>
                    <p className="text-[11px] text-stone-400 mt-4 font-medium">
                        Properties &amp; Stays 100% Free · Zero Brokerage · Powered by #kanelijocommuniti
                    </p>
                </div>

                {/* 4 Stat Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 max-w-3xl mx-auto mb-12">
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">0%</div>
                        <div className="text-xs font-medium text-stone-500">brokerage fee</div>
                    </div>
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">200+</div>
                        <div className="text-xs font-medium text-stone-500">stays &amp; properties</div>
                    </div>
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">100%</div>
                        <div className="text-xs font-medium text-stone-500">free listings</div>
                    </div>
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">4</div>
                        <div className="text-xs font-medium text-stone-500">core pillars</div>
                    </div>
                </div>

                {/* Popular Pill Badges covering core offerings */}
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold mb-14">
                    <span className="text-stone-400 uppercase tracking-wider text-[11px] mr-1">Focus Areas:</span>
                    <Link
                        href="/properties"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 transition-all shadow-2xs"
                    >
                        <i className="fa-solid fa-building text-xs text-[#E05A38]" />
                        <span>Real Estate &amp; Plots</span>
                    </Link>
                    <Link
                        href="/rooms"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 transition-all shadow-2xs"
                    >
                        <i className="fa-solid fa-bed text-xs text-[#E05A38]" />
                        <span>Stay &amp; Rooms</span>
                    </Link>
                    <Link
                        href="/contact?subject=Personal+Financing"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 transition-all shadow-2xs"
                    >
                        <i className="fa-solid fa-wallet text-xs text-[#E05A38]" />
                        <span>Personal Financing</span>
                    </Link>
                    <Link
                        href="/education"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 transition-all shadow-2xs"
                    >
                        <i className="fa-solid fa-graduation-cap text-xs text-[#E05A38]" />
                        <span>Students</span>
                    </Link>
                    <Link
                        href="/referral"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FDECE7] border border-[#E05A38]/20 text-[#D95338] hover:brightness-95 transition-all shadow-2xs"
                    >
                        <i className="fa-solid fa-users text-xs text-[#D95338]" />
                        <span>#kanelijocommuniti</span>
                    </Link>
                </div>

                {/* Hero Banner Card */}
                <div className="rounded-[36px] overflow-hidden border border-stone-200/80 shadow-xs bg-white text-left">
                    <div className="relative w-full h-64 sm:h-80 md:h-96">
                        <Image
                            src="/hero-banner.webp"
                            alt="Kanelijo — Real Estate, Stay, Personal Financing & #kanelijocommuniti"
                            fill
                            className="object-cover object-center"
                            priority
                            sizes="(max-width: 768px) 100vw, 1200px"
                        />
                        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white via-white/50 to-transparent" />
                    </div>
                    <div className="bg-white px-6 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-stone-100">
                        <p className="text-stone-500 text-xs sm:text-sm font-medium">
                            <span className="font-bold text-stone-900">Kane<span className="text-[#E83A30]">lijo</span></span> &mdash; Properties, Stay, Personal Financing &amp; <span className="text-[#D95338] font-bold">#kanelijocommuniti</span>
                        </p>
                        <DetailedCityFooter />
                    </div>
                </div>

            </div>
        </div>
    );
}
