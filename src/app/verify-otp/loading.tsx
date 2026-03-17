export default function VerifyOtpLoading() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 animate-pulse">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 w-full max-w-md space-y-5">
                <div className="text-center space-y-3">
                    <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto" />
                    <div className="h-7 w-40 bg-gray-200 rounded mx-auto" />
                    <div className="h-4 w-56 bg-gray-100 rounded mx-auto" />
                </div>
                {/* OTP boxes */}
                <div className="flex gap-3 justify-center">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="w-11 h-14 bg-gray-100 rounded-xl" />
                    ))}
                </div>
                <div className="h-12 bg-gray-200 rounded-xl" />
                <div className="h-4 w-40 bg-gray-100 rounded mx-auto" />
            </div>
        </div>
    )
}
