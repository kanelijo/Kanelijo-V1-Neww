export default function RoomDetailLoading() {
    return (
        <div className="bg-[var(--bg-canvas)] min-h-screen pt-6 pb-20 animate-pulse">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Breadcrumb */}
                <div className="flex items-center justify-between mb-6">
                    <div className="h-4 w-56 bg-[var(--border-subtle)] rounded" />
                    <div className="h-8 w-24 bg-[var(--border-subtle)] rounded-full" />
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-8">
                    {/* Left: gallery + details */}
                    <div className="xl:col-span-2 space-y-6">
                        <div className="h-72 md:h-[420px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[24px]" />
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 border border-[var(--border-subtle)] space-y-4">
                            <div className="h-8 w-3/4 bg-[var(--border-subtle)] rounded-lg" />
                            <div className="h-5 w-1/2 bg-[var(--border-subtle)] rounded" />
                            <div className="flex gap-2 flex-wrap">
                                {[...Array(4)].map((_, i) => <div key={i} className="h-7 w-20 bg-[var(--border-subtle)] rounded-full" />)}
                            </div>
                        </div>
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 border border-[var(--border-subtle)] space-y-3">
                            <div className="h-6 w-36 bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-5/6 bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-4/5 bg-[var(--border-subtle)] rounded" />
                        </div>
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 border border-[var(--border-subtle)]">
                            <div className="h-6 w-36 bg-[var(--border-subtle)] rounded mb-4" />
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {[...Array(6)].map((_, i) => <div key={i} className="h-10 bg-[var(--border-subtle)] rounded-xl" />)}
                            </div>
                        </div>
                    </div>
                    {/* Right: contact card */}
                    <div className="space-y-4">
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 border border-[var(--border-subtle)] space-y-4">
                            <div className="h-9 w-36 bg-[var(--border-subtle)] rounded-lg" />
                            <div className="flex items-center gap-3 pt-2">
                                <div className="w-12 h-12 bg-[var(--border-subtle)] rounded-full" />
                                <div className="space-y-2">
                                    <div className="h-4 w-28 bg-[var(--border-subtle)] rounded" />
                                    <div className="h-3 w-20 bg-[var(--border-subtle)] rounded" />
                                </div>
                            </div>
                            <div className="h-12 w-full bg-[var(--border-subtle)] rounded-full" />
                            <div className="h-12 w-full bg-[var(--border-subtle)] rounded-full" />
                        </div>
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-6 border border-[var(--border-subtle)]">
                            <div className="h-6 w-28 bg-[var(--border-subtle)] rounded mx-auto mb-3" />
                            <div className="h-12 bg-[var(--border-subtle)] rounded-xl" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
