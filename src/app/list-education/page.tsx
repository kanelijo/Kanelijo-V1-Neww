import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import ListEducationForm from './ListEducationForm';
import BackButton from '@/components/ui/BackButton';
import { GraduationCap } from 'lucide-react';

export default async function ListEducationPage() {
    const supabase = createClient();

    // Verify authentication
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login?message=You must be logged in to list a service.');
    }

    // Ensure the user has a profile record initialized
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (!profile) {
        await supabase.from('profiles').insert([
            { id: user.id, role: 'owner', full_name: user.email?.split('@')[0] || 'User' }
        ]);
    }

    // Students must become hosts first
    if (profile && profile.role !== 'owner') {
        redirect('/become-a-host');
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-6 sm:pt-10 pb-16">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-4">
                    <BackButton className="static" label="Back to Education Hub" />
                </div>
                <div className="mb-6 text-center">
                    <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[var(--tint-lavender)] border border-[#C6BCE2]/40 text-[#634FA2] dark:text-[#B4A6E3] mb-3">
                        <GraduationCap className="w-5 h-5" />
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        List an education service
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-1.5">
                        Add your library, coaching center, school, or student shop.
                    </p>
                </div>
                <div className="bg-[var(--bg-surface)] p-5 md:p-8 rounded-2xl border border-[var(--border-subtle)]">
                    <ListEducationForm />
                </div>
            </div>
        </div>
    );
}
