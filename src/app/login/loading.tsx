export default function LoginLoading() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center px-4 animate-pulse">
            <div className="bg-[var(--bg-surface)] rounded-[24px] shadow-[var(--shadow-glass)] border border-[var(--border-subtle)] p-8 w-full max-w-md space-y-5">
                <div className="text-center space-y-2.5 mb-6">
                    <div className="h-9 w-9 bg-[var(--border-strong)] rounded-xl mx-auto" />
                    <div className="h-7 w-36 bg-[var(--border-strong)] rounded-lg mx-auto" />
                    <div className="h-4 w-48 bg-[var(--border-subtle)] rounded-md mx-auto" />
                </div>
                <div className="h-11 bg-[var(--border-subtle)] rounded-full" />
                <div className="h-11 bg-[var(--border-subtle)] rounded-lg" />
                <div className="h-11 bg-[var(--border-subtle)] rounded-lg" />
                <div className="h-11 bg-[var(--border-strong)] rounded-full" />
                <div className="h-4 w-48 bg-[var(--border-subtle)] rounded-md mx-auto" />
            </div>
        </div>
    )
}
