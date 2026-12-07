// Icons powered by Font Awesome Kit

export default function FeaturesHighlight() {
    const features = [
        {
            icon: <i className="fa-solid fa-building text-lg" />,
            title: "Real Estate & Properties",
            desc: "Buy, sell, or rent verified homes, flats, plots, and commercial halls with zero brokerage and direct owner contact.",
        },
        {
            icon: <i className="fa-solid fa-bed text-lg" />,
            title: "Verified Stay (Initial Stage)",
            desc: "Room finding is where Kanelijo started — discover verified rooms, PGs, and hostels completely free with direct calls to owners.",
        },
        {
            icon: <i className="fa-solid fa-wallet text-lg" />,
            title: "Personal Financing",
            desc: "Expanding wide into accessible personal financing solutions built to support students, property buyers, and everyday milestones.",
        },
        {
            icon: <i className="fa-solid fa-users text-lg" />,
            title: "Students & #kanelijocommuniti",
            desc: "An India-wide student ecosystem linking libraries, coachings, essentials, and peer rewards inside #kanelijocommuniti.",
        },
    ];

    return (
        <section className="text-left">
            <div className="mb-8">
                <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                    BEYOND ROOM FINDING
                </p>
                <h2 className="text-3xl sm:text-4xl font-serif text-[#111111] font-normal mb-2">
                    The expanded Kanelijo vision
                </h2>
                <p className="text-sm sm:text-base text-stone-600 max-w-2xl leading-relaxed">
                    Room finding services were just stage one. Today, Kanelijo is built around four core pillars: Properties, Stay, Personal Financing, and #kanelijocommuniti.
                </p>
            </div>

            {/* Feature Cards */}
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
