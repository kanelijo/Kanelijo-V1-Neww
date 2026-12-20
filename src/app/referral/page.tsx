import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import ReferralClientShell from './ReferralClientShell'

export const dynamic = 'force-dynamic'

export default async function ReferralPage() {
    const supabase = createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login?next=' + encodeURIComponent('/referral'))
    }

    // Fetch core profile + referrer profile in parallel
    const [
        { data: profile },
        { data: refData },
    ] = await Promise.all([
        supabase
            .from('profiles')
            .select('full_name, profile_image, phone')
            .eq('id', user.id)
            .maybeSingle(),
        supabase
            .from('referrer_profiles')
            .select('*')
            .eq('user_id', user.id)
            .maybeSingle(),
    ])

    const safeUser = {
        id: user.id,
        email: user.email,
        user_metadata: user.user_metadata || {},
    }

    if (!refData) {
        return (
            <ReferralClientShell
                user={safeUser}
                initialProfile={profile || null}
                initialReferrerProfile={null}
                initialRooms={[]}
                initialPayouts={[]}
                initialLeaderboard={[]}
                hasInitialData={false}
            />
        )
    }

    // Fetch all referral dashboard datasets in parallel with minimal columns
    const [
        { data: userRooms },
        { data: txs },
        { data: allReferrers },
        { data: allCredits },
        { data: allVerifiedRooms },
    ] = await Promise.all([
        supabase
            .from('rooms')
            .select('id, title, rent_monthly, security_deposit, room_type, landmark, address, description, images, status, denial_reason, created_at')
            .eq('owner_id', user.id)
            .order('created_at', { ascending: false }),
        supabase
            .from('wallet_transactions')
            .select('id, type, status, amount, created_at, denial_reason')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false }),
        supabase
            .from('referrer_profiles')
            .select('user_id, bank_account_name, profiles(full_name, profile_image)'),
        supabase
            .from('wallet_transactions')
            .select('user_id, amount')
            .eq('type', 'listing_credit')
            .eq('status', 'completed'),
        supabase
            .from('rooms')
            .select('owner_id')
            .eq('status', 'Available'),
    ])

    const earnedMap = new Map<string, number>()
    for (const c of allCredits || []) {
        earnedMap.set(c.user_id, (earnedMap.get(c.user_id) || 0) + Number(c.amount || 0))
    }

    const verifiedMap = new Map<string, number>()
    for (const r of allVerifiedRooms || []) {
        verifiedMap.set(r.owner_id, (verifiedMap.get(r.owner_id) || 0) + 1)
    }

    const initialLeaderboard = (allReferrers || [])
        .map((ref: any) => {
            const p = Array.isArray(ref.profiles) ? ref.profiles[0] : ref.profiles
            return {
                userId: ref.user_id,
                name: p?.full_name || ref.bank_account_name || 'Partner',
                image: p?.profile_image || '',
                earned: earnedMap.get(ref.user_id) || 0,
                roomsCount: verifiedMap.get(ref.user_id) || 0,
            }
        })
        .sort((a, b) => b.earned - a.earned || b.roomsCount - a.roomsCount)
        .slice(0, 10)

    return (
        <ReferralClientShell
            user={safeUser}
            initialProfile={profile || null}
            initialReferrerProfile={{
                ...refData,
                profiles: profile || null,
            }}
            initialRooms={userRooms || []}
            initialPayouts={txs || []}
            initialLeaderboard={initialLeaderboard}
            hasInitialData={true}
        />
    )
}
