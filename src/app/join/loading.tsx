export default function JoinLoading() {
    return (
        <div className="bg-[var(--bg-canvas)] min-h-screen py-12 sm:py-16 animate-pulse">
            <div className="max-w-4xl mx-auto px-4 text-center space-y-4 mb-16">
                <div className="h-6 w-40 bg-[var(--border-subtle)] rounded-full mx-auto" />
                <div className="h-12 w-3/4 bg-[var(--border-subtle)] rounded-xl mx-auto" />
                <div className="h-5 w-80 bg-[var(--border-subtle)] rounded mx-auto" />
            </div>
            <div className="max-w-5xl mx-auto px-4 space-y-36 py-10">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className={`flex ${i % 2 === 0 ? 'justify-end' : 'justify-start'} pl-20 md:pl-0`}>
                        <div className="bg-[var(--bg-surface)] rounded-[24px] p-8 border border-[var(--border-subtle)] w-full max-w-sm shadow-[var(--shadow-bento)] space-y-4">
                            <div className="h-1.5 w-full bg-[var(--border-subtle)] rounded-full" />
                            <div className="w-11 h-11 bg-[var(--border-subtle)] rounded-xl" />
                            <div className="h-6 w-48 bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-full bg-[var(--border-subtle)] rounded" />
                            <div className="h-4 w-4/5 bg-[var(--border-subtle)] rounded" />
                            <div className="flex gap-2 flex-wrap">
                                {[...Array(3)].map((_, j) => <div key={j} className="h-6 w-16 bg-[var(--border-subtle)] rounded-full" />)}
                            </div>
                            <div className="h-9 w-28 bg-[var(--border-subtle)] rounded-full" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
