export default function TrustAndSafetyLoading() {
    return (
        <div className="bg-[var(--bg-canvas)] min-h-screen py-10 sm:py-14 animate-pulse">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
                <div className="text-center space-y-3">
                    <div className="w-11 h-11 bg-[var(--border-subtle)] rounded-xl mx-auto" />
                    <div className="h-4 w-28 bg-[var(--border-subtle)] rounded-full mx-auto" />
                    <div className="h-9 w-64 bg-[var(--border-subtle)] rounded-xl mx-auto" />
                    <div className="h-4 w-80 bg-[var(--border-subtle)] rounded mx-auto" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
                            <div className="w-9 h-9 bg-[var(--border-subtle)] rounded-xl" />
                            <div className="h-5 w-32 bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                        </div>
                    ))}
                </div>
                <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-8 space-y-4">
                    <div className="h-6 w-44 bg-[var(--border-subtle)] rounded" />
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-14 bg-[var(--border-subtle)] rounded-xl" />
                    ))}
                </div>
                <div className="bg-[#FAF0E9] dark:bg-[#231B16] border border-[var(--border-subtle)] rounded-2xl h-28" />
            </div>
        </div>
    )
}
