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
        <div className="min-h-screen bg-gray-50 pt-20 pb-20">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-6">
                    <BackButton label="Back to Shops" />
                </div>
                
                <h1 className="text-3xl font-black text-gray-900 mb-6">List Your Shop</h1>
                
                <ListShopForm />
            </div>
        </div>
    );
}
