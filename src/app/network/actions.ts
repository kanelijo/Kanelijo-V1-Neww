'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function createNetworkProfile(formData: {
    fullName: string
    roleCategory: string
    bio: string
    lookingFor: string
    skills: string[]
    linkedin: string
    portfolio: string
    instagram: string
    youtube: string
    whatsapp: string
    avatarUrl: string
    username: string
    gender: string
}) {
    try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) return { success: false, error: 'Unauthorized' }

        const { error } = await supabase.from('network_profiles').upsert({
            user_id: user.id,
            full_name: formData.fullName,
            role_category: formData.roleCategory,
            bio: formData.bio,
            looking_for: formData.lookingFor,
            skills: formData.skills,
            linkedin_url: formData.linkedin,
            portfolio_url: formData.portfolio,
            instagram_handle: formData.instagram,
            youtube_url: formData.youtube,
            whatsapp_number: formData.whatsapp,
            avatar_url: formData.avatarUrl,
            username: formData.username,
            gender: formData.gender,
            is_active: true,
            updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' })

        if (error) {
            console.error('Profile upsert error:', error)
            return { success: false, error: error.message }
        }

        revalidatePath('/network')
        return { success: true }
    } catch (err: any) {
        console.error('createNetworkProfile exception:', err)
        return { success: false, error: err.message || 'An unexpected error occurred.' }
    }
}

export async function checkUsernameAvailability(username: string): Promise<{ available: boolean }> {
    try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        
        let query = supabase.from('network_profiles').select('id').eq('username', username)
        
        // Exclude self when editing
        if (user) {
            query = query.neq('user_id', user.id)
        }
        
        const { data } = await query
        return { available: !data || data.length === 0 }
    } catch {
        return { available: false }
    }
}

export async function sendNetworkMessage(
    receiverId: string, 
    content: string, 
    isMeetingInvite: boolean = false, 
    meetingData: { date?: string; time?: string; location?: string } | null = null
): Promise<{ success: boolean; error?: string }> {
    try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) return { success: false, error: 'You must be logged in.' }
        if (user.id === receiverId) return { success: false, error: 'You cannot message yourself.' }

        const insertPayload: Record<string, any> = {
            sender_id: user.id,
            receiver_id: receiverId,
            content: content,
        }

        if (isMeetingInvite && meetingData) {
            insertPayload.is_meeting_invite = true
            if (meetingData.date) insertPayload.meeting_date = meetingData.date
            if (meetingData.time) insertPayload.meeting_time = meetingData.time
            if (meetingData.location) insertPayload.meeting_location = meetingData.location
        }

        const { error } = await supabase.from('network_messages').insert(insertPayload)

        if (error) {
            console.error('DB insert error:', error)
            return { success: false, error: 'Message could not be delivered.' }
        }

        // Email notification — fully non-blocking, strictly limited to first message
        try {
            // Check if there are any previous messages between this sender and receiver
            const { count: previousMessageCount } = await supabase
                .from('network_messages')
                .select('*', { count: 'exact', head: true })
                .eq('sender_id', user.id)
                .eq('receiver_id', receiverId)

            // Only send if it's the very first message ever (count is 0 or 1 counting the one we just inserted in current transaction timeline)
            if (previousMessageCount && previousMessageCount <= 1) {
                const { data: receiverProfile } = await supabase
                    .from('profiles')
                    .select('email, full_name')
                    .eq('id', receiverId)
                    .single()
                const { data: senderProfile } = await supabase
                    .from('network_profiles')
                    .select('full_name')
                    .eq('user_id', user.id)
                    .single()

                const senderName = senderProfile?.full_name || 'A Founder'

                if (receiverProfile?.email) {
                    await resend.emails.send({
                        from: 'Kanelijo Founders Hub <noreply@kanelijo.com>',
                        to: receiverProfile.email,
                        subject: `${senderName} sent you a message on Founders Hub`,
                        html: `<div style="font-family:sans-serif;max-width:500px"><h2 style="color:#111">New message from ${senderName}</h2><blockquote style="border-left:3px solid #E83A30;padding-left:12px;color:#555">${content.substring(0, 150)}</blockquote><br/><a href="https://kanelijo.com/network/messages/${user.id}" style="background:#111;color:#fff;padding:12px 24px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block">Reply on Kanelijo</a></div>`
                    })
                }
            }
        } catch (emailErr) {
            // Silently fail — email is non-critical
        }

        return { success: true }
    } catch (err: any) {
        console.error('sendNetworkMessage error:', err)
        return { success: false, error: 'Something went wrong. Please try again.' }
    }
}

export async function deleteNetworkProfile(): Promise<{ success: boolean; error?: string }> {
    try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) return { success: false, error: 'Unauthorized' }

        const { error } = await supabase
            .from('network_profiles')
            .delete()
            .eq('user_id', user.id)

        if (error) {
            console.error('Delete profile error:', error)
            return { success: false, error: 'Failed to delete profile.' }
        }

        revalidatePath('/network')
        return { success: true }
    } catch (err: any) {
        console.error('deleteNetworkProfile error:', err)
        return { success: false, error: 'Something went wrong while deleting your profile.' }
    }
}
