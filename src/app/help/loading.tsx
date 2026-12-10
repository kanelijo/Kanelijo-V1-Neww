export default function HelpLoading() {
    return (
        <div className="bg-[var(--bg-canvas)] min-h-screen py-12 sm:py-16 animate-pulse">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-10 space-y-3">
                    <div className="h-5 w-32 bg-[var(--border-subtle)] rounded-full mx-auto" />
                    <div className="h-10 w-56 bg-[var(--border-subtle)] rounded-xl mx-auto" />
                    <div className="h-4 w-80 bg-[var(--border-subtle)] rounded mx-auto" />
                </div>
                {/* Support obsidian card */}
                <div className="bg-[#0B0B0F] border border-white/10 rounded-[24px] h-72 mb-10" />
                {/* Guides grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                    {[...Array(2)].map((_, i) => (
                        <div key={i} className="bg-[var(--bg-surface)] rounded-[20px] p-7 border border-[var(--border-subtle)] space-y-3">
                            <div className="w-11 h-11 bg-[var(--border-subtle)] rounded-xl" />
                            <div className="h-6 w-40 bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                        </div>
                    ))}
                </div>
                {/* FAQ items */}
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="bg-[var(--bg-surface)] rounded-[20px] p-5 border border-[var(--border-subtle)] space-y-2">
                            <div className="h-5 w-3/4 bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
