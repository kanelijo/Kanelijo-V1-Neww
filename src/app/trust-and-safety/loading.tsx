export default function TrustAndSafetyLoading() {
    return (
        <div className="bg-white min-h-screen pt-28 pb-20 animate-pulse">
            <div className="max-w-4xl mx-auto px-4 space-y-8">
                <div className="text-center space-y-3 mb-10">
                    <div className="h-8 w-56 bg-gray-200 rounded mx-auto" />
                    <div className="h-4 w-72 bg-gray-100 rounded mx-auto" />
                </div>
                {/* Protection cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="rounded-3xl border border-gray-100 p-6 space-y-3">
                            <div className="w-10 h-10 bg-gray-200 rounded-2xl" />
                            <div className="h-5 w-32 bg-gray-200 rounded" />
                            <div className="h-4 w-full bg-gray-100 rounded" />
                            <div className="h-4 w-4/5 bg-gray-100 rounded" />
                        </div>
                    ))}
                </div>
                {/* Rules section */}
                <div className="bg-gray-50 rounded-3xl p-8 space-y-4">
                    <div className="h-6 w-40 bg-gray-200 rounded" />
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex gap-3 items-start">
                            <div className="w-5 h-5 bg-gray-200 rounded-full flex-shrink-0 mt-0.5" />
                            <div className="h-4 w-full bg-gray-100 rounded" />
                        </div>
                    ))}
                </div>
                <div className="bg-gray-900 rounded-3xl h-32" />
            </div>
        </div>
    )
}
