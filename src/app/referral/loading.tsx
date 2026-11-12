export default function ReferralLoading() {
    return (
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
            <div className="max-w-lg w-full px-4 py-10 space-y-4">
                <div className="h-8 w-48 bg-stone-200 rounded animate-pulse mx-auto" />
                <div className="h-5 w-72 bg-stone-100 rounded animate-pulse mx-auto" />
                <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm p-6 mt-6 space-y-4">
                    <div className="h-5 w-32 bg-stone-200 rounded animate-pulse" />
                    <div className="h-12 w-full bg-stone-100 rounded-2xl animate-pulse" />
                    <div className="h-10 w-full bg-stone-200 rounded-full animate-pulse" />
                </div>
            </div>
        </div>
    )
}
