import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import PremiumCheckoutClient from './PremiumCheckoutClient';
import BackButton from '@/components/ui/BackButton';
import { Store, BookOpen, CheckCircle2, Zap } from 'lucide-react';

export default async function PremiumSponsorPage({
    searchParams
}: {
    searchParams: { type?: string }
}) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login?message=Log in to upgrade your business');
    }

    // Default to shop if invalid
    const type = searchParams.type === 'library' ? 'library' : 'shop';
    const amount = type === 'library' ? 99 : 29;
    
    // Check if they already have premium status
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
        
    const isAlreadyPremium = type === 'library' ? profile?.is_premium_library : profile?.is_premium_shop;

    if (isAlreadyPremium) {
        return (
            <div className="min-h-screen bg-gray-50 pt-24 px-4 pb-12">
                <div className="max-w-lg mx-auto bg-white p-8 rounded-[2rem] text-center shadow-xl border border-green-100">
                    <div className="w-20 h-20 bg-green-50 flex items-center justify-center rounded-3xl mx-auto mb-6">
                        <CheckCircle2 className="w-10 h-10 text-green-500" />
                    </div>
                    <h1 className="text-2xl font-black mb-2 text-gray-900">Already Sponsored!</h1>
                    <p className="text-gray-500 font-medium mb-8">Your {type} is already marked as a Premium Sponsored Listing on Kanelijo. Your business is being prioritized automatically!</p>
                    <BackButton label={`Back to ${type === 'library' ? 'Libraries' : 'Shops'}`} />
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-24 px-4 pb-12">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <BackButton label="Back" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
                    
                    {/* Marketing Pitch Details */}
                    <div>
                        <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-100 to-amber-100 text-amber-800 px-4 py-2 rounded-full text-sm font-black uppercase tracking-widest border border-amber-200 mb-6 shadow-sm">
                            <Zap className="w-4 h-4 text-amber-600" />
                            Premium Advertisement
                        </div>
                        
                        <h1 className="text-4xl lg:text-5xl font-black text-gray-900 leading-tight mb-4 tracking-tight">
                            Dominate the <span className="text-[#E83A30]">Kanelijo</span> Discover Feed.
                        </h1>
                        <p className="text-lg text-gray-500 font-medium mb-8 leading-relaxed">
                            Upgrade your {type === 'library' ? 'Library' : 'Shop'} to a Sponsored Listing. We will pin your business to the absolute top of the search results with a glowing Gold Badge, driving massive daily student traffic to your business.
                        </p>
                        
                        <ul className="space-y-4 mb-8">
                            <li className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                                </div>
                                <span className="font-bold text-gray-700">Ranked #1 Above Competitors</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                                </div>
                                <span className="font-bold text-gray-700">Exclusive 🔥 Sponsored Gold Badge</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                                </div>
                                <span className="font-bold text-gray-700">Lifetime Activation. Zero Monthly Fees.</span>
                            </li>
                        </ul>
                    </div>

                    {/* Paywall Container */}
                    <div>
                        <PremiumCheckoutClient 
                            type={type} 
                            amount={amount} 
                            userId={user.id} 
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
