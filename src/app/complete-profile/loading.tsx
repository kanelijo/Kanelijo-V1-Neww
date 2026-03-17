export default function CompleteProfileLoading() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 animate-pulse">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 w-full max-w-lg space-y-6">
                <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto" />
                    <div className="h-7 w-44 bg-gray-200 rounded mx-auto" />
                    <div className="h-4 w-64 bg-gray-100 rounded mx-auto" />
                </div>
                {/* Role toggle */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="h-20 bg-gray-100 rounded-2xl" />
                    <div className="h-20 bg-gray-100 rounded-2xl" />
                </div>
                {[...Array(2)].map((_, i) => (
                    <div key={i} className="space-y-2">
                        <div className="h-4 w-28 bg-gray-200 rounded" />
                        <div className="h-12 bg-gray-100 rounded-xl" />
                    </div>
                ))} 
                <div className="h-12 bg-gray-200 rounded-xl" />
            </div>
        </div>
    )
}
