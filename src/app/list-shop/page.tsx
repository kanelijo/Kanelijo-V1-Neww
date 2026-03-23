import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import BackButton from '@/components/ui/BackButton';
import { sendListingPublishedEmail } from '@/utils/sendListingEmail';

export default async function ListShopPage() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Must be logged in
    if (!user) {
        redirect('/login');
    }

    async function submitShop(formData: FormData) {
        'use server';
        const supabaseServer = createClient();
        
        const title = formData.get('title') as string;
        const description = formData.get('description') as string;
        const shop_type = formData.get('shop_type') as string;
        const price_range = formData.get('price_range') as string;
        const address = formData.get('address') as string;
        
        const { data: { user } } = await supabaseServer.auth.getUser();
        if (!user) return;

        const { data: newShop, error } = await supabaseServer.from('shops').insert({
            owner_id: user.id,
            title,
            description,
            shop_type,
            price_range,
            address
        }).select().single();

        if (!error && newShop && user.email) {
            const fullName = user.user_metadata?.full_name || 'Owner'
            const firstName = fullName.split(' ')[0]
            const listingUrl = `https://team.kanelijo.com/shops/${newShop.id}`
            sendListingPublishedEmail(user.email, firstName, 'Shop', title, listingUrl).catch(console.error)
        }

        redirect('/shops');
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-20 pb-20">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-6">
                    <BackButton label="Back to Shops" />
                </div>
                
                <h1 className="text-3xl font-black text-gray-900 mb-6">List Your Shop</h1>
                
                <form action={submitShop} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-5">
                    
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Shop / Business Name</label>
                        <input name="title" required placeholder="e.g. Verma Tiffin Center" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Description</label>
                        <textarea name="description" required rows={3} placeholder="Describe what you offer students..." className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Shop Category</label>
                            <select name="shop_type" required className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#E83A30] outline-none">
                                <option value="tiffin">Tiffin Center</option>
                                <option value="bookstore">Bookstore</option>
                                <option value="grocery">Grocery / Mart</option>
                                <option value="laundry">Laundry</option>
                                <option value="cafe">Cafe / Hangout</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Avg Pricing Estimate</label>
                            <input name="price_range" required placeholder="e.g. ₹2000 - ₹2500/mo" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Physical Address</label>
                        <input name="address" required placeholder="Full street address in Sehore..." className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#E83A30] outline-none" />
                    </div>

                    <button type="submit" className="mt-4 bg-[#E83A30] text-white font-bold py-4 rounded-xl hover:bg-orange-600 transition-colors w-full">
                        Publish Shop Listing
                    </button>
                </form>
            </div>
        </div>
    );
}
