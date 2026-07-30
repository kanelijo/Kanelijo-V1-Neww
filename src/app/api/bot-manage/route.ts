import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/admin'

const BOT_SECRET = process.env.BOT_LISTING_SECRET || 'knlj_bot_secret_2026'

export async function POST(req: NextRequest) {
    try {
        const authHeader = req.headers.get('x-bot-secret')
        if (authHeader !== BOT_SECRET) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const { ownerPhone, action, roomId, newStatus, claimCode, updates } = body

        const codeActions = ['get_by_code', 'edit_by_code', 'delete_by_code']
        const isCodeAction = codeActions.includes(action)

        if (!ownerPhone && !isCodeAction) {
            return NextResponse.json({ error: 'Missing owner phone' }, { status: 400 })
        }

        const adminSupabase = createAdminClient()

        // 1. Resolve Profile (Only if NOT a code action)
        let profile: any = null
        if (!isCodeAction && ownerPhone) {
            const cleanPhone = ownerPhone.replace(/\D/g, '').replace(/^91/, '')
            const { data: prof } = await adminSupabase
                .from('profiles')
                .select('id')
                .eq('phone', cleanPhone)
                .single()
            
            profile = prof
            if (!profile) {
                return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
            }
        }

        // 2. Perform Action
        if (action === 'get_rooms') {
            const { data: rooms, error } = await adminSupabase
                .from('rooms')
                .select('id, title, status, room_type, rent_monthly')
                .eq('owner_id', profile.id)
                .order('created_at', { ascending: false })
            
            if (error) return NextResponse.json({ error: 'DB Error fetching rooms' }, { status: 500 })
            return NextResponse.json({ success: true, rooms })
        } 
        else if (action === 'toggle_status') {
            if (!roomId || !newStatus) return NextResponse.json({ error: 'Missing logic params' }, { status: 400 })
            
            // Normalize status to capitalized 'Available', 'Occupied', or 'Unavailable'
            let normalizedStatus = newStatus
            const lower = newStatus.toLowerCase()
            if (lower === 'available') normalizedStatus = 'Available'
            else if (lower === 'occupied' || lower === 'rented') normalizedStatus = 'Occupied'
            else if (lower === 'unavailable') normalizedStatus = 'Unavailable'

            const { error } = await adminSupabase
                .from('rooms')
                .update({ status: normalizedStatus })
                .eq('id', roomId)
                .eq('owner_id', profile.id) // Ensure security
            
            if (error) return NextResponse.json({ error: 'DB Error updating room' }, { status: 500 })
            return NextResponse.json({ success: true, message: 'Updated' })
        }
        else if (action === 'get_by_code') {
            if (!claimCode) return NextResponse.json({ error: 'Missing claim code' }, { status: 400 })
            
            const cleanCode = claimCode.trim().toUpperCase()
            const { data: room, error } = await adminSupabase
                .from('rooms')
                .select('id, title, status, room_type, rent_monthly, description, address, landmark, amenities, claim_code')
                .eq('claim_code', cleanCode)
                .single()
            
            if (error || !room) {
                return NextResponse.json({ error: 'Room not found with this claim code' }, { status: 404 })
            }
            return NextResponse.json({ success: true, room })
        }
        else if (action === 'edit_by_code') {
            if (!claimCode || !updates) return NextResponse.json({ error: 'Missing logic params' }, { status: 400 })
            
            const cleanCode = claimCode.trim().toUpperCase()

            // Prepare update object dynamically based on fields
            const dbUpdates: any = {}
            if (updates.rentMonthly !== undefined) dbUpdates.rent_monthly = parseInt(updates.rentMonthly)
            if (updates.title !== undefined) dbUpdates.title = updates.title
            if (updates.description !== undefined) dbUpdates.description = updates.description
            if (updates.address !== undefined) dbUpdates.address = updates.address
            if (updates.landmark !== undefined) dbUpdates.landmark = updates.landmark
            if (updates.roomType !== undefined) dbUpdates.room_type = updates.roomType
            if (updates.tenantType !== undefined) dbUpdates.tenant_type = updates.tenantType
            if (updates.amenities !== undefined) dbUpdates.amenities = updates.amenities
            
            if (updates.status !== undefined) {
                const lower = updates.status.toLowerCase()
                if (lower === 'available') dbUpdates.status = 'Available'
                else if (lower === 'occupied' || lower === 'rented') dbUpdates.status = 'Occupied'
                else if (lower === 'unavailable') dbUpdates.status = 'Unavailable'
                else dbUpdates.status = updates.status
            }

            const { data: updatedRoom, error } = await adminSupabase
                .from('rooms')
                .update(dbUpdates)
                .eq('claim_code', cleanCode)
                .select()
                .single()
            
            if (error || !updatedRoom) {
                return NextResponse.json({ error: 'Failed to update room. Invalid claim code or database error.' }, { status: 500 })
            }
            return NextResponse.json({ success: true, message: 'Room details updated successfully', room: updatedRoom })
        }
        else if (action === 'delete_by_code') {
            if (!claimCode) return NextResponse.json({ error: 'Missing claim code' }, { status: 400 })
            
            const cleanCode = claimCode.trim().toUpperCase()
            const { data: deletedRoom, error } = await adminSupabase
                .from('rooms')
                .delete()
                .eq('claim_code', cleanCode)
                .select()
                .single()
            
            if (error || !deletedRoom) {
                return NextResponse.json({ error: 'Failed to delete room. Invalid claim code or database error.' }, { status: 500 })
            }
            return NextResponse.json({ success: true, message: 'Room listing deleted successfully', title: deletedRoom.title })
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })

    } catch (err: any) {
        console.error('Bot Manage API Error:', err)
        return NextResponse.json({ error: 'Server error' }, { status: 500 })
    }
}
