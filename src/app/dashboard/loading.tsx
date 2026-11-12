export default function DashboardLoading() {
    return (
        <div className="min-h-screen bg-[#FAF9F6]">
            <div className="max-w-6xl mx-auto px-4 py-10">
                <div className="h-8 w-48 bg-stone-200 rounded animate-pulse mb-2" />
                <div className="h-4 w-64 bg-stone-100 rounded animate-pulse mb-8" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-6 space-y-3">
                            <div className="h-5 w-32 bg-stone-200 rounded animate-pulse" />
                            <div className="h-10 w-20 bg-stone-100 rounded animate-pulse" />
                            <div className="h-4 w-full bg-stone-100 rounded animate-pulse" />
                        </div>
                    ))}
                </div>
                <div className="mt-8 space-y-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-5 flex gap-4">
                            <div className="w-20 h-20 bg-stone-100 rounded-2xl animate-pulse flex-shrink-0" />
                            <div className="flex-1 space-y-2">
                                <div className="h-5 w-48 bg-stone-200 rounded animate-pulse" />
                                <div className="h-4 w-32 bg-stone-100 rounded animate-pulse" />
                                <div className="h-4 w-24 bg-stone-100 rounded animate-pulse" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
