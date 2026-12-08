import { redirect } from 'next/navigation';
import { Sparkles } from 'lucide-react';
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
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-4 sm:pt-8 pb-16 relative">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-4">
                    <BackButton className="static" />
                </div>
                <div className="mb-8 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#30D158]/12 text-[#30D158] text-[11px] font-semibold uppercase tracking-wider mb-3 border border-[#30D158]/25">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>100% Free Listing · Direct Buyers &amp; Tenants</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">List Your Property Free</h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-2">
                        Sell or rent your Home, Plot, or Commercial Hall with zero brokerage across India.
                    </p>
                </div>
                <div className="bg-[var(--bg-surface)] p-5 md:p-8 rounded-[20px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                    <ListPropertyForm />
                </div>
            </div>
        </div>
    );
}
