import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function getAdminSupabase() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl) {
        throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable')
    }
    if (!serviceRoleKey) {
        throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable')
    }

    // Use service role to bypass RLS — bot listings are pre-verified
    return createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false },
    })
}

export async function POST(req: NextRequest) {
    try {
        // 0. Guard: validate required environment variables lazily per request
        const botSecret = process.env.BOT_LISTING_SECRET
        if (!botSecret) {
            console.error('BOT_LISTING_SECRET not set in environment variables')
            return NextResponse.json(
                { error: 'Server misconfigured — BOT_LISTING_SECRET missing' },
                { status: 500 }
            )
        }

        let supabase: ReturnType<typeof getAdminSupabase>
        try {
            supabase = getAdminSupabase()
        } catch (configError) {
            const message = configError instanceof Error ? configError.message : 'Supabase configuration missing'
            console.error('bot-listing configuration error:', message)
            return NextResponse.json({ error: `Server misconfigured — ${message}` }, { status: 500 })
        }

        // 1. Authenticate the bot request
        const authHeader = req.headers.get('x-bot-secret')
        if (authHeader !== botSecret) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const {
            ownerPhone,
            title,
            description,
            roomType,
            tenantType,
            seaterType,
            rentMonthly,
            securityDeposit,
            address,
            area,
            landmark,
            amenities,
            images,
            claimCode,
            latitude = null,
            longitude = null
        } = body

        if (!ownerPhone || !roomType || !rentMonthly || !address || !images?.length) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // 2. Find owner by phone number in profiles table
        const cleanPhone = String(ownerPhone).replace(/\D/g, '').replace(/^91/, '')
        const { data: profile } = await supabase
            .from('profiles')
            .select('id, full_name, email')
            .eq('phone', cleanPhone)
            .single()

        let ownerId: string
        let ownerName: string

        if (profile) {
            ownerId = profile.id
            ownerName = profile.full_name || 'Owner'
        } else {
            const { data: fallbackProfile } = await supabase
                .from('profiles')
                .select('id')
                .order('created_at', { ascending: true })
                .limit(1)
                .single()

            if (!fallbackProfile) {
                return NextResponse.json({ error: 'No admin/fallback profile exists in the database.' }, { status: 500 })
            }
            ownerId = fallbackProfile.id
            ownerName = 'Kanelijo Team (WhatsApp)'
        }

        // 3. Build title if not provided
        const resolvedArea = area || landmark || 'Sehore'
        const autoTitle = title || `${roomType} in ${resolvedArea}`

        // 4. Build amenities — include seater type if PG/Hostel
        const finalAmenities = [...(amenities || [])]
        if (seaterType) finalAmenities.push(seaterType)

        // 5. Insert the room listing
        const { data: room, error } = await supabase
            .from('rooms')
            .insert([{
                owner_id: ownerId,
                title: autoTitle,
                description: description || `Listed via WhatsApp by ${ownerName}`,
                room_type: roomType,
                tenant_type: tenantType || 'Anyone (Co-ed)',
                rent_monthly: parseInt(rentMonthly, 10),
                security_deposit: parseInt(securityDeposit, 10) || 0,
                address: address,
                landmark: resolvedArea,
                images: images,
                amenities: finalAmenities,
                nearby_places: [],
                latitude: latitude,
                longitude: longitude,
                claim_code: claimCode || null
            }])
            .select()
            .single()

        if (error) {
            console.error('Supabase insert error:', error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        const listingUrl = `https://kanelijo.com/rooms/${room.id}`
        console.log(`WhatsApp listing created: ${room.id}`)

        return NextResponse.json({
            success: true,
            listingId: room.id,
            listingUrl,
            ownerFound: !!profile,
        })
    } catch (error) {
        console.error('bot-listing unhandled error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
