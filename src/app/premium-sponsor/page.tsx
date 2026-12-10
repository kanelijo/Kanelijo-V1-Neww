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

    const type = searchParams.type === 'library' ? 'library' : 'shop';
    const amount = type === 'library' ? 99 : 29;

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    const isAlreadyPremium = type === 'library' ? profile?.is_premium_library : profile?.is_premium_shop;

    if (isAlreadyPremium) {
        return (
            <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-12 sm:py-16 px-4">
                <div className="max-w-lg mx-auto bg-[var(--bg-surface)] p-8 rounded-2xl text-center border border-[var(--border-subtle)]">
                    <div className="w-14 h-14 bg-[var(--tint-sage)] border border-[#B5C8B2]/45 flex items-center justify-center rounded-xl mx-auto mb-5">
                        <CheckCircle2 className="w-7 h-7 text-[#4B6B46] dark:text-[#8FB888]" aria-hidden="true" />
                    </div>
                    <h1 className="text-2xl font-semibold tracking-[-0.02em] mb-2 text-[var(--text-primary)]">
                        Already sponsored
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mb-6 leading-relaxed">
                        Your {type} already has Sponsored status on Kanelijo.
                    </p>
                    <BackButton
                        label={`Back to ${type === 'library' ? 'Libraries' : 'Shops'}`}
                        className="!static inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors mx-auto shadow-none"
                    />
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-10 sm:py-16 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <BackButton
                        label="Back"
                        className="!static inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors shadow-none"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">

                    {/* Concise Overview */}
                    <div>
                        <div className="inline-flex items-center gap-2 bg-[var(--tint-peach)] text-[#B24B2B] dark:text-[#E07A5B] px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border border-[#D99B84]/30 mb-4">
                            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Sponsored Listing</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] leading-[1.12] mb-3 tracking-[-0.03em]">
                            Feature your {type === 'library' ? 'library' : 'shop'} at the top
                        </h1>
                        <p className="text-sm sm:text-base text-[var(--text-secondary)] mb-7 leading-relaxed">
                            Pin your {type === 'library' ? 'library' : 'shop'} above regular listings so nearby students see it first. One-time upgrade, no monthly fees.
                        </p>

                        <ul className="space-y-3.5">
                            <li className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-full bg-[var(--tint-sage)] border border-[#B5C8B2]/45 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4 text-[#4B6B46] dark:text-[#8FB888]" aria-hidden="true" />
                                </div>
                                <span className="font-medium text-sm text-[var(--text-primary)]">
                                    Top placement in {type === 'library' ? 'library' : 'shop'} results
                                </span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-full bg-[var(--tint-sage)] border border-[#B5C8B2]/45 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4 text-[#4B6B46] dark:text-[#8FB888]" aria-hidden="true" />
                                </div>
                                <span className="font-medium text-sm text-[var(--text-primary)]">
                                    Sponsored badge on your listing
                                </span>
                            </li>
                            <li className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded-full bg-[var(--tint-sage)] border border-[#B5C8B2]/45 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="w-4 h-4 text-[#4B6B46] dark:text-[#8FB888]" aria-hidden="true" />
                                </div>
                                <span className="font-medium text-sm text-[var(--text-primary)]">
                                    One-time lifetime activation
                                </span>
                            </li>
                        </ul>
                    </div>

                    {/* Checkout Card */}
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
