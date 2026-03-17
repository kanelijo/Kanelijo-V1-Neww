// This file is the skeleton shown while dashboard data loads from the server.
// It prevents CLS by reserving the correct layout space before the real content arrives.
// Next.js automatically shows this while dashboard/page.tsx is loading.

export default function DashboardLoading() {
    return (
        <div className="bg-gray-50 min-h-screen pt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Tab Bar Skeleton */}
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 mb-6 p-2 flex gap-2 animate-pulse">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-10 flex-1 rounded-2xl bg-gray-100" />
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                    {/* Sidebar Skeleton */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 animate-pulse">
                            {/* Avatar */}
                            <div className="w-24 h-24 rounded-full bg-gray-200 mx-auto mb-4" />
                            <div className="h-5 w-32 bg-gray-200 rounded mx-auto mb-2" />
                            <div className="h-4 w-24 bg-gray-100 rounded mx-auto mb-6" />
                            {/* Menu items */}
                            <div className="space-y-3">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="h-10 bg-gray-100 rounded-xl" />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Main Content Skeleton */}
                    <div className="lg:col-span-3">
                        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 animate-pulse">
                            <div className="h-7 w-48 bg-gray-200 rounded mb-6" />

                            <div className="space-y-4">
                                <div className="h-12 bg-gray-100 rounded-xl" />
                                <div className="h-12 bg-gray-100 rounded-xl" />
                                <div className="h-12 bg-gray-100 rounded-xl" />
                                <div className="h-32 bg-gray-100 rounded-xl" />
                            </div>

                            {/* Card grid placeholder for properties tab */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="rounded-2xl overflow-hidden border border-gray-100">
                                        <div className="h-40 bg-gray-200" />
                                        <div className="p-4 space-y-2">
                                            <div className="h-4 w-3/4 bg-gray-200 rounded" />
                                            <div className="h-3 w-1/2 bg-gray-100 rounded" />
                                            <div className="h-3 w-1/3 bg-gray-100 rounded" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
