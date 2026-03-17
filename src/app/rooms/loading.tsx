export default function RoomsLoading() {
    return (
        <div className="bg-gray-50 min-h-screen pb-24 animate-pulse">
            {/* Header */}
            <div className="bg-gradient-to-r from-gray-300 to-gray-200 pt-28 pb-14 px-4">
                <div className="max-w-7xl mx-auto text-center space-y-4">
                    <div className="h-12 w-80 bg-white/40 rounded-xl mx-auto" />
                    <div className="h-5 w-96 bg-white/30 rounded mx-auto" />
                </div>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-[-30px]">
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    {/* Sidebar */}
                    <aside className="w-full lg:w-80 flex-shrink-0">
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-5">
                            <div className="h-6 w-24 bg-gray-200 rounded" />
                            {[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded-xl" />)}
                        </div>
                    </aside>
                    {/* Room cards */}
                    <main className="flex-1 w-full pt-8 lg:pt-0">
                        <div className="h-8 w-36 bg-gray-200 rounded mb-6" />
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-md">
                                    <div className="h-52 bg-gray-200" />
                                    <div className="p-4 space-y-3">
                                        <div className="h-5 w-3/4 bg-gray-200 rounded" />
                                        <div className="h-4 w-1/2 bg-gray-100 rounded" />
                                        <div className="flex gap-2">
                                            {[...Array(3)].map((_, j) => <div key={j} className="h-6 w-16 bg-gray-100 rounded-lg" />)}
                                        </div>
                                        <div className="flex justify-between pt-1">
                                            <div className="h-6 w-24 bg-gray-200 rounded" />
                                            <div className="h-6 w-20 bg-gray-100 rounded" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    )
}
