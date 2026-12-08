export default function EducationLoading() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pb-24">
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] pt-8 pb-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="h-8 w-24 bg-[var(--border-subtle)] rounded-full animate-pulse mb-4" />
                    <div className="h-3 w-40 bg-[var(--border-subtle)] rounded animate-pulse mb-3" />
                    <div className="h-11 w-72 max-w-full bg-[var(--border-subtle)] rounded-xl animate-pulse mb-3" />
                    <div className="h-5 w-96 max-w-full bg-[var(--border-subtle)] rounded animate-pulse" />
                </div>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                <div className="flex gap-2 mb-8">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-9 w-24 bg-[var(--border-subtle)] rounded-full animate-pulse" />
                    ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="bg-[var(--bg-surface)] rounded-xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                            <div className="aspect-[4/3] bg-[var(--border-subtle)] animate-pulse" />
                            <div className="p-5 space-y-2.5">
                                <div className="h-5 w-full bg-[var(--border-subtle)] rounded animate-pulse" />
                                <div className="h-4 w-3/4 bg-[var(--border-subtle)] rounded animate-pulse" />
                                <div className="h-6 w-20 bg-[var(--border-subtle)] rounded-full animate-pulse mt-3" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
