import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import BackButton from '@/components/ui/BackButton';
import { sendListingPublishedEmail } from '@/utils/sendListingEmail';

export default async function ListLibraryPage() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Must be logged in
    if (!user) {
        redirect('/login');
    }

    async function submitLibrary(formData: FormData) {
        'use server';
        const supabaseServer = createClient();
        
        const title = formData.get('title') as string;
        const description = formData.get('description') as string;
        const monthly_fee = parseFloat(formData.get('monthly_fee') as string);
        const seating_capacity = parseInt(formData.get('seating_capacity') as string);
        const address = formData.get('address') as string;
        
        const { data: { user } } = await supabaseServer.auth.getUser();
        if (!user) return;

        const { data: newLibrary, error } = await supabaseServer.from('libraries').insert({
            owner_id: user.id,
            title,
            description,
            monthly_fee,
            seating_capacity,
            address
        }).select().single();

        if (!error && newLibrary && user.email) {
            const fullName = user.user_metadata?.full_name || 'Owner'
            const firstName = fullName.split(' ')[0]
            const listingUrl = `https://team.kanelijo.com/libraries/${newLibrary.id}`
            sendListingPublishedEmail(user.email, firstName, 'Library', title, listingUrl).catch(console.error)
        }

        redirect('/libraries');
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-20 pb-20">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-6">
                    <BackButton label="Back to Libraries" />
                </div>
                
                <h1 className="text-3xl font-black text-gray-900 mb-6 flex items-center gap-3">
                    List Your Premium Library
                </h1>
                
                <form action={submitLibrary} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-6">
                    
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Library Name</label>
                        <input name="title" required placeholder="e.g. Focus Library & Study Zone" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Atmosphere & Description</label>
                        <textarea name="description" required rows={4} placeholder="Describe the silence, air conditioning, RO water availability, and desk quality..." className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Monthly Fee (₹)</label>
                            <input name="monthly_fee" type="number" required placeholder="e.g. 800" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Total Seats</label>
                            <input name="seating_capacity" type="number" required placeholder="e.g. 50" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Location / Address</label>
                        <input name="address" required placeholder="Exact street location..." className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#F0994E] outline-none transition-all" />
                    </div>

                    <div className="pt-2">
                        <button type="submit" className="w-full bg-gradient-to-r from-[#F0994E] to-[#E83A30] text-white font-black text-lg py-4 rounded-xl hover:opacity-90 shadow-md transition-all active:scale-[0.98]">
                            Publish Library
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
