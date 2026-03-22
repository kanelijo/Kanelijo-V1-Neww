import { createClient } from "@/utils/supabase/server";
import FeaturedRoomCarousel from "./FeaturedRoomCarousel";

export default async function FeaturedSlideshow() {
    const supabase = createClient();
    
    // Fetch real rooms — prioritize those with images and ordered by newest
    // Include latitude and longitude for distance calculation
    const { data: dbRooms } = await supabase
        .from('rooms_with_ratings')
        .select('id, title, address, landmark, rent_monthly, images, room_type, average_rating, total_ratings, latitude, longitude')
        .eq('status', 'Available')
        .not('images', 'is', null)
        .order('average_rating', { ascending: false })
        .order('total_ratings', { ascending: false })
        .limit(12); // Fetch a few more so sorting by distance has variety

    const displayRooms = (dbRooms || [])
        .map(r => ({
            id: r.id,
            title: r.title,
            location: r.landmark || r.address?.split(',')[0] || 'India',
            price: r.rent_monthly,
            type: r.room_type,
            img: r.images[0],
            rating: typeof r.average_rating === 'number' ? Number((r.average_rating || 0).toFixed(1)) : 0,
            reviews: r.total_ratings || 0,
            latitude: r.latitude,
            longitude: r.longitude
        }))

    if (displayRooms.length === 0) return null

    return <FeaturedRoomCarousel initialRooms={displayRooms} />;
}

