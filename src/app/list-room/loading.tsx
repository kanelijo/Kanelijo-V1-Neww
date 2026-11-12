export default function ListRoomLoading() {
    return (
        <div className="bg-gray-50 min-h-screen pt-4 sm:pt-6 pb-20 animate-pulse">
            <div className="max-w-3xl mx-auto px-4 space-y-6">
                {/* Header */}
                <div className="text-center space-y-3 mb-8">
                    <div className="h-9 w-56 bg-gray-200 rounded mx-auto" />
                    <div className="h-4 w-72 bg-gray-100 rounded mx-auto" />
                </div>
                {/* Step indicators */}
                <div className="flex justify-center gap-3 mb-8">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className={`w-10 h-10 rounded-full ${i === 0 ? 'bg-gray-300' : 'bg-gray-200'}`} />
                    ))}
                </div>
                {/* Form card */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 space-y-6">
                    <div className="h-7 w-40 bg-gray-200 rounded" />
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="space-y-2">
                            <div className="h-4 w-28 bg-gray-200 rounded" />
                            <div className="h-12 bg-gray-100 rounded-xl" />
                        </div>
                    ))}
                    <div className="h-14 w-36 bg-gray-200 rounded-2xl" />
                </div>
            </div>
        </div>
    )
}
