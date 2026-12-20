'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath, revalidateTag } from 'next/cache'

export async function updateProfile(formData: FormData) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Not authorized")

    const full_name = formData.get('full_name') as string
    const phone = formData.get('phone') as string
    const profile_image = formData.get('profile_image') as string

    const { error } = await supabase
        .from('profiles')
        .update({
            full_name,
            phone,
            ...(profile_image ? { profile_image } : {})
        })
        .eq('id', user.id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath('/dashboard')
    revalidatePath('/rooms')
    revalidatePath('/')
    
    return { success: true }
}

export async function deleteRoom(roomId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Not authorized")

    const { error } = await supabase
        .from('rooms')
        .delete()
        .eq('id', roomId)
        .eq('owner_id', user.id)

    if (error) throw new Error(error.message)
    
    revalidatePath('/dashboard')
    revalidatePath('/rooms')
    
    return { success: true }
}

export async function updateRoomStatus(roomId: string, status: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Not authorized")

    const { error } = await supabase
        .from('rooms')
        .update({ status })
        .eq('id', roomId)
        .eq('owner_id', user.id)

    if (error) throw new Error(error.message)
    
    revalidatePath('/dashboard')
    revalidatePath('/rooms')
    revalidatePath(`/rooms/${roomId}`)
    revalidateTag(`room-${roomId}`)
    
    return { success: true }
}

export async function updateRoomDetails(roomId: string, data: any) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Not authorized")

    const { error } = await supabase
        .from('rooms')
        .update(data)
        .eq('id', roomId)
        .eq('owner_id', user.id)

    if (error) throw new Error(error.message)
    
    revalidatePath('/dashboard')
    revalidatePath('/rooms')
    revalidatePath(`/rooms/${roomId}`)
    revalidateTag(`room-${roomId}`)
    
    return { success: true }
}

export async function transferOwnership(roomId: string, newOwnerId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: "Not authorized" }

    try {
        // Call the SECURITY DEFINER RPC function to bypass RLS safely
        const { error } = await supabase.rpc('transfer_room_ownership', {
            p_room_id: roomId,
            p_new_owner_id: newOwnerId
        })

        if (error) return { error: error.message }
        
        revalidatePath('/dashboard')
        revalidatePath('/rooms')
        revalidatePath(`/rooms/${roomId}`)
        
        return { success: true }
    } catch (err: any) {
        return { error: err.message || "An unexpected error occurred during transfer." }
    }
}

export async function deleteProperty(propertyId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Not authorized")

    const { error } = await supabase
        .from('properties')
        .delete()
        .eq('id', propertyId)
        .eq('user_id', user.id) // Verify ownership

    if (error) throw new Error(error.message)
    
    revalidatePath('/dashboard')
    revalidatePath('/properties')
    
    return { success: true }
}

export async function updatePropertyStatus(propertyId: string, status: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Not authorized")

    const { error } = await supabase
        .from('properties')
        .update({ status })
        .eq('id', propertyId)
        .eq('user_id', user.id)

    if (error) throw new Error(error.message)
    
    revalidatePath('/dashboard')
    revalidatePath('/properties')
    revalidatePath(`/properties/${propertyId}`)
    
    return { success: true }
}

export async function updatePropertyDetails(propertyId: string, data: any) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Not authorized")

    const { error } = await supabase
        .from('properties')
        .update(data)
        .eq('id', propertyId)
        .eq('user_id', user.id)

    if (error) throw new Error(error.message)
    
    revalidatePath('/dashboard')
    revalidatePath('/properties')
    revalidatePath(`/properties/${propertyId}`)
    
    return { success: true }
}

export async function getOwnerAnalytics() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    const [{ data: myRooms }, { data: myProperties }, { data: receivedInquiries }] = await Promise.all([
        supabase.from('rooms').select('id, title').eq('owner_id', user.id),
        supabase.from('properties').select('views').eq('user_id', user.id),
        supabase.from('inquiries').select('room_id, created_at, room:rooms(title)').eq('owner_id', user.id),
    ])

    const rooms = myRooms || []
    const properties = myProperties || []
    const inquiries = receivedInquiries || []
    const roomIds = rooms.map((r: any) => r.id)

    let analytics: any = null

    if (roomIds.length > 0) {
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        const weekStart = sevenDaysAgo.toISOString()

        const [
            totalViewsRes,
            weeklyViewsRes,
            totalSavesRes,
            weeklySavesRes,
            perRoomStats,
        ] = await Promise.all([
            supabase.from('room_views').select('id', { count: 'exact', head: true }).in('room_id', roomIds),
            supabase.from('room_views').select('id', { count: 'exact', head: true }).in('room_id', roomIds).gte('created_at', weekStart),
            supabase.from('saved_rooms').select('id', { count: 'exact', head: true }).in('room_id', roomIds),
            supabase.from('saved_rooms').select('id', { count: 'exact', head: true }).in('room_id', roomIds).gte('created_at', weekStart),
            Promise.all(
                rooms.slice(0, 20).map(async (room: any) => {
                    const [{ count: views }, { count: saves }] = await Promise.all([
                        supabase.from('room_views').select('id', { count: 'exact', head: true }).eq('room_id', room.id),
                        supabase.from('saved_rooms').select('id', { count: 'exact', head: true }).eq('room_id', room.id),
                    ])
                    return {
                        id: room.id,
                        title: room.title,
                        views: views || 0,
                        saves: saves || 0,
                        inquiries: inquiries.filter((inq: any) => inq.room_id === room.id || inq.room?.title === room.title).length,
                    }
                })
            ),
        ])

        const weeklyInquiries = inquiries.filter(
            (inq: any) => new Date(inq.created_at) >= sevenDaysAgo
        ).length

        analytics = {
            totalViews: totalViewsRes.count || 0,
            weeklyViews: weeklyViewsRes.count || 0,
            totalSaves: totalSavesRes.count || 0,
            weeklySaves: weeklySavesRes.count || 0,
            totalInquiries: inquiries.length,
            weeklyInquiries,
            perRoomStats,
        }
    }

    if (properties.length > 0) {
        const totalPropertyViews = properties.reduce((acc: number, p: any) => acc + (p.views || 0), 0)
        analytics = analytics ? { ...analytics, totalPropertyViews } : { totalPropertyViews }
    }

    return analytics
}
