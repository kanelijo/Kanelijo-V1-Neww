// Reusable skeleton for content-heavy static pages (contact, about, join, trust)
function SkeletonSection({ lines = 3 }) {
    return (
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-3">
            <div className="h-6 w-40 bg-gray-200 rounded" />
            {[...Array(lines)].map((_, i) => (
                <div key={i} className={`h-4 bg-gray-100 rounded ${i === lines - 1 ? 'w-3/4' : 'w-full'}`} />
            ))}
        </div>
    )
}

export default function ContactLoading() {
    return (
        <div className="bg-gray-50 min-h-screen pt-28 pb-20 animate-pulse">
            <div className="max-w-3xl mx-auto px-4 space-y-6">
                <div className="text-center space-y-3 mb-8">
                    <div className="h-9 w-40 bg-gray-200 rounded mx-auto" />
                    <div className="h-4 w-64 bg-gray-100 rounded mx-auto" />
                </div>
                {/* Contact cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-3">
                            <div className="w-12 h-12 bg-gray-200 rounded-2xl" />
                            <div className="h-5 w-24 bg-gray-200 rounded" />
                            <div className="h-4 w-36 bg-gray-100 rounded" />
                        </div>
                    ))}
                </div>
                <SkeletonSection lines={4} />
            </div>
        </div>
    )
}
