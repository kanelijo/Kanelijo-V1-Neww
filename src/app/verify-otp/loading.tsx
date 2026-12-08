export default function VerifyOtpLoading() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center px-4 animate-pulse">
            <div className="bg-[var(--bg-surface)] rounded-[24px] shadow-[var(--shadow-glass)] border border-[var(--border-subtle)] p-8 w-full max-w-md space-y-5">
                <div className="text-center space-y-3">
                    <div className="w-14 h-14 bg-[var(--border-strong)] rounded-2xl mx-auto" />
                    <div className="h-7 w-40 bg-[var(--border-strong)] rounded-lg mx-auto" />
                    <div className="h-4 w-56 bg-[var(--border-subtle)] rounded-md mx-auto" />
                </div>
                {/* OTP boxes */}
                <div className="flex gap-2.5 justify-center">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="w-11 h-14 bg-[var(--border-subtle)] rounded-xl" />
                    ))}
                </div>
                <div className="h-12 bg-[var(--border-strong)] rounded-full" />
                <div className="h-4 w-40 bg-[var(--border-subtle)] rounded-md mx-auto" />
            </div>
        </div>
    )
}
