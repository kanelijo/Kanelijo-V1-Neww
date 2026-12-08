export default function ReferralLoading() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center">
            <div className="max-w-lg w-full px-4 py-10 space-y-4">
                <div className="h-7 w-48 bg-[var(--border-subtle)] rounded-lg animate-pulse mx-auto" />
                <div className="h-4 w-72 bg-[var(--border-subtle)] rounded-lg animate-pulse mx-auto" />
                <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] p-6 mt-6 space-y-4">
                    <div className="h-5 w-32 bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                    <div className="h-11 w-full bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                    <div className="h-9 w-full bg-[var(--border-subtle)] rounded-lg animate-pulse" />
                </div>
            </div>
        </div>
    )
}
