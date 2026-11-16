export default function ListPropertyLoading() {
    return (
        <div className="min-h-screen bg-gray-50 pt-4 sm:pt-6 pb-12 relative">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8 text-center flex flex-col items-center">
                    <div className="h-6 w-56 bg-emerald-100/60 rounded-full animate-pulse mb-3" />
                    <div className="h-9 w-72 bg-gray-200 rounded-xl animate-pulse mb-2" />
                    <div className="h-4 w-96 max-w-full bg-gray-200 rounded animate-pulse" />
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
                    <div className="h-5 w-40 bg-gray-200 rounded animate-pulse" />
                    <div className="grid grid-cols-3 gap-3">
                        <div className="h-16 bg-gray-100 rounded-2xl animate-pulse" />
                        <div className="h-16 bg-gray-100 rounded-2xl animate-pulse" />
                        <div className="h-16 bg-gray-100 rounded-2xl animate-pulse" />
                    </div>
                    <div className="space-y-3">
                        <div className="h-4 w-28 bg-gray-100 rounded animate-pulse" />
                        <div className="h-12 bg-gray-100 rounded-2xl animate-pulse" />
                    </div>
                    <div className="space-y-3">
                        <div className="h-4 w-28 bg-gray-100 rounded animate-pulse" />
                        <div className="h-12 bg-gray-100 rounded-2xl animate-pulse" />
                    </div>
                </div>
            </div>
        </div>
    )
}
