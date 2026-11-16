import { unstable_cache } from 'next/cache'
import { createClient as createPublicClient } from '@supabase/supabase-js'
import FeaturedRoomCarousel from "./FeaturedRoomCarousel";

const getFeatured = unstable_cache(async () => {
    const supabase = createPublicClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { auth: { persistSession: false } }
    )
    const { data, error } = await supabase
        .from('rooms_with_ratings')
        .select('id, title, address, landmark, rent_monthly, images, room_type, average_rating, total_ratings, latitude, longitude')
        .eq('status', 'Available')
        .not('images', 'is', null)
        .order('average_rating', { ascending: false })
        .order('total_ratings', { ascending: false })
        .limit(12);
    if (error) throw error
    return data || []
}, ['home-featured'], { revalidate: 120 })

export default async function FeaturedSlideshow() {
    const dbRooms = await getFeatured().catch(() => [])

    const displayRooms = (dbRooms || [])
        .map(r => ({
            id: r.id,
            title: r.title,
            location: r.landmark || r.address?.split(',')[0] || 'India',
            price: r.rent_monthly,
            type: r.room_type,
            img: r.images && r.images.length > 0 ? r.images[0] : '/images/default_room.png',
            rating: typeof r.average_rating === 'number' ? Number((r.average_rating || 0).toFixed(1)) : 0,
            reviews: r.total_ratings || 0,
            latitude: r.latitude,
            longitude: r.longitude
        }))

    if (displayRooms.length === 0) return null

    return <FeaturedRoomCarousel initialRooms={displayRooms} />;
}
