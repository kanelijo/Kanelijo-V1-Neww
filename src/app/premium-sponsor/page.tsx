import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import PremiumCheckoutClient from './PremiumCheckoutClient';
import BackButton from '@/components/ui/BackButton';
import { CheckCircle2, Zap } from 'lucide-react';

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
            <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-12 sm:py-16 px-4 relative overflow-hidden">
                <div className="max-w-lg mx-auto bg-[var(--bg-surface)] p-8 rounded-[24px] text-center shadow-[var(--shadow-bento)] border border-[#30D158]/30">
                    <div className="w-16 h-16 bg-[#30D158]/10 border border-[#30D158]/25 flex items-center justify-center rounded-2xl mx-auto mb-5">
                        <CheckCircle2 className="w-8 h-8 text-[#30D158]" aria-hidden="true" />
                    </div>
                    <h1 className="text-2xl font-semibold tracking-[-0.02em] mb-2 text-[var(--text-primary)]">
                        Already Sponsored!
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm font-normal mb-7 leading-relaxed">
                        Your {type} is already marked as a Premium Sponsored Listing on Kanelijo. Your business is being prioritized automatically!
                    </p>
                    <BackButton
                        label={`Back to ${type === 'library' ? 'Libraries' : 'Shops'}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-semibold text-[var(--text-primary)] hover:border-[#FF9F0A]/50 transition-colors mx-auto"
                    />
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-10 sm:py-16 px-4 relative overflow-hidden">
            {/* Warm Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 h-[360px] w-[760px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
                style={{
                    background:
                        'radial-gradient(circle, rgba(255,159,10,0.42) 0%, rgba(255,107,74,0.26) 50%, transparent 100%)',
                }}
            />

            <div className="relative z-10 max-w-5xl mx-auto">
                <div className="mb-8">
                    <BackButton
                        label="Back"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:border-[#FF9F0A]/50 transition-colors"
                    />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
                    
                    {/* Marketing Pitch Details */}
                    <div>
                        <div className="inline-flex items-center gap-2 bg-[#FF9F0A]/10 text-[#FF9F0A] px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-[#FF9F0A]/25 mb-5">
                            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Premium Advertisement</span>
                        </div>
                        
                        <h1 className="text-3xl sm:text-5xl font-semibold text-[var(--text-primary)] leading-[1.08] mb-4 tracking-[-0.035em]">
                            Dominate the <span className="mango-text-gradient">Kanelijo</span> Discover Feed.
                        </h1>
                        <p className="text-base sm:text-lg text-[var(--text-secondary)] font-normal mb-8 leading-relaxed">
                            Upgrade your {type === 'library' ? 'Library' : 'Shop'} to a Sponsored Listing. We will pin your business to the absolute top of the search results with a glowing Gold Badge, driving massive daily student traffic to your business.
                        </p>
                        
                        <ul className="space-y-4 mb-8">
                            <li className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-[#30D158]/10 border border-[#30D158]/20 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4 text-[#30D158]" aria-hidden="true" />
                                </div>
                                <span className="font-medium text-sm sm:text-base text-[var(--text-primary)]">
                                    Ranked #1 Above Competitors
                                </span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-[#30D158]/10 border border-[#30D158]/20 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4 text-[#30D158]" aria-hidden="true" />
                                </div>
                                <span className="font-medium text-sm sm:text-base text-[var(--text-primary)]">
                                    Exclusive Sponsored Gold Badge
                                </span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-[#30D158]/10 border border-[#30D158]/20 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4 text-[#30D158]" aria-hidden="true" />
                                </div>
                                <span className="font-medium text-sm sm:text-base text-[var(--text-primary)]">
                                    Lifetime Activation. Zero Monthly Fees.
                                </span>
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
