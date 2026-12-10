import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import BackButton from '@/components/ui/BackButton';
import ListShopForm from './ListShopForm';

export default async function ListShopPage() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Must be logged in
    if (!user) {
        redirect('/login');
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-6 sm:pt-10 pb-20">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-4">
                    <BackButton className="static" label="Back to Shops" />
                </div>

                <div className="mb-6">
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                        List your shop
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-1.5">
                        Add your tiffin service, bookstore, or local shop for nearby students.
                    </p>
                </div>

                <ListShopForm />
            </div>
        </div>
    );
}
