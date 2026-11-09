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

    // Check if user is an active referrer (has a referrer_profiles record)
    const { data: refProfile } = await supabase
        .from('referrer_profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

    const isReferrer = !!refProfile || profile?.role === 'referrer';

    // Role check — students who are NOT active referrers must complete identity verification first
    // Owners and active referrers are allowed to list properties.
    if (profile && profile.role !== 'owner' && !isReferrer) {
        redirect('/become-a-host');
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-14 md:pt-24 pb-12 relative">
            
            <BackButton />
            
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-4 text-center">
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">List Your Room</h1>
                    <p className="text-gray-500 mt-2">
                        Fill out the details to get your property seen by hundreds of students.
                    </p>
                </div>
                <div className="bg-white p-5 md:p-8 rounded-3xl shadow-sm border border-gray-100">
                    <ListRoomForm />
                </div>
            </div>
            
        </div>
    );
}
