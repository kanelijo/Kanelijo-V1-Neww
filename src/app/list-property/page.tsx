import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import ListPropertyForm from './ListPropertyForm';
import BackButton from '@/components/ui/BackButton';

export default async function ListPropertyPage() {
    const supabase = createClient();

    // Verify authentication
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login?message=You must be logged in to list a property.');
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

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-6 sm:pt-10 pb-16">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-4">
                    <BackButton className="static" />
                </div>
                <div className="mb-8 text-center">
                    <span className="inline-block px-3 py-1 rounded-full bg-[var(--tint-sage)] text-[#4B6B46] dark:text-[#8FB888] text-[11px] font-semibold uppercase tracking-wider mb-3 border border-[#B5C8B2]/45">
                        Free listing · Direct buyers &amp; tenants
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        List your property
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-2">
                        Sell or rent a home, plot, or commercial shop with zero brokerage.
                    </p>
                </div>
                <div className="bg-[var(--bg-surface)] p-5 md:p-8 rounded-2xl border border-[var(--border-subtle)]">
                    <ListPropertyForm />
                </div>
            </div>
        </div>
    );
}
