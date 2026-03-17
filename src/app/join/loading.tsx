export default function JoinLoading() {
    return (
        <div className="bg-gradient-to-b from-gray-50 to-white min-h-screen pt-28 pb-20 animate-pulse">
            <div className="max-w-4xl mx-auto px-4 text-center space-y-4 mb-16">
                <div className="h-6 w-32 bg-orange-100 rounded-full mx-auto" />
                <div className="h-14 w-3/4 bg-gray-200 rounded-xl mx-auto" />
                <div className="h-5 w-96 bg-gray-100 rounded mx-auto" />
            </div>
            <div className="max-w-5xl mx-auto px-4 space-y-40 py-10">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'} pl-20 md:pl-0`}>
                        <div className="bg-white rounded-3xl p-8 border border-gray-100 w-full max-w-sm shadow-lg space-y-4">
                            <div className="h-5 w-20 bg-gray-200 rounded-full" />
                            <div className="h-6 w-48 bg-gray-200 rounded" />
                            <div className="h-4 w-full bg-gray-100 rounded" />
                            <div className="h-4 w-4/5 bg-gray-100 rounded" />
                            <div className="flex gap-2 flex-wrap">
                                {[...Array(3)].map((_, j) => <div key={j} className="h-6 w-16 bg-gray-100 rounded-full" />)}
                            </div>
                            <div className="h-10 w-24 bg-gray-200 rounded-xl" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
