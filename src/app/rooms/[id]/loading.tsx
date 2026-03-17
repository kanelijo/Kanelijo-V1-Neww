export default function RoomDetailLoading() {
    return (
        <div className="bg-gray-50 min-h-screen pt-20 pb-20 animate-pulse">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Gallery */}
                <div className="h-72 md:h-[420px] bg-gray-200 rounded-3xl mb-8" />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left: details */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-4">
                            <div className="h-8 w-3/4 bg-gray-200 rounded" />
                            <div className="h-5 w-1/2 bg-gray-100 rounded" />
                            <div className="flex gap-2 flex-wrap">
                                {[...Array(4)].map((_, i) => <div key={i} className="h-7 w-20 bg-gray-100 rounded-full" />)}
                            </div>
                        </div>
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-3">
                            <div className="h-6 w-32 bg-gray-200 rounded" />
                            <div className="h-4 w-full bg-gray-100 rounded" />
                            <div className="h-4 w-5/6 bg-gray-100 rounded" />
                            <div className="h-4 w-4/5 bg-gray-100 rounded" />
                        </div>
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                            <div className="h-6 w-32 bg-gray-200 rounded mb-4" />
                            <div className="grid grid-cols-2 gap-3">
                                {[...Array(6)].map((_, i) => <div key={i} className="h-8 bg-gray-100 rounded-xl" />)}
                            </div>
                        </div>
                    </div>
                    {/* Right: contact card */}
                    <div className="space-y-4">
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-4">
                            <div className="h-8 w-32 bg-gray-200 rounded" />
                            <div className="h-14 w-full bg-gray-200 rounded-2xl" />
                            <div className="h-14 w-full bg-gray-100 rounded-2xl" />
                            <div className="flex items-center gap-3 pt-2">
                                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                                <div className="space-y-1">
                                    <div className="h-4 w-28 bg-gray-200 rounded" />
                                    <div className="h-3 w-20 bg-gray-100 rounded" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                            <div className="h-6 w-24 bg-gray-200 rounded mb-4" />
                            <div className="h-48 bg-gray-100 rounded-xl" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
