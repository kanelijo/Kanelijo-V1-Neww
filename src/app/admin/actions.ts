'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function approvePendingRoom(roomId: string, ownerId: string) {
    const supabase = createClient()
    
    // 1. Verify admin role
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")
    
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') throw new Error("Unauthorized: Admin only")

    // 2. Update Room Status to 'Available'
    const { error: roomError } = await supabase
        .from('rooms')
        .update({ status: 'Available' })
        .eq('id', roomId)

    if (roomError) {
        console.error("Error updating room status:", roomError)
        return { error: roomError.message }
    }

    // 3. Find the pending wallet transaction for this listing credit and complete it
    const { data: pendingTxs } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', ownerId)
        .eq('type', 'listing_credit')
        .eq('status', 'pending')
        .order('created_at', { ascending: true })
        .limit(1)

    if (pendingTxs && pendingTxs.length > 0) {
        const { error: walletError } = await supabase
            .from('wallet_transactions')
            .update({ status: 'completed' })
            .eq('id', pendingTxs[0].id)
            
        if (walletError) {
            console.error("Error updating wallet transaction:", walletError)
        }
    }

    revalidatePath('/admin')
    revalidatePath('/referral')
    
    return { success: true }
}
