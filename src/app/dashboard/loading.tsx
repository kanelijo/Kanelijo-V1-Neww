export default function DashboardLoading() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)]">
            <div className="max-w-6xl mx-auto px-4 py-10">
                <div className="h-8 w-48 bg-[var(--border-subtle)] rounded-lg animate-pulse mb-2" />
                <div className="h-4 w-64 bg-[var(--border-subtle)] rounded-lg animate-pulse mb-8" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] p-5 space-y-3">
                            <div className="h-5 w-32 bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                            <div className="h-10 w-20 bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                        </div>
                    ))}
                </div>
                <div className="mt-6 space-y-3">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] p-4 flex gap-4">
                            <div className="w-16 h-16 bg-[var(--border-subtle)] rounded-lg animate-pulse flex-shrink-0" />
                            <div className="flex-1 space-y-2">
                                <div className="h-5 w-48 bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                                <div className="h-4 w-32 bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                                <div className="h-4 w-24 bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
