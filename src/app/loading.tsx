// Homepage skeleton — shown while server fetches featured rooms, expansion data etc.
export default function HomeLoading() {
    return (
        <div className="bg-gray-50 min-h-screen animate-pulse">
            {/* Hero skeleton */}
            <div className="bg-gradient-to-br from-gray-200 to-gray-300 min-h-[85vh] flex items-center justify-center">
                <div className="text-center max-w-3xl px-4 space-y-5">
                    <div className="h-8 w-32 bg-white/40 rounded-full mx-auto" />
                    <div className="h-14 w-full bg-white/40 rounded-xl" />
                    <div className="h-14 w-3/4 bg-white/40 rounded-xl mx-auto" />
                    <div className="h-5 w-2/3 bg-white/30 rounded mx-auto" />
                    <div className="flex gap-4 justify-center mt-4">
                        <div className="h-14 w-40 bg-white/40 rounded-2xl" />
                        <div className="h-14 w-40 bg-white/20 rounded-2xl" />
                    </div>
                </div>
            </div>
            {/* Featured rooms strip skeleton */}
            <div className="py-16 px-6 max-w-7xl mx-auto">
                <div className="h-8 w-48 bg-gray-200 rounded mb-3 mx-auto" />
                <div className="h-4 w-64 bg-gray-100 rounded mb-10 mx-auto" />
                <div className="flex gap-5 overflow-hidden">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="w-64 h-72 flex-shrink-0 bg-gray-200 rounded-2xl" />
                    ))}
                </div>
            </div>
        </div>
    )
}
