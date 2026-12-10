import Link from 'next/link'
import { Camera, FileText, Users, ArrowLeft } from 'lucide-react'

export default function OwnerHandbookPage() {
    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen py-10 sm:py-14 px-4 sm:px-6">
            <div className="max-w-3xl mx-auto">
                <Link
                    href="/help"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors mb-7"
                >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                    <span>Back to Help</span>
                </Link>

                <div className="mb-8">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                        Owner Handbook
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-3">
                        Listing &amp; hosting clearly
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                        Practical steps to photograph rooms accurately, set clear rules, and connect directly with student tenants.
                    </p>
                </div>

                {/* Quick Jump Pills */}
                <div className="flex flex-wrap gap-2 mb-8">
                    {[
                        { href: '#photos', label: 'Photos' },
                        { href: '#descriptions', label: 'Details to include' },
                        { href: '#management', label: 'Tenant guidelines' },
                    ].map((pill) => (
                        <a
                            key={pill.href}
                            href={pill.href}
                            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                        >
                            {pill.label}
                        </a>
                    ))}
                </div>

                <div className="space-y-5">
                    {/* Great Photos */}
                    <section id="photos" className="bg-[var(--bg-surface)] p-6 rounded-2xl border border-[var(--border-subtle)]">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 bg-[#FBF6EA] dark:bg-[#272115] text-[#9A6B16] dark:text-[#DEC07D] rounded-xl flex items-center justify-center shrink-0">
                                <Camera className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                                Taking clear room photos
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2.5 rounded-xl bg-[#EEF3ED] dark:bg-[#192018] border border-[var(--border-subtle)] p-4">
                                <h3 className="font-semibold text-sm text-[#4B6B46] dark:text-[#81A97B]">Do</h3>
                                <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                                    <li>• Shoot in natural daylight with curtains open</li>
                                    <li>• Clear clutter off beds, desks, and floors</li>
                                    <li>• Capture from room corners to show space</li>
                                    <li>• Include study table, storage, and washroom</li>
                                </ul>
                            </div>
                            <div className="space-y-2.5 rounded-xl bg-[#FAF0E9] dark:bg-[#231B16] border border-[var(--border-subtle)] p-4">
                                <h3 className="font-semibold text-sm text-[#B24B2B] dark:text-[#E07A5B]">Avoid</h3>
                                <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-secondary)]">
                                    <li>• Dark, blurry, or heavy-flash photos</li>
                                    <li>• Photos with people or personal items</li>
                                    <li>• Outdated pictures from past tenants</li>
                                </ul>
                            </div>
                        </div>
                    </section>

                    {/* Writing Descriptions */}
                    <section id="descriptions" className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-[#F4F1FA] dark:bg-[#211D2C] text-[#634FA2] dark:text-[#B4A6E3] rounded-xl flex items-center justify-center shrink-0">
                                <FileText className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                                Details students look for
                            </h2>
                        </div>
                        <p className="text-[var(--text-secondary)] text-sm mb-4 leading-relaxed">
                            Mention these upfront to reduce repetitive phone calls:
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {['Distance to college', 'Wi-Fi availability', 'Meal policy', 'Laundry access', 'Security deposit', 'Visitor rules'].map(tag => (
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
                    <section id="management" className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B] rounded-xl flex items-center justify-center shrink-0">
                                <Users className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                                Simple tenant management
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex gap-3 p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                                <div className="w-7 h-7 rounded-full bg-[#EEF3ED] dark:bg-[#192018] shrink-0 flex items-center justify-center font-semibold text-xs text-[#4B6B46] dark:text-[#81A97B] tabular-nums">
                                    1
                                </div>
                                <div>
                                    <h3 className="font-semibold text-sm text-[var(--text-primary)]">Clear house rules</h3>
                                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                                        Share expectations on timings, electricity, and visitors before move-in.
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3 p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                                <div className="w-7 h-7 rounded-full bg-[#EEF3ED] dark:bg-[#192018] shrink-0 flex items-center justify-center font-semibold text-xs text-[#4B6B46] dark:text-[#81A97B] tabular-nums">
                                    2
                                </div>
                                <div>
                                    <h3 className="font-semibold text-sm text-[var(--text-primary)]">Written agreement</h3>
                                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                                        Use a simple written rent &amp; deposit receipt to protect both sides.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}
