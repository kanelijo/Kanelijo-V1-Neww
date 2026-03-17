export default function LoginLoading() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 animate-pulse">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 w-full max-w-md space-y-5">
                <div className="text-center space-y-2 mb-6">
                    <div className="h-10 w-10 bg-gray-200 rounded-full mx-auto" />
                    <div className="h-7 w-36 bg-gray-200 rounded mx-auto" />
                    <div className="h-4 w-48 bg-gray-100 rounded mx-auto" />
                </div>
                <div className="h-12 bg-gray-100 rounded-xl" />
                <div className="h-12 bg-gray-100 rounded-xl" />
                <div className="h-12 bg-gray-200 rounded-xl" />
                <div className="h-4 w-48 bg-gray-100 rounded mx-auto" />
            </div>
        </div>
    )
}
