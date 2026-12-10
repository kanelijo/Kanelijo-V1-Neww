import Link from 'next/link'
import { Camera, FileText, Users, ArrowLeft } from 'lucide-react'

export default function OwnerHandbookPage() {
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
                        Owner Handbook
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-3">
                        Owner Handbook: Manage Like a Pro
                    </h1>
                    <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                        Everything you need to know about listing your property, finding great tenants, and managing your bookings on Kanelijo.
                    </p>
                </div>

                {/* Quick Jump Pills */}
                <div className="flex flex-wrap gap-2 mb-8">
                    {[
                        { href: '#photos', label: 'Taking Great Photos' },
                        { href: '#descriptions', label: 'Winning Descriptions' },
                        { href: '#management', label: 'Tenant Management' },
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
                    {/* Great Photos */}
                    <section id="photos" className="bg-[var(--bg-surface)] p-6 sm:p-8 rounded-[20px] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]">
                        <div className="flex items-center gap-3.5 mb-6">
                            <div className="w-11 h-11 bg-[#FF9F0A]/10 border border-[#FF9F0A]/20 text-[#FF9F0A] rounded-xl flex items-center justify-center shrink-0">
                                <Camera className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                Taking Great Photos
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                            <div className="space-y-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-5">
                                <h3 className="font-semibold text-sm text-[#30D158]">Do&apos;s</h3>
                                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                                    <li>• Use natural daylighting (open windows)</li>
                                    <li>• Clear all clutter from the room</li>
                                    <li>• Take photos from the corners for scale</li>
                                    <li>• Highlight amenities like desk or AC</li>
                                </ul>
                            </div>
                            <div className="space-y-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-5">
                                <h3 className="font-semibold text-sm text-[#FF375F]">Don&apos;ts</h3>
                                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                                    <li>• Use dark or blurry images</li>
                                    <li>• Include people or laundry in photos</li>
                                    <li>• Use old or outdated photos</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    {/* Writing Descriptions */}
                    <section id="descriptions" className="p-6 sm:p-8 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-bento)]">
                        <div className="flex items-center gap-3.5 mb-5">
                            <div className="w-11 h-11 bg-[#AF52DE]/10 border border-[#AF52DE]/20 text-[#AF52DE] rounded-xl flex items-center justify-center shrink-0">
                                <FileText className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                Winning Descriptions
                            </h2>
                        </div>
                        <p className="text-[var(--text-secondary)] text-sm sm:text-[15px] mb-5 leading-relaxed">
                            A good description tells the tenant exactly what to expect. Mention:
                        </p>
                        <div className="flex flex-wrap gap-2.5">
                            {['Proximity to College', 'Wifi Speed', 'Meal Policy', 'Laundry Availability', 'Security Deposit', 'Guest Rules'].map(tag => (
                                <span
                                    key={tag}
                                    className="px-3.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-full text-xs font-medium text-[var(--text-primary)]"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* Managing Tenants */}
                    <section id="management" className="p-6 sm:p-8 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-bento)]">
                        <div className="flex items-center gap-3.5 mb-6">
                            <div className="w-11 h-11 bg-[#30D158]/10 border border-[#30D158]/20 text-[#30D158] rounded-xl flex items-center justify-center shrink-0">
                                <Users className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                                Tenant Management
                            </h2>
                        </div>
                        <ul className="space-y-5">
                            <li className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-[#30D158]/10 border border-[#30D158]/25 flex-shrink-0 flex items-center justify-center font-semibold text-xs text-[#30D158] tabular-nums">
                                    1
                                </div>
                                <div>
                                    <h4 className="font-semibold text-sm text-[var(--text-primary)]">Clear Rules</h4>
                                    <p className="text-sm text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                                        Set clear expectations about smoking, pets, and visitors from day one.
                                    </p>
                                </div>
                            </li>
                            <li className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-[#30D158]/10 border border-[#30D158]/25 flex-shrink-0 flex items-center justify-center font-semibold text-xs text-[#30D158] tabular-nums">
                                    2
                                </div>
                                <div>
                                    <h4 className="font-semibold text-sm text-[var(--text-primary)]">Written Agreements</h4>
                                    <p className="text-sm text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                                        Always use a rental agreement to protect both yourself and the tenant.
                                    </p>
                                </div>
                            </li>
                        </ul>
                    </section>
                </div>
            </div>
        </div>
    )
}
