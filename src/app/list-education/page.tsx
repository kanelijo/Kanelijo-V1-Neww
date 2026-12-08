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
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-4 sm:pt-8 pb-16 relative">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-4">
                    <BackButton className="static" label="Back to Education Hub" />
                </div>
                <div className="mb-6 text-center">
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] flex items-center justify-center gap-3">
                        <GraduationCap className="w-8 h-8 text-[#FF9F0A]" />
                        List Your Education Service
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-2 font-medium">
                        Join the Kanelijo ecosystem and attract thousands of students.
                    </p>
                </div>
                <div className="bg-[var(--bg-surface)] p-5 md:p-8 rounded-[20px] shadow-[var(--shadow-bento)] border border-[var(--border-subtle)]">
                    <ListEducationForm />
                </div>
            </div>
        </div>
    );
}
