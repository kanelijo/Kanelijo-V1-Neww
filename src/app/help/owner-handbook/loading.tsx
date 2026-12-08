export default function OwnerHandbookLoading() {
    return (
        <div className="bg-[var(--bg-canvas)] min-h-screen py-12 sm:py-16 animate-pulse">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
                <div className="space-y-3 mb-8">
                    <div className="h-7 w-40 bg-[var(--border-subtle)] rounded-full" />
                    <div className="h-10 w-80 bg-[var(--border-subtle)] rounded-xl" />
                    <div className="h-4 w-full max-w-xl bg-[var(--border-subtle)] rounded" />
                </div>
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-[var(--bg-surface)] rounded-[20px] p-6 sm:p-8 border border-[var(--border-subtle)] space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 bg-[var(--border-subtle)] rounded-xl flex-shrink-0" />
                            <div className="h-5 w-48 bg-[var(--border-subtle)] rounded" />
                        </div>
                        <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                        <div className="h-4 w-5/6 bg-[var(--border-subtle)] rounded" />
                        <div className="h-4 w-3/4 bg-[var(--border-subtle)] rounded" />
                    </div>
                ))}
            </div>
        </div>
    )
}
