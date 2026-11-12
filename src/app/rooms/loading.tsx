export default function RoomsLoading() {
    return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#1A1A1A] pb-24">
            {/* Header Skeleton */}
            <div className="border-b border-stone-200/80 bg-[#FAF9F6] pt-4 pb-7 sm:pt-6 sm:pb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="h-3 w-48 bg-stone-200 rounded animate-pulse mb-3" />
                    <div className="h-12 w-80 bg-stone-200 rounded animate-pulse mb-3" />
                    <div className="h-5 w-96 bg-stone-100 rounded animate-pulse" />
                </div>
            </div>

            {/* Content Skeleton */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    {/* Filter Sidebar Skeleton */}
                    <div className="w-full lg:w-80 flex-shrink-0 bg-white border border-stone-200/80 rounded-3xl p-6 shadow-xs">
                        <div className="h-5 w-24 bg-stone-100 rounded animate-pulse mb-6" />
                        <div className="space-y-3">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="h-10 bg-stone-100 rounded-2xl animate-pulse" />
                            ))}
                        </div>
                    </div>

                    {/* Results Skeleton */}
                    <div className="flex-1 w-full pt-4 lg:pt-0">
                        <div className="h-5 w-32 bg-stone-200 rounded animate-pulse mb-6" />
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-xs">
                                    <div className="aspect-[4/3] bg-stone-100 animate-pulse" />
                                    <div className="p-4 space-y-2">
                                        <div className="h-4 w-20 bg-stone-100 rounded animate-pulse" />
                                        <div className="h-5 w-full bg-stone-200 rounded animate-pulse" />
                                        <div className="h-4 w-3/4 bg-stone-100 rounded animate-pulse" />
                                        <div className="flex gap-2 pt-2">
                                            <div className="h-6 w-16 bg-stone-100 rounded-full animate-pulse" />
                                            <div className="h-6 w-16 bg-stone-100 rounded-full animate-pulse" />
                                        </div>
                                        <div className="h-6 w-24 bg-stone-200 rounded animate-pulse mt-2" />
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
