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
        instagram_handle: formData.instagram,
        youtube_url: formData.youtube,
        whatsapp_number: formData.whatsapp,
        avatar_url: formData.avatarUrl,
        is_active: true
    })

    if (error) {
        if (error.code === '23505') throw new Error('You already have a Hub profile.')
        console.error('Profile creation error:', error)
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

    // 1. Insert Message
    const insertPayload: any = {
        sender_id: user.id,
        receiver_id: receiverId,
        content: content,
        is_meeting_invite: isMeetingInvite,
    }
    if (isMeetingInvite && meetingData) {
        insertPayload.meeting_date = meetingData.date || null
        insertPayload.meeting_time = meetingData.time || null
        insertPayload.meeting_location = meetingData.location || null
    }

    const { error } = await supabase.from('network_messages').insert(insertPayload)

    if (error) {
        console.error('Message insert error:', error)
        throw new Error('Failed to send message: ' + error.message)
    }

    // 2. Try to send email notification (non-blocking)
    try {
        const { data: receiverProfile } = await supabase.from('profiles').select('email, full_name').eq('id', receiverId).single()
        const { data: senderProfile } = await supabase.from('network_profiles').select('full_name').eq('user_id', user.id).single()
        const senderName = senderProfile?.full_name || 'A Founder'

        if (receiverProfile?.email) {
            await resend.emails.send({
                from: 'Kanelijo Founders Hub <noreply@kanelijo.com>',
                to: receiverProfile.email,
                subject: `${senderName} sent you a message on Founders Hub`,
                html: `
                    <div style="font-family: sans-serif; max-width: 500px;">
                        <h2 style="color: #111;">New Message on Founders Hub</h2>
                        <p><b>${senderName}</b> sent you a direct message:</p>
                        <blockquote style="border-left: 3px solid #E83A30; padding-left: 12px; color: #555;">${content.substring(0, 150)}${content.length > 150 ? '...' : ''}</blockquote>
                        <br/>
                        <a href="https://kanelijo.com/network/messages/${user.id}" style="background-color: #111; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reply on Kanelijo</a>
                        <br/><br/>
                        <small style="color: #999;">You received this because someone on Kanelijo Founders Hub wants to connect with you.</small>
                    </div>
                `
            })
        }
    } catch (emailError) {
        console.error('Email dispatch failed (non-critical):', emailError)
    }

    return { success: true }
}
