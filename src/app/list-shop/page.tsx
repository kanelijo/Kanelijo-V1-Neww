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
        <div className="min-h-screen bg-[var(--bg-canvas)] pt-6 pb-20">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-4">
                    <BackButton className="static" label="Back to Shops" />
                </div>
                
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-6">List Your Shop</h1>
                
                <ListShopForm />
            </div>
        </div>
    );
}
