import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import ListRoomForm from './ListRoomForm';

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
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-6 sm:pt-10 pb-16">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-6 text-center">
                    <span className="inline-block px-3 py-1 rounded-full bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#8FB888] text-[11px] font-semibold uppercase tracking-wider mb-2.5 border border-[#B5C8B2]/45">
                        Free listing · Zero brokerage
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        List your room
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-1.5">
                        Free to list. Connect directly with students.
                    </p>
                </div>
                <div className="bg-[var(--bg-surface)] p-5 md:p-8 rounded-2xl border border-[var(--border-subtle)]">
                    <ListRoomForm />
                </div>
            </div>
        </div>
    );
}
