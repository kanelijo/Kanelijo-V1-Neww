export default function ListRoomLoading() {
    return (
        <div className="bg-[var(--bg-canvas)] min-h-screen pt-4 sm:pt-8 pb-20 animate-pulse">
            <div className="max-w-3xl mx-auto px-4 space-y-6">
                {/* Header */}
                <div className="text-center space-y-3 mb-8">
                    <div className="h-6 w-48 bg-[var(--border-subtle)] rounded-full mx-auto" />
                    <div className="h-9 w-56 bg-[var(--border-strong)] rounded-lg mx-auto" />
                    <div className="h-4 w-72 bg-[var(--border-subtle)] rounded mx-auto" />
                </div>
                {/* Step indicators */}
                <div className="flex justify-center gap-3 mb-8">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className={`w-9 h-9 rounded-full ${i === 0 ? 'bg-[var(--border-strong)]' : 'bg-[var(--border-subtle)]'}`} />
                    ))}
                </div>
                {/* Form card */}
                <div className="bg-[var(--bg-surface)] rounded-[20px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] p-6 sm:p-8 space-y-6">
                    <div className="h-6 w-40 bg-[var(--border-strong)] rounded" />
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="space-y-2">
                            <div className="h-3.5 w-28 bg-[var(--border-strong)] rounded" />
                            <div className="h-11 bg-[var(--border-subtle)] rounded-lg" />
                        </div>
                    ))}
                    <div className="h-11 w-36 bg-[var(--border-strong)] rounded-full" />
                </div>
            </div>
        </div>
    )
}
