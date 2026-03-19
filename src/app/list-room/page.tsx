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
        // Safe fail-catch if they don't have a profile yet
        await supabase.from('profiles').insert([
            { id: user.id, role: 'owner', full_name: user.email?.split('@')[0] || 'User' }
        ]);
    }

    // Role check — only owners can list rooms
    if (profile && profile.role !== 'owner') {
        redirect('/dashboard?message=Only Room Owners can list properties. You are registered as a Student / Seeker.');
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-12 relative">
            <BackButton />
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">List Your Room</h1>
                    <p className="text-gray-500 mt-2">Fill out the details to get your property seen by hundreds of students.</p>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <ListRoomForm />
                </div>
            </div>
        </div>
    );
}
