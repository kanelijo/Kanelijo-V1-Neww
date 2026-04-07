export default function RoomsLoading() {
    return (
        <div className="min-h-screen bg-white pb-24">
            {/* Header Skeleton — matches actual white header */}
            <div className="border-b border-gray-200 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
                    <div className="h-10 md:h-12 w-64 md:w-96 bg-gray-200 rounded-xl mb-4" />
                    <div className="h-5 w-full max-w-lg bg-gray-100 rounded-lg" />
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    
                    {/* Sidebar Skeleton */}
                    <aside className="w-full lg:w-80 flex-shrink-0 z-10">
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-5 animate-pulse">
                            <div className="h-6 w-32 bg-gray-200 rounded" />
                            {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded-xl" />)}
                        </div>
                    </aside>

                    {/* Room Grid Skeletons */}
                    <main className="flex-1 w-full pt-8 lg:pt-0">
                        <div className="animate-pulse mb-6 flex justify-between items-center">
                            <div className="h-8 w-48 bg-gray-200 rounded" />
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-gray-100 flex flex-col group animate-pulse">
                                    <div className="relative w-full aspect-[4/3] bg-gray-200" />
                                    
                                    <div className="p-5 flex flex-col flex-1">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="h-4 w-24 bg-gray-200 rounded" />
                                            <div className="h-5 w-12 bg-gray-100 rounded" />
                                        </div>
                                        
                                        <div className="h-5 w-3/4 bg-gray-300 rounded mb-2" />
                                        <div className="h-4 w-1/2 bg-gray-100 rounded mb-4" />
                                        
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {[...Array(3)].map((_, j) => (
                                                <div key={j} className="h-6 w-16 bg-gray-100 rounded-lg" />
                                            ))}
                                        </div>
                                        
                                        <div className="border-t border-gray-100 my-4" />
                                        
                                        <div className="flex justify-between items-end mt-auto">
                                            <div className="h-6 w-24 bg-gray-300 rounded" />
                                            <div className="h-8 w-20 bg-gray-200 rounded-xl" />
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
