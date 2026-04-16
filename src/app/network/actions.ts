'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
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
    avatarUrl: string
}) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Unauthorized')

    const { error } = await supabase.from('network_profiles').insert({
        user_id: user.id,
        full_name: formData.fullName,
        role_category: formData.roleCategory,
        bio: formData.bio,
        looking_for: formData.lookingFor,
        skills: formData.skills,
        linkedin_url: formData.linkedin,
        portfolio_url: formData.portfolio,
        avatar_url: formData.avatarUrl,
        is_active: true
    })

    if (error) {
        if (error.code === '23505') throw new Error('You already have a Hub profile.')
        throw new Error(error.message)
    }

    revalidatePath('/network')
    return { success: true }
}

export async function sendNetworkMessage(receiverId: string, content: string, isMeetingInvite = false, meetingData: any = null) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error('Unauthorized')

    if (user.id === receiverId) throw new Error('You cannot message yourself.')

    // 1. Insert Message securely
    const { error } = await supabase.from('network_messages').insert({
        sender_id: user.id,
        receiver_id: receiverId,
        content: content,
        is_meeting_invite: isMeetingInvite,
        meeting_date: meetingData?.date || null,
        meeting_time: meetingData?.time || null,
        meeting_location: meetingData?.location || null
    })

    if (error) throw new Error(error.message)

    // 2. Fetch Receiver details for Email Notification
    const { data: receiverProfile } = await supabase.from('profiles').select('email, full_name').eq('id', receiverId).single()
    const { data: senderNetworkProfile } = await supabase.from('network_profiles').select('full_name, role_category').eq('user_id', user.id).single()

    const senderName = senderNetworkProfile ? senderNetworkProfile.full_name : 'Another Founder'

    // 3. Dispatch High-Priority Webhook Email
    if (receiverProfile?.email) {
        try {
            await resend.emails.send({
                from: 'Kanelijo Founders Hub <noreply@kanelijo.com>',
                to: receiverProfile.email,
                subject: `🔒 ${senderName} just messaged you!`,
                html: `
                    <h2>New Message on The Founders Hub</h2>
                    <p><b>${senderName}</b> sent you a highly-coveted direct message.</p>
                    <p><i>" ${content.substring(0, 100)}${content.length > 100 ? '...' : ''} "</i></p>
                    <br/>
                    <a href="https://kanelijo.com/network/messages" style="background-color: #111; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">Log in to Reply</a>
                    <br/><br/>
                    <small>To reply or accept this meeting, you must open the Kanelijo Hub inbox. Do not reply to this email.</small>
                `
            })
        } catch (emailError) {
            console.error('Failed to dispatch notification email', emailError)
        }
    }

    revalidatePath(`/network/messages/${receiverId}`)
    return { success: true }
}
