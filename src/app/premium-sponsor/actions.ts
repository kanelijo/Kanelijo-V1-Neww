'use server'

// Legacy actions file — payment verification has moved to /api/razorpay/verify-payment
// This file is kept for any future server actions needed by the premium-sponsor page.

import { createClient } from '@/utils/supabase/server'

export async function checkPremiumStatus(paymentFor: 'premium_library' | 'premium_shop' | 'host_pack') {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { isPremium: false }

    const { data: profile } = await supabase
        .from('profiles')
        .select('is_premium_library, is_premium_shop, is_premium_host')
        .eq('id', user.id)
        .single()

    if (!profile) return { isPremium: false }

    if (paymentFor === 'premium_library') return { isPremium: !!profile.is_premium_library }
    if (paymentFor === 'premium_shop') return { isPremium: !!profile.is_premium_shop }
    if (paymentFor === 'host_pack') return { isPremium: !!profile.is_premium_host }

    return { isPremium: false }
}
