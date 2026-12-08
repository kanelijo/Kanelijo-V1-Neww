export default function RoomsLoading() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] pb-24">
            {/* Header Skeleton */}
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-8 pb-8 sm:pt-10 sm:pb-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="h-3 w-48 bg-[var(--border-subtle)] rounded animate-pulse mb-3" />
                    <div className="h-11 w-80 max-w-full bg-[var(--border-subtle)] rounded-xl animate-pulse mb-3" />
                    <div className="h-5 w-96 max-w-full bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                </div>
            </div>

            {/* Content Skeleton */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10">
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    {/* Filter Sidebar Skeleton */}
                    <div className="w-full lg:w-80 flex-shrink-0 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[24px] p-6 shadow-[var(--shadow-bento)]">
                        <div className="h-5 w-24 bg-[var(--border-subtle)] rounded animate-pulse mb-6" />
                        <div className="space-y-3">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="h-10 bg-[var(--border-subtle)] rounded-xl animate-pulse" />
                            ))}
                        </div>
                    </div>

                    {/* Results Skeleton */}
                    <div className="flex-1 w-full pt-2 lg:pt-0">
                        <div className="h-6 w-36 bg-[var(--border-subtle)] rounded animate-pulse mb-6" />
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-[var(--bg-surface)] rounded-xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                                    <div className="h-52 bg-[var(--border-subtle)] animate-pulse" />
                                    <div className="p-5 space-y-3">
                                        <div className="h-5 w-full bg-[var(--border-subtle)] rounded animate-pulse" />
                                        <div className="h-4 w-3/4 bg-[var(--border-subtle)] rounded animate-pulse" />
                                        <div className="flex gap-2 pt-1">
                                            <div className="h-6 w-16 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                                            <div className="h-6 w-16 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                                        </div>
                                        <div className="h-7 w-28 bg-[var(--border-subtle)] rounded-lg animate-pulse mt-2" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
