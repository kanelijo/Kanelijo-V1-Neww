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
            className="w-full flex items-center justify-center gap-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold rounded-xl px-4 py-3.5 transition-all shadow-sm active:scale-[0.98]"
        >
            <div className="w-5 h-5 relative">
                {/* SVG Google 'G' Logo */}
                <i className="fa-brands fa-google text-lg text-[#EA4335]" aria-hidden="true" />
            </div>
            {text}
        </button>
    )
}
