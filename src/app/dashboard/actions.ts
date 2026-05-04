'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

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
    
    return { success: true }
}

export async function transferOwnership(roomId: string, newOwnerId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) throw new Error("Not authorized")

    // Verify user is actually admin or owner of this room
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    
    // We update the owner_id to the newOwnerId
    // If the admin is doing it, they own it because the guest listing was assigned to them
    const { error } = await supabase
        .from('rooms')
        .update({ owner_id: newOwnerId })
        .eq('id', roomId)
        .eq('owner_id', user.id) // Only allow if they currently own it

    if (error) throw new Error(error.message)
    
    revalidatePath('/dashboard')
    revalidatePath('/rooms')
    revalidatePath(`/rooms/${roomId}`)
    
    return { success: true }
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
