export default function PropertiesLoading() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pb-24">
            {/* Header Skeleton */}
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-8 pb-7 sm:pt-10 sm:pb-8">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <div className="h-3 w-36 bg-[var(--border-subtle)] rounded animate-pulse mb-3" />
                            <div className="h-11 w-72 max-w-full bg-[var(--border-subtle)] rounded-xl animate-pulse mb-3" />
                            <div className="h-4 w-56 bg-[var(--border-subtle)] rounded animate-pulse" />
                        </div>
                        <div className="hidden sm:block h-10 w-44 bg-[var(--border-subtle)] rounded-full animate-pulse mt-2" />
                    </div>
                </div>
            </div>

            {/* Filter Bar Skeleton */}
            <div className="sticky top-[calc(4rem+env(safe-area-inset-top,0px))] z-30 bg-[var(--bg-glass)] backdrop-blur-2xl border-b border-[var(--border-subtle)]">
                <div className="max-w-6xl mx-auto px-4 py-3 space-y-3">
                    <div className="flex gap-2">
                        <div className="h-9 w-20 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                        <div className="h-9 w-20 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                    </div>
                    <div className="flex gap-2">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-7 w-16 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <div className="flex-1 h-9 bg-[var(--border-subtle)] rounded-xl animate-pulse" />
                        <div className="h-9 w-28 bg-[var(--border-subtle)] rounded-xl animate-pulse" />
                    </div>
                </div>
            </div>

            {/* Grid Skeleton */}
            <div className="max-w-6xl mx-auto px-4 py-6">
                <div className="h-5 w-32 bg-[var(--border-subtle)] rounded animate-pulse mb-6" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-[var(--bg-surface)] rounded-2xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                            <div className="aspect-[4/3] bg-[var(--border-subtle)] animate-pulse" />
                            <div className="p-5 space-y-3">
                                <div className="h-3 w-20 bg-[var(--border-subtle)] rounded animate-pulse" />
                                <div className="h-5 w-full bg-[var(--border-subtle)] rounded animate-pulse" />
                                <div className="flex gap-2">
                                    <div className="h-6 w-16 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                                    <div className="h-6 w-20 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                                </div>
                                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                                    <div className="h-7 w-24 bg-[var(--border-subtle)] rounded animate-pulse" />
                                    <div className="h-7 w-16 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
