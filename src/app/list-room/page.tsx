import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import ListRoomForm from './ListRoomForm';
import BackButton from '@/components/ui/BackButton';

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
    const canList = currentRooms < maxFreeRooms;

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-12 relative">
            <BackButton />
            
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">List Your Room</h1>
                    <p className="text-gray-500 mt-2">
                        Fill out the details to get your property seen by hundreds of students. <br/>
                        <strong className="text-orange-500">
                            Free listings: {currentRooms} / {maxFreeRooms} used
                        </strong>
                    </p>
                </div>

                {canList ? (
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <ListRoomForm />
                    </div>
                ) : (
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center">
                        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-3xl">🏠</span>
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Free Listing Limit Reached</h2>
                        <p className="text-gray-500 max-w-md mx-auto mb-6">
                            You've used all {maxFreeRooms} of your free room listings. 
                            Premium plans with unlimited listings are coming soon!
                        </p>
                        <a 
                            href="/dashboard" 
                            className="inline-block px-6 py-3 bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white font-bold rounded-xl hover:opacity-90 transition-all shadow-lg"
                        >
                            Go to Dashboard
                        </a>
                    </div>
                )}
            </div>
            
        </div>
    );
}
