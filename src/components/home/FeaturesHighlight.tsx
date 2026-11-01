import { ShieldCheck, IndianRupee, SearchCheck, HeartHandshake } from "lucide-react";

export default function FeaturesHighlight() {
    const features = [
        {
            icon: <IndianRupee className="w-5 h-5 stroke-[2.2]" />,
            title: "Free Listings for Owners",
            desc: "Property owner? List up to 2 rooms completely free — no hidden charges, zero broker commissions. Direct calls from students.",
        },
        {
            icon: <ShieldCheck className="w-5 h-5 stroke-[2.2]" />,
            title: "100% In-Person Verified",
            desc: "We personally verify every owner and property in person. Move in with complete peace of mind knowing the listing is real.",
        },
        {
            icon: <SearchCheck className="w-5 h-5 stroke-[2.2]" />,
            title: "Direct Owner Connect",
            desc: "No middlemen, no hidden fees. Call or WhatsApp the landlord directly, arrange visits, and finalize on your terms.",
        },
        {
            icon: <HeartHandshake className="w-5 h-5 stroke-[2.2]" />,
            title: "Student-First Mission",
            desc: "Built by students who experienced the struggle of finding a trustworthy room in a new town firsthand.",
        },
    ];

    return (
        <section className="text-left">
            <div className="mb-8">
                <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                    TRANSPARENT & DIRECT
                </p>
                <h2 className="text-3xl sm:text-4xl font-serif text-[#111111] font-normal mb-2">
                    Why choose Kanelijo
                </h2>
                <p className="text-sm sm:text-base text-stone-600 max-w-xl leading-relaxed">
                    Transparent, verified, and free of broker fees. Everything you need to settle into your college city with ease.
                </p>
            </div>

            {/* Feature Cards matching SecureBox "What's inside" */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {features.map((f, i) => (
                    <div
                        key={i}
                        className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs hover:border-stone-300 hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                    >
                        <div>
                            <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mb-4">
                                {f.icon}
                            </div>
                            <h3 className="text-base font-bold text-[#111111] mb-2">
                                {f.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                                {f.desc}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
