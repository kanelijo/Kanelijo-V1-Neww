export default function CompleteProfileLoading() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center px-4 animate-pulse">
            <div className="bg-[var(--bg-surface)] rounded-[24px] shadow-[var(--shadow-glass)] border border-[var(--border-subtle)] p-8 w-full max-w-md space-y-6">
                <div className="text-center space-y-3">
                    <div className="w-12 h-12 bg-[var(--border-strong)] rounded-xl mx-auto" />
                    <div className="h-6 w-32 bg-[var(--border-subtle)] rounded-full mx-auto" />
                    <div className="h-7 w-48 bg-[var(--border-strong)] rounded-lg mx-auto" />
                    <div className="h-4 w-64 bg-[var(--border-subtle)] rounded-md mx-auto" />
                </div>
                <div className="space-y-2">
                    <div className="h-3.5 w-28 bg-[var(--border-strong)] rounded" />
                    <div className="h-12 bg-[var(--border-subtle)] rounded-lg" />
                </div>
                <div className="h-12 bg-[var(--border-strong)] rounded-full" />
            </div>
        </div>
    )
}
