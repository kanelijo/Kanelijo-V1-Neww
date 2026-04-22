import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Use service role to bypass RLS — bot listings are pre-verified
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const BOT_SECRET = process.env.BOT_LISTING_SECRET || 'knlj_bot_secret_2026'

export async function POST(req: NextRequest) {
    try {
        // 0. Guard: make sure env vars are configured
        if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
            console.error('SUPABASE_SERVICE_ROLE_KEY not set in Vercel environment variables!')
            return NextResponse.json({ error: 'Server misconfigured — SUPABASE_SERVICE_ROLE_KEY missing' }, { status: 500 })
        }

        // 1. Authenticate the bot request
        const authHeader = req.headers.get('x-bot-secret')
        if (authHeader !== BOT_SECRET) {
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
            contactPhone,
            claimCode,
            latitude = null,
            longitude = null
        } = body

        if (!ownerPhone || !roomType || !rentMonthly || !address || !images?.length) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // 2. Find owner by phone number in profiles table
        const cleanPhone = ownerPhone.replace(/\D/g, '').replace(/^91/, '') // normalize to 10-digit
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
            // No account found — assign listing to the first existing user (usually Admin)
            // They can claim their listing later or Admin can reassign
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
        const autoTitle = title || `${roomType} in ${area || 'Sehore'}`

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
                rent_monthly: parseInt(rentMonthly),
                security_deposit: parseInt(securityDeposit) || 0,
                address: address,
                landmark: area || 'Sehore',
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

        // 6. Send a confirmation notification to admin
        console.log(`✅ WhatsApp listing created: ${room.id} by ${ownerPhone}`)

        return NextResponse.json({
            success: true,
            listingId: room.id,
            listingUrl,
            ownerFound: !!profile,
        })

    } catch (err: any) {
        console.error('Bot listing API error:', err)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
