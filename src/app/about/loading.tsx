export default function AboutLoading() {
    return (
        <div className="bg-gray-50 min-h-screen pt-28 pb-20 animate-pulse">
            <div className="max-w-4xl mx-auto px-4 space-y-8">
                {/* Hero card */}
                <div className="bg-gradient-to-r from-gray-200 to-gray-300 rounded-3xl h-56" />
                {/* Content sections */}
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-3">
                        <div className="h-6 w-40 bg-gray-200 rounded" />
                        {[...Array(3)].map((_, j) => (
                            <div key={j} className={`h-4 bg-gray-100 rounded ${j === 2 ? 'w-2/3' : 'w-full'}`} />
                        ))}
                    </div>
                ))}
                {/* Team grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-3 text-center">
                            <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto" />
                            <div className="h-4 w-24 bg-gray-200 rounded mx-auto" />
                            <div className="h-3 w-20 bg-gray-100 rounded mx-auto" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
