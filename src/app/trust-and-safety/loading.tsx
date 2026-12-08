export default function TrustAndSafetyLoading() {
    return (
        <div className="bg-[var(--bg-canvas)] min-h-screen py-12 sm:py-16 animate-pulse">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
                <div className="text-center space-y-3 mb-10">
                    <div className="w-12 h-12 bg-[var(--border-subtle)] rounded-2xl mx-auto" />
                    <div className="h-4 w-32 bg-[var(--border-subtle)] rounded-full mx-auto" />
                    <div className="h-9 w-64 bg-[var(--border-subtle)] rounded-xl mx-auto" />
                    <div className="h-4 w-80 bg-[var(--border-subtle)] rounded mx-auto" />
                </div>
                {/* Protection cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="rounded-[20px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-3">
                            <div className="w-10 h-10 bg-[var(--border-subtle)] rounded-xl" />
                            <div className="h-5 w-32 bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-4/5 bg-[var(--border-subtle)] rounded" />
                        </div>
                    ))}
                </div>
                {/* PolicyShell section */}
                <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[24px] p-6 sm:p-10 space-y-4">
                    <div className="h-6 w-44 bg-[var(--border-subtle)] rounded" />
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex gap-3 items-start">
                            <div className="w-4 h-4 bg-[var(--border-subtle)] rounded-full flex-shrink-0 mt-1" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                        </div>
                    ))}
                </div>
                <div className="bg-[#0B0B0F] border border-white/10 rounded-[24px] h-32" />
            </div>
        </div>
    )
}
