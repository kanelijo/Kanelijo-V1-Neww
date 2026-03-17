export default function OwnerHandbookLoading() {
    return (
        <div className="bg-gray-50 min-h-screen pt-28 pb-20 animate-pulse">
            <div className="max-w-3xl mx-auto px-4 space-y-6">
                <div className="text-center space-y-3 mb-8">
                    <div className="h-9 w-56 bg-gray-200 rounded mx-auto" />
                    <div className="h-4 w-72 bg-gray-100 rounded mx-auto" />
                </div>
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-200 rounded-2xl flex-shrink-0" />
                            <div className="h-5 w-48 bg-gray-200 rounded" />
                        </div>
                        <div className="h-4 w-full bg-gray-100 rounded" />
                        <div className="h-4 w-5/6 bg-gray-100 rounded" />
                        <div className="h-4 w-3/4 bg-gray-100 rounded" />
                    </div>
                ))}
            </div>
        </div>
    )
}
