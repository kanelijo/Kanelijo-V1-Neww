export default function ListPropertyLoading() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-4 sm:pt-8 pb-12 relative">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8 text-center flex flex-col items-center">
                    <div className="h-6 w-56 bg-[#30D158]/15 rounded-full animate-pulse mb-3" />
                    <div className="h-9 w-72 bg-[var(--border-strong)] rounded-lg animate-pulse mb-2" />
                    <div className="h-4 w-96 max-w-full bg-[var(--border-subtle)] rounded animate-pulse" />
                </div>
                <div className="bg-[var(--bg-surface)] p-6 sm:p-8 rounded-[20px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)] space-y-6">
                    <div className="h-5 w-40 bg-[var(--border-strong)] rounded animate-pulse" />
                    <div className="grid grid-cols-3 gap-3">
                        <div className="h-20 bg-[var(--border-subtle)] rounded-xl animate-pulse" />
                        <div className="h-20 bg-[var(--border-subtle)] rounded-xl animate-pulse" />
                        <div className="h-20 bg-[var(--border-subtle)] rounded-xl animate-pulse" />
                    </div>
                    <div className="space-y-3">
                        <div className="h-3.5 w-28 bg-[var(--border-strong)] rounded animate-pulse" />
                        <div className="h-11 bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                    </div>
                    <div className="space-y-3">
                        <div className="h-3.5 w-28 bg-[var(--border-strong)] rounded animate-pulse" />
                        <div className="h-11 bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                    </div>
                </div>
            </div>
        </div>
    )
}
