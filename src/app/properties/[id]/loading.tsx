export default function PropertyDetailLoading() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pb-28">
            {/* Top Navigation Bar Skeleton */}
            <div className="bg-[var(--bg-glass)] backdrop-blur-2xl border-b border-[var(--border-subtle)] sticky top-[calc(4rem+env(safe-area-inset-top,0px))] z-30">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
                    <div className="h-4 w-32 bg-[var(--border-subtle)] rounded animate-pulse" />
                    <div className="h-8 w-24 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
                {/* Image Gallery Skeleton */}
                <div className="mb-6">
                    <div className="aspect-[16/10] md:aspect-video w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[24px] animate-pulse" />
                </div>

                {/* Two-Column Layout Skeleton */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column (2 Cols) */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Header Info Card */}
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] space-y-4">
                            <div className="flex gap-2">
                                <div className="h-6 w-24 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                                <div className="h-6 w-20 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                                <div className="h-6 w-24 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                            </div>

                            <div className="h-9 w-3/4 bg-[var(--border-subtle)] rounded-xl animate-pulse" />
                            <div className="h-4 w-1/2 bg-[var(--border-subtle)] rounded animate-pulse" />

                            {/* Measured Area & Rate Card Skeleton */}
                            <div className="p-5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
                                <div className="space-y-2">
                                    <div className="h-3 w-24 bg-[var(--border-subtle)] rounded animate-pulse" />
                                    <div className="h-8 w-36 bg-[var(--border-subtle)] rounded animate-pulse" />
                                </div>
                                <div className="space-y-2">
                                    <div className="h-3 w-24 bg-[var(--border-subtle)] rounded animate-pulse" />
                                    <div className="h-7 w-28 bg-[var(--border-subtle)] rounded animate-pulse" />
                                </div>
                                <div className="space-y-2">
                                    <div className="h-3 w-24 bg-[var(--border-subtle)] rounded animate-pulse" />
                                    <div className="h-8 w-36 bg-[var(--border-subtle)] rounded animate-pulse" />
                                </div>
                            </div>
                        </div>

                        {/* Specs Grid Skeleton */}
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                            <div className="h-5 w-44 bg-[var(--border-subtle)] rounded animate-pulse mb-6" />
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="h-3 w-16 bg-[var(--border-subtle)] rounded animate-pulse" />
                                        <div className="h-5 w-24 bg-[var(--border-subtle)] rounded animate-pulse" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Description Skeleton */}
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 sm:p-7 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] space-y-3">
                            <div className="h-5 w-36 bg-[var(--border-subtle)] rounded animate-pulse mb-4" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded animate-pulse" />
                            <div className="h-4 w-5/6 bg-[var(--border-subtle)] rounded animate-pulse" />
                            <div className="h-4 w-4/6 bg-[var(--border-subtle)] rounded animate-pulse" />
                        </div>
                    </div>

                    {/* Right Column Sticky Card Skeleton */}
                    <div className="lg:col-span-1">
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] space-y-5">
                            <div className="space-y-2">
                                <div className="h-3 w-20 bg-[var(--border-subtle)] rounded animate-pulse" />
                                <div className="h-10 w-40 bg-[var(--border-subtle)] rounded-xl animate-pulse" />
                                <div className="h-4 w-28 bg-[var(--border-subtle)] rounded animate-pulse" />
                            </div>

                            <div className="h-px bg-[var(--border-subtle)] w-full" />

                            {/* Owner info */}
                            <div className="flex items-center gap-3 bg-[var(--bg-canvas)] p-3.5 rounded-xl border border-[var(--border-subtle)]">
                                <div className="w-11 h-11 bg-[var(--border-subtle)] rounded-full animate-pulse shrink-0" />
                                <div className="space-y-1.5 flex-1">
                                    <div className="h-4 w-28 bg-[var(--border-subtle)] rounded animate-pulse" />
                                    <div className="h-3 w-20 bg-[var(--border-subtle)] rounded animate-pulse" />
                                </div>
                            </div>

                            {/* Buttons */}
                            <div className="space-y-2.5">
                                <div className="h-12 w-full bg-[var(--border-subtle)] rounded-full animate-pulse" />
                                <div className="h-12 w-full bg-[var(--border-subtle)] rounded-full animate-pulse" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
