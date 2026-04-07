import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import ListRoomForm from './ListRoomForm';
import BackButton from '@/components/ui/BackButton';
import UpgradeToHostPack from './UpgradeToHostPack';

export default async function ListRoomPage() {
    const supabase = createClient();

    // Verify authentication
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login?message=You must be logged in to list a room.');
    }

    // Ensure the user has a profile record initialized
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    // If no profile exists (first time login edge case), insert a basic one
    if (!profile) {
        await supabase.from('profiles').insert([
            { id: user.id, role: 'owner', full_name: user.email?.split('@')[0] || 'User' }
        ]);
    }

    // Role check — students must complete identity verification first
    if (profile && profile.role !== 'owner') {
        redirect('/become-a-host');
    }

    // Check how many rooms the owner already has
    const { count: roomCount } = await supabase
        .from('rooms')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', user.id);

    const currentRooms = roomCount || 0;
    const maxFreeRooms = 2;
    const hasCredits = (profile?.host_room_credits || 0) > 0;
    
    // They can list if they have less than 2 rooms OR if they have purchased credits
    const canList = currentRooms < maxFreeRooms || hasCredits;

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-12 relative">
            <BackButton />
            
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                {canList ? (
                    <>
                        <div className="mb-8 text-center">
                            <h1 className="text-3xl font-black text-gray-900 tracking-tight">List Your Room</h1>
                            <p className="text-gray-500 mt-2">
                                Fill out the details to get your property seen by hundreds of students. <br/>
                                <strong className="text-orange-500">
                                    {hasCredits 
                                        ? `Credits available: ${profile.host_room_credits}` 
                                        : `Free listings: ${currentRooms} / ${maxFreeRooms} used`
                                    }
                                </strong>
                            </p>
                        </div>
                        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                            <ListRoomForm />
                        </div>
                    </>
                ) : (
                    <UpgradeToHostPack userId={user.id} />
                )}
            </div>
            
        </div>
    );
}
