import Link from 'next/link'
import { Shield, Coins, MapPin, ArrowLeft } from 'lucide-react'

export default function StudentGuidePage() {
    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen py-10 sm:py-16 px-4 sm:px-6 relative overflow-hidden">
            {/* Warm Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 h-[320px] w-[720px] -translate-x-1/2 rounded-full opacity-20 blur-[100px]"
                style={{
                    background:
                        'radial-gradient(circle, rgba(255,159,10,0.4) 0%, rgba(255,107,74,0.22) 55%, transparent 100%)',
                }}
            />

            <div className="relative z-10 max-w-4xl mx-auto">
                <Link
                    href="/help"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[#FF9F0A]/50 transition-colors mb-7"
                >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#FF9F0A]" aria-hidden="true" />
                    <span>Back to Help &amp; Support</span>
                </Link>

                <div className="mb-10">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-2">
                        Student Handbook
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-3">
                        Student Guide: Finding Your Perfect Space
                    </h1>
                    <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                        Finding a safe, student-friendly place to stay in a new city can be challenging. This guide covers everything you need to know to find a safe, affordable, and comfortable home.
                    </p>
                </div>

                {/* Quick Jump Pills */}
                <div className="flex flex-wrap gap-2 mb-8">
                    {[
                        { href: '#scam-prevention', label: 'Scam Prevention' },
                        { href: '#rent-negotiation', label: 'Rent Negotiation' },
                        { href: '#best-areas', label: 'Best Areas in Sehore' },
                    ].map((pill) => (
                        <a
                            key={pill.href}
                            href={pill.href}
                            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[#FF9F0A]/50 transition-colors"
                        >
                            {pill.label}
                        </a>
                    ))}
                </div>

                <div className="space-y-6">
                    {/* Scam Prevention */}
                    <section id="scam-prevention" className="bg-[var(--bg-surface)] p-6 sm:p-8 rounded-[20px] border border-[#FF375F]/25 shadow-[var(--shadow-bento)]">
                        <div className="flex items-center gap-3.5 mb-5">
                            <div className="w-11 h-11 bg-[#FF375F]/10 border border-[#FF375F]/20 text-[#FF375F] rounded-xl flex items-center justify-center shrink-0">
                                <Shield className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                How to Spot &amp; Avoid Scams
                            </h2>
                        </div>
                        <ul className="space-y-3.5 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                            <li className="flex gap-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF375F] flex-shrink-0 mt-2" />
                                <p>
                                    <strong className="font-semibold text-[var(--text-primary)]">Never pay before visiting:</strong> If an owner asks for a &ldquo;booking fee&rdquo; to show you the property, it&apos;s a scam.
                                </p>
                            </li>
                            <li className="flex gap-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF375F] flex-shrink-0 mt-2" />
                                <p>
                                    <strong className="font-semibold text-[var(--text-primary)]">Verify the owner:</strong> Ask to see the owner&apos;s ID and property documents if something feels off.
                                </p>
                            </li>
                            <li className="flex gap-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF375F] flex-shrink-0 mt-2" />
                                <p>
                                    <strong className="font-semibold text-[var(--text-primary)]">Generic photos:</strong> Beware of listings that use stock photos or photos that look too good for the price.
                                </p>
                            </li>
                        </ul>
                    </section>

                    {/* Rent Negotiation */}
                    <section id="rent-negotiation" className="p-6 sm:p-8 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-bento)]">
                        <div className="flex items-center gap-3.5 mb-5">
                            <div className="w-11 h-11 bg-[#30D158]/10 border border-[#30D158]/20 text-[#30D158] rounded-xl flex items-center justify-center shrink-0">
                                <Coins className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                Negotiating Your Rent
                            </h2>
                        </div>
                        <p className="text-[var(--text-secondary)] text-sm sm:text-[15px] mb-5 leading-relaxed">
                            Rent isn&apos;t always fixed. Use these tips to get the best deal:
                        </p>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[var(--text-secondary)]">
                            <li className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl">
                                <h3 className="font-semibold text-[var(--text-primary)] text-sm mb-1.5">
                                    Long-term commitment
                                </h3>
                                <p className="text-xs sm:text-sm leading-relaxed tabular-nums">
                                    Offered a 12-month stay? Ask for a 5-10% discount on the monthly rent.
                                </p>
                            </li>
                            <li className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl">
                                <h3 className="font-semibold text-[var(--text-primary)] text-sm mb-1.5">
                                    Group bookings
                                </h3>
                                <p className="text-xs sm:text-sm leading-relaxed">
                                    Bringing friends to rent multiple rooms? You have significant leverage.
                                </p>
                            </li>
                        </ul>
                    </section>

                    {/* Finding Best PGs */}
                    <section id="best-areas" className="p-6 sm:p-8 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-bento)]">
                        <div className="flex items-center gap-3.5 mb-5">
                            <div className="w-11 h-11 bg-[#FF9F0A]/10 border border-[#FF9F0A]/20 text-[#FF9F0A] rounded-xl flex items-center justify-center shrink-0">
                                <MapPin className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                Best Areas in Sehore
                            </h2>
                        </div>
                        <p className="text-[var(--text-secondary)] text-sm sm:text-[15px] mb-5">
                            For students, location is key. Look for PGs in these areas:
                        </p>
                        <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl bg-[var(--bg-canvas)] overflow-hidden">
                            <div className="flex justify-between items-center p-4 gap-3">
                                <div>
                                    <h4 className="font-semibold text-sm text-[var(--text-primary)]">Near Kotra Road</h4>
                                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">Close to main colleges and libraries</p>
                                </div>
                                <span className="px-3 py-1 bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 text-[#FF9F0A] rounded-full text-xs font-semibold shrink-0">
                                    Top Choice
                                </span>
                            </div>
                            <div className="flex justify-between items-center p-4 gap-3">
                                <div>
                                    <h4 className="font-semibold text-sm text-[var(--text-primary)]">Englishpura</h4>
                                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">Quiet area, good for studying</p>
                                </div>
                                <span className="px-3 py-1 bg-[#30D158]/10 border border-[#30D158]/25 text-[#30D158] rounded-full text-xs font-semibold shrink-0">
                                    Budget Friendly
                                </span>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}
