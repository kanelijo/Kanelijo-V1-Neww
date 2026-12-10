import { Briefcase, GraduationCap, Users, Megaphone, CheckCircle2, ArrowUpRight } from 'lucide-react'
import Footer from '@/components/layout/Footer'

const ROLES = [
    {
        title: "Campus & Community Lead",
        desc: "Connect students, property owners, and local study hubs to grow Kanelijo on campus.",
        tags: ["Community", "Student Outreach"],
        icon: Users,
        tile: "bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B]",
    },
    {
        title: "Frontend & Full-Stack Engineer",
        desc: "Build product flows across stays, real estate listings, and personal financing using Next.js and TypeScript.",
        tags: ["Next.js", "TypeScript", "Remote"],
        icon: Briefcase,
        tile: "bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B]",
    },
    {
        title: "Real Estate & Finance Associate",
        desc: "Onboard property owners, verify real estate listings, and support local financing inquiries.",
        tags: ["Real Estate", "Partnerships"],
        icon: Megaphone,
        tile: "bg-[#FBF6EA] dark:bg-[#272115] text-[#9A6B16] dark:text-[#DEC07D]",
    },
    {
        title: "Student Advisor",
        desc: "Test new features, verify local rooms and libraries, and help us improve the student experience.",
        tags: ["Product Testing", "Verification"],
        icon: GraduationCap,
        tile: "bg-[#F4F1FA] dark:bg-[#211D2C] text-[#634FA2] dark:text-[#B4A6E3]",
    },
] as const

const PERKS = [
    {
        title: "Real experience",
        body: "Ship live features across student stays, real estate, and financing.",
    },
    {
        title: "Student community",
        body: "Work directly with students, hosts, and campus hubs.",
    },
    {
        title: "Flexible schedule",
        body: "Work around classes and exams — outcomes matter more than hours.",
    },
    {
        title: "Early ownership",
        body: "Take direct responsibility on real products as Kanelijo grows.",
    },
] as const

export default function JoinTeamPage() {
    return (
        <div className="flex flex-col min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-16 space-y-10">

                {/* Editorial Header */}
                <header className="text-center max-w-2xl mx-auto">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                        Careers &amp; Campus Team
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-3">
                        Build with Kanelijo
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                        We&apos;re an early-stage team simplifying student stays, verified properties, libraries, and personal financing.
                    </p>
                </header>

                {/* Open Roles Grid */}
                <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {ROLES.map((role) => {
                        const Icon = role.icon
                        return (
                            <article
                                key={role.title}
                                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col justify-between"
                            >
                                <div>
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${role.tile}`}>
                                        <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                                    </div>
                                    <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
                                        {role.title}
                                    </h2>
                                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                                        {role.desc}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 mb-6">
                                        {role.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <a
                                        href={`mailto:kannelijo@gmail.com?subject=Kanelijo Application: ${encodeURIComponent(role.title)}`}
                                        className="inline-flex items-center gap-1.5 text-xs font-semibold py-2.5 px-5 rounded-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white transition-colors"
                                    >
                                        <span>Apply via email</span>
                                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                    </a>
                                </div>
                            </article>
                        )
                    })}
                </section>

                {/* Why Build With Kanelijo — Soft Sage Section */}
                <section className="rounded-2xl bg-[#EEF3ED] dark:bg-[#192018] border border-[var(--border-subtle)] p-6 sm:p-9">
                    <div className="text-center max-w-xl mx-auto mb-8">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#4B6B46] dark:text-[#81A97B] mb-2">
                            Why Kanelijo
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] mb-2">
                            Small team, direct ownership
                        </h2>
                        <p className="text-sm text-[var(--text-secondary)]">
                            No corporate layers — work directly on products used by students and property owners.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        {PERKS.map((perk) => (
                            <div
                                key={perk.title}
                                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5"
                            >
                                <CheckCircle2 className="w-4 h-4 text-[#4B6B46] dark:text-[#81A97B] mb-2.5" aria-hidden="true" />
                                <h3 className="font-semibold text-sm text-[var(--text-primary)] mb-1">
                                    {perk.title}
                                </h3>
                                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                                    {perk.body}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="text-center pt-6 border-t border-[var(--border-subtle)]">
                        <p className="text-sm font-semibold text-[var(--text-primary)] mb-1">
                            Don&apos;t see your role?
                        </p>
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mb-5 max-w-md mx-auto">
                            Send a short note on what you&apos;d like to build or help with.
                        </p>
                        <a
                            href="mailto:kannelijo@gmail.com"
                            className="inline-flex items-center gap-1.5 bg-[#B24B2B] text-white hover:bg-[#9C3F23] font-semibold px-6 py-2.5 rounded-full transition-colors text-xs sm:text-sm"
                        >
                            <span>Write to Kanelijo</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                    </div>
                </section>

            </main>

            <Footer />
        </div>
    )
}
