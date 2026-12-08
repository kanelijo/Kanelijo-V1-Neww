import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import BackButton from '@/components/ui/BackButton';
import ListLibraryForm from './ListLibraryForm';

export default async function ListLibraryPage() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Must be logged in
    if (!user) {
        redirect('/login');
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-6 pb-20">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-4">
                    <BackButton className="static" label="Back to Libraries" />
                </div>
                
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-6 flex items-center gap-3">
                    List Your Library
                </h1>
                
                <ListLibraryForm />
            </div>
        </div>
    );
}
