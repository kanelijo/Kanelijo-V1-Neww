export default function AboutLoading() {
    return (
        <div className="bg-[var(--bg-canvas)] min-h-screen py-12 sm:py-16 animate-pulse">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                    <div className="h-6 w-32 bg-[var(--border-subtle)] rounded-full mx-auto" />
                    <div className="h-12 w-3/4 bg-[var(--border-subtle)] rounded-xl mx-auto" />
                    <div className="h-5 w-2/3 bg-[var(--border-subtle)] rounded mx-auto" />
                </div>
                {/* Hero banner card */}
                <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[24px] h-72 sm:h-80" />
                {/* Pillars grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[20px] p-6 space-y-3">
                            <div className="w-10 h-10 bg-[var(--border-subtle)] rounded-xl" />
                            <div className="h-5 w-36 bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-4/5 bg-[var(--border-subtle)] rounded" />
                        </div>
                    ))}
                </div>
                <div className="bg-[#0B0B0F] border border-white/10 rounded-[24px] h-48" />
            </div>
        </div>
    )
}
