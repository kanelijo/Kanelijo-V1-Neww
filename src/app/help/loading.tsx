export default function HelpLoading() {
    return (
        <div className="bg-gray-50 min-h-screen pt-28 pb-20 animate-pulse">
            <div className="max-w-4xl mx-auto px-4">
                <div className="text-center mb-10 space-y-3">
                    <div className="h-9 w-48 bg-gray-200 rounded mx-auto" />
                    <div className="h-4 w-72 bg-gray-100 rounded mx-auto" />
                </div>
                {/* Tab bar */}
                <div className="flex gap-3 mb-8 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
                    {[...Array(3)].map((_, i) => <div key={i} className="flex-1 h-10 bg-gray-100 rounded-xl" />)}
                </div>
                {/* FAQ items */}
                <div className="space-y-4">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-2">
                            <div className="h-5 w-3/4 bg-gray-200 rounded" />
                            <div className="h-4 w-full bg-gray-100 rounded" />
                            <div className="h-4 w-5/6 bg-gray-100 rounded" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
