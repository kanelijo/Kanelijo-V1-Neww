export default function PropertyDetailLoading() {
    return (
        <div className="min-h-screen bg-[#FAF9F6] pb-28">
            {/* Top Navigation Bar Skeleton */}
            <div className="bg-[#FAF9F6]/95 backdrop-blur-md border-b border-stone-200/80 sticky top-0 z-30">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
                    <div className="h-4 w-32 bg-stone-200 rounded animate-pulse" />
                    <div className="h-8 w-24 bg-stone-200 rounded-full animate-pulse" />
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
                {/* Image Gallery Skeleton */}
                <div className="mb-6">
                    <div className="aspect-[16/10] md:aspect-video w-full bg-stone-200 rounded-3xl animate-pulse" />
                </div>

                {/* Two-Column Layout Skeleton */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column (2 Cols) */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Header Info Card */}
                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/80 shadow-xs space-y-4">
                            <div className="flex gap-2">
                                <div className="h-6 w-24 bg-stone-200 rounded-full animate-pulse" />
                                <div className="h-6 w-20 bg-stone-100 rounded-full animate-pulse" />
                                <div className="h-6 w-24 bg-stone-100 rounded-full animate-pulse" />
                            </div>

                            <div className="h-9 w-3/4 bg-stone-200 rounded-xl animate-pulse" />
                            <div className="h-4 w-1/2 bg-stone-100 rounded animate-pulse" />

                            {/* Measured Area & Rate Card Skeleton */}
                            <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-100 flex flex-wrap items-center justify-between gap-4">
                                <div className="space-y-2">
                                    <div className="h-3 w-24 bg-amber-200/60 rounded animate-pulse" />
                                    <div className="h-8 w-36 bg-amber-200/80 rounded animate-pulse" />
                                </div>
                                <div className="space-y-2">
                                    <div className="h-3 w-24 bg-amber-200/60 rounded animate-pulse" />
                                    <div className="h-7 w-28 bg-amber-200/80 rounded animate-pulse" />
                                </div>
                                <div className="space-y-2">
                                    <div className="h-3 w-24 bg-amber-200/60 rounded animate-pulse" />
                                    <div className="h-8 w-36 bg-amber-200/80 rounded animate-pulse" />
                                </div>
                            </div>
                        </div>

                        {/* Specs Grid Skeleton */}
                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/80 shadow-xs">
                            <div className="h-5 w-44 bg-stone-200 rounded animate-pulse mb-6" />
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="h-3 w-16 bg-stone-100 rounded animate-pulse" />
                                        <div className="h-5 w-24 bg-stone-200 rounded animate-pulse" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Description Skeleton */}
                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/80 shadow-xs space-y-3">
                            <div className="h-5 w-36 bg-stone-200 rounded animate-pulse mb-4" />
                            <div className="h-4 w-full bg-stone-100 rounded animate-pulse" />
                            <div className="h-4 w-5/6 bg-stone-100 rounded animate-pulse" />
                            <div className="h-4 w-4/6 bg-stone-100 rounded animate-pulse" />
                        </div>
                    </div>

                    {/* Right Column Sticky Card Skeleton */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-xs space-y-5">
                            <div className="space-y-2">
                                <div className="h-3 w-20 bg-stone-100 rounded animate-pulse" />
                                <div className="h-10 w-40 bg-stone-200 rounded-xl animate-pulse" />
                                <div className="h-4 w-28 bg-orange-100 rounded animate-pulse" />
                            </div>

                            <div className="h-px bg-stone-100 w-full" />

                            {/* Owner info */}
                            <div className="flex items-center gap-3 bg-stone-50 p-3.5 rounded-2xl border border-stone-200/60">
                                <div className="w-11 h-11 bg-stone-200 rounded-full animate-pulse shrink-0" />
                                <div className="space-y-1.5 flex-1">
                                    <div className="h-4 w-28 bg-stone-200 rounded animate-pulse" />
                                    <div className="h-3 w-20 bg-green-100 rounded animate-pulse" />
                                </div>
                            </div>

                            {/* Buttons */}
                            <div className="space-y-2.5">
                                <div className="h-12 w-full bg-stone-800 rounded-2xl animate-pulse" />
                                <div className="h-12 w-full bg-emerald-600/80 rounded-2xl animate-pulse" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
