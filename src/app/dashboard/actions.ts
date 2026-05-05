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

    if (!user) return { error: "Not authorized" }

    try {
        // 1. Verify if current user is admin
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single()
        
        const isAdmin = profile?.role === 'admin'

        // 2. Perform the transfer using the Service Role Key to bypass RLS
        const { createClient: createSupabaseClient } = await import('@supabase/supabase-js')
        const supabaseAdmin = createSupabaseClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        let query = supabaseAdmin
            .from('rooms')
            .update({ owner_id: newOwnerId })
            .eq('id', roomId)
        
        if (!isAdmin) {
            query = query.eq('owner_id', user.id)
        }

        const { error } = await query.select()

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
