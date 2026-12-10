export default function HelpLoading() {
    return (
        <div className="bg-[var(--bg-canvas)] min-h-screen py-10 sm:py-14 animate-pulse">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-10 space-y-3">
                    <div className="h-4 w-24 bg-[var(--border-subtle)] rounded-full mx-auto" />
                    <div className="h-9 w-52 bg-[var(--border-subtle)] rounded-xl mx-auto" />
                    <div className="h-4 w-72 bg-[var(--border-subtle)] rounded mx-auto" />
                </div>
                <div className="bg-[#EEF3ED] dark:bg-[#192018] border border-[var(--border-subtle)] rounded-2xl h-64 mb-10" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
                    {[...Array(2)].map((_, i) => (
                        <div key={i} className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-subtle)] space-y-3">
                            <div className="w-10 h-10 bg-[var(--border-subtle)] rounded-xl" />
                            <div className="h-5 w-36 bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                        </div>
                    ))}
                </div>
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-subtle)] space-y-2">
                            <div className="h-5 w-3/4 bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
