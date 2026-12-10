import { redirect } from 'next/navigation';
import { Sparkles } from 'lucide-react';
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
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-4 sm:pt-8 pb-16 relative">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-6 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#30D158]/12 text-[#30D158] text-[11px] font-semibold uppercase tracking-wider mb-2.5 border border-[#30D158]/25">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>100% Free Listing · Zero Brokerage</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">List Your Room Free</h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-1.5">
                        Zero fees, unlimited rooms forever. Connect directly with students across India.
                    </p>
                </div>
                <div className="bg-[var(--bg-surface)] p-5 md:p-8 rounded-[20px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                    <ListRoomForm />
                </div>
            </div>
        </div>
    );
}
