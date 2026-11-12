export default function EducationLoading() {
    return (
        <div className="min-h-screen bg-[#FAF9F6]">
            <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14">
                <div className="h-3 w-40 bg-stone-200 rounded animate-pulse mb-3" />
                <div className="h-12 w-72 bg-stone-200 rounded animate-pulse mb-4" />
                <div className="h-5 w-96 bg-stone-100 rounded animate-pulse mb-10" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-sm">
                            <div className="aspect-video bg-stone-100 animate-pulse" />
                            <div className="p-5 space-y-2">
                                <div className="h-4 w-20 bg-stone-100 rounded animate-pulse" />
                                <div className="h-5 w-full bg-stone-200 rounded animate-pulse" />
                                <div className="h-4 w-3/4 bg-stone-100 rounded animate-pulse" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
