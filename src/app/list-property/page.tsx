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
        <div className="min-h-screen bg-gray-50 pt-4 sm:pt-6 pb-12 relative">
            <BackButton />
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-black uppercase tracking-wider mb-2 border border-emerald-200">
                        <span>✨ 100% Free Listing - Direct Buyers & Tenants</span>
                    </div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">List Your Property Free</h1>
                    <p className="text-gray-500 mt-2">
                        Sell or rent your Home, Plot, or Commercial Hall with zero brokerage across India.
                    </p>
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <ListPropertyForm />
                </div>
            </div>
        </div>
    );
}
