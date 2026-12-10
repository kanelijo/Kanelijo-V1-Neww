'use client'

import { createClient } from '@/utils/supabase/client'

interface GoogleAuthButtonProps {
    text?: string
    next?: string
}

export default function GoogleAuthButton({ text = "Continue with Google", next = "/dashboard" }: GoogleAuthButtonProps) {
    const supabase = createClient()

    const handleGoogleLogin = async () => {
        // Derive the redirect URL from the current page's origin.
        // This means: in dev → http://localhost:3000, in prod → your real domain.
        // No environment variables needed!
        const origin = window.location.origin
        
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
            },
        })
    }

    return (
        <button 
            type="button" 
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-[var(--bg-canvas)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] hover:border-[#B24B2B]/45 dark:hover:border-[#E07A5B]/45 text-[var(--text-primary)] text-sm font-medium rounded-full px-5 py-3 transition-all shadow-xs active:scale-[0.98] cursor-pointer"
        >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.98-2.19-6.96-5.13H1.04v3.14C3.05 21.18 7.21 24 12 24Z"
                />
                <path
                    fill="#FBBC05"
                    d="M5.04 14.04A7.19 7.19 0 0 1 4.66 12c0-.71.13-1.4.38-2.04V6.82H1.04A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.04 5.18l4-3.14Z"
                />
                <path
                    fill="#EA4335"
                    d="M12 4.83c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.82 1.04 6.82l4 3.14c.98-2.94 3.72-5.13 6.96-5.13Z"
                />
            </svg>
            {text}
        </button>
    )
}
