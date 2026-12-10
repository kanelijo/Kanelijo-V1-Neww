'use client'

import { useRef, useState, useEffect } from 'react'
import { motion, useScroll, useVelocity, useSpring, useTransform } from 'framer-motion'
import { MapPin, Briefcase, GraduationCap, Users, Megaphone, CheckCircle2, ChevronDown, ArrowUpRight } from 'lucide-react'
import Footer from '@/components/layout/Footer'

const roles = [
    {
        title: "Campus & Community Lead",
        desc: "Connect with students, property owners, and local hubs to expand Kanelijo and #kanelijocommunity across campuses. No tech skills needed — just energy and drive.",
        tags: ["Community", "Student Outreach", "Leadership"],
        icon: Users,
        accent: "#FF9F0A",
    },
    {
        title: "Frontend & Full-Stack Engineer",
        desc: "Help us build scalable features across Kanelijo Real Estate, Stay Discovery, Personal Financing tools, and community workflows using Next.js, TypeScript, and Tailwind CSS.",
        tags: ["Next.js", "TypeScript", "Tailwind", "Remote"],
        icon: Briefcase,
        accent: "#FF6B4A",
    },
    {
        title: "Real Estate & Finance Growth Associate",
        desc: "Onboard property owners, coordinate verified real estate listings, and help expand Kanelijo's Personal Financing and student ecosystem across cities.",
        tags: ["Real Estate", "Personal Finance", "Partnerships"],
        icon: Megaphone,
        accent: "#AF52DE",
    },
    {
        title: "Student Advisor",
        desc: "Test new Kanelijo features, verify local stays and libraries, and shape student services around what learners truly need.",
        tags: ["Student Advisor", "Quality", "Product Testing"],
        icon: GraduationCap,
        accent: "#30D158",
    }
]

export default function JoinTeamPage() {
    const containerRef = useRef<HTMLDivElement>(null)
    const { scrollY } = useScroll()
    const scrollVelocity = useVelocity(scrollY)
    const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 })

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    })

    const pathLength = useSpring(scrollYProgress, { stiffness: 400, damping: 90 })

    const [isScrolling, setIsScrolling] = useState(false)

    useEffect(() => {
        return smoothVelocity.on("change", (latest) => {
            setIsScrolling(Math.abs(latest) > 10)
        })
    }, [smoothVelocity])

    // Character moves from top to bottom of the container
    const characterY = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])

    // Character sways left/right following the road curve
    const characterX = useTransform(
        scrollYProgress,
        [0, 0.2, 0.4, 0.6, 0.8, 1],
        ["0px", "55px", "-55px", "55px", "-55px", "0px"]
    )

    return (
        <div className="flex flex-col min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] font-sans selection:bg-[#FF6B4A] selection:text-white relative overflow-hidden">
            {/* Warm Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 h-[380px] w-[820px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
                style={{
                    background:
                        "radial-gradient(circle, rgba(255,159,10,0.42) 0%, rgba(255,107,74,0.28) 45%, rgba(255,55,95,0.16) 75%, transparent 100%)",
                }}
            />

            <div className="relative z-10 pt-10 sm:pt-14 pb-20">
                {/* Header */}
                <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center mb-10 sm:mb-14">
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 text-[#FF9F0A] text-xs font-semibold tracking-wider uppercase mb-4">
                        Careers &amp; Campus Community
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] mb-4 leading-[1.08]">
                        Build the future of <br />
                        <span className="mango-text-gradient">
                            Real Estate, Stay &amp; Finance.
                        </span>
                    </h1>
                    <p className="text-sm sm:text-lg text-[var(--text-secondary)] max-w-2xl mx-auto font-normal leading-relaxed mb-5">
                        Starting from student room finding, Kanelijo is scaling into Properties, Stay, Personal Financing, and student communities. Scroll down the roadmap &mdash; pick your role.
                    </p>
                    <div className="flex justify-center items-center gap-1.5 text-[var(--text-secondary)] text-xs sm:text-sm animate-bounce mt-2">
                        <span>Scroll to walk the road</span>
                        <ChevronDown className="w-4 h-4 text-[#FF9F0A]" aria-hidden="true" />
                    </div>
                </div>

                {/* Scrolling Roadmap Container */}
                <div ref={containerRef} className="relative max-w-5xl mx-auto px-4 md:px-0 py-6 sm:py-10">

                    {/* Desktop Highway SVG */}
                    <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[320px] h-full pointer-events-none z-0 hidden md:block">
                        {/* Road background */}
                        <svg viewBox="0 0 320 2000" preserveAspectRatio="none" className="w-full h-full" fill="none">
                            <path
                                d="M 160 0 C 260 200, 60 400, 160 650 C 260 900, 60 1100, 160 1350 C 260 1600, 60 1800, 160 2000"
                                stroke="var(--border-strong)"
                                strokeWidth="44"
                                strokeLinecap="round"
                            />
                            <path
                                d="M 160 0 C 260 200, 60 400, 160 650 C 260 900, 60 1100, 160 1350 C 260 1600, 60 1800, 160 2000"
                                stroke="var(--bg-surface)"
                                strokeWidth="4"
                                strokeDasharray="18 14"
                                strokeLinecap="round"
                            />
                        </svg>
                        {/* Mango Progress road */}
                        <svg viewBox="0 0 320 2000" preserveAspectRatio="none" className="w-full h-full absolute top-0 left-0" fill="none">
                            <motion.path
                                d="M 160 0 C 260 200, 60 400, 160 650 C 260 900, 60 1100, 160 1350 C 260 1600, 60 1800, 160 2000"
                                stroke="#FF9F0A"
                                strokeWidth="44"
                                strokeLinecap="round"
                                style={{ pathLength, opacity: 0.22 }}
                            />
                            <motion.path
                                d="M 160 0 C 260 200, 60 400, 160 650 C 260 900, 60 1100, 160 1350 C 260 1600, 60 1800, 160 2000"
                                stroke="#FF6B4A"
                                strokeWidth="4"
                                strokeDasharray="18 14"
                                strokeLinecap="round"
                                style={{ pathLength }}
                            />
                        </svg>
                    </div>

                    {/* Mobile Highway SVG */}
                    <div className="absolute top-0 bottom-0 left-8 w-[60px] pointer-events-none z-0 md:hidden">
                        <svg viewBox="0 0 60 2000" preserveAspectRatio="none" className="w-full h-full" fill="none">
                            <path
                                d="M 30 0 C 55 200, 5 400, 30 650 C 55 900, 5 1100, 30 1350 C 55 1600, 5 1800, 30 2000"
                                stroke="var(--border-strong)"
                                strokeWidth="28"
                                strokeLinecap="round"
                            />
                            <path
                                d="M 30 0 C 55 200, 5 400, 30 650 C 55 900, 5 1100, 30 1350 C 55 1600, 5 1800, 30 2000"
                                stroke="var(--bg-surface)"
                                strokeWidth="3"
                                strokeDasharray="12 10"
                                strokeLinecap="round"
                            />
                        </svg>
                        <svg viewBox="0 0 60 2000" preserveAspectRatio="none" className="w-full h-full absolute top-0 left-0" fill="none">
                            <motion.path
                                d="M 30 0 C 55 200, 5 400, 30 650 C 55 900, 5 1100, 30 1350 C 55 1600, 5 1800, 30 2000"
                                stroke="#FF9F0A"
                                strokeWidth="28"
                                strokeLinecap="round"
                                style={{ pathLength, opacity: 0.22 }}
                            />
                            <motion.path
                                d="M 30 0 C 55 200, 5 400, 30 650 C 55 900, 5 1100, 30 1350 C 55 1600, 5 1800, 30 2000"
                                stroke="#FF6B4A"
                                strokeWidth="3"
                                strokeDasharray="12 10"
                                strokeLinecap="round"
                                style={{ pathLength }}
                            />
                        </svg>
                    </div>

                    {/* The Walking Character — Desktop */}
                    <motion.div
                        className="absolute w-14 h-14 flex items-center justify-center text-3xl z-30 select-none pointer-events-none hidden md:flex"
                        style={{
                            left: '50%',
                            y: characterY,
                            x: characterX,
                            translateX: '-50%',
                            translateY: '-50%',
                            filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.25))',
                        }}
                    >
                        {isScrolling ? '🏃‍♂️' : '🧍‍♂️'}
                    </motion.div>

                    {/* Mobile character — stays on left road */}
                    <motion.div
                        className="absolute w-10 h-10 flex items-center justify-center text-2xl z-30 select-none pointer-events-none md:hidden"
                        style={{
                            left: '32px',
                            y: characterY,
                            translateX: '-50%',
                            translateY: '-50%',
                            filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.2))',
                        }}
                    >
                        {isScrolling ? '🏃‍♂️' : '🧍‍♂️'}
                    </motion.div>

                    {/* Role Cards */}
                    <div className="relative z-10 space-y-36 sm:space-y-48 md:space-y-64 py-12 pb-36">
                        {roles.map((role, idx) => {
                            const isRight = idx % 2 === 0
                            return (
                                <div key={idx} className={`flex ${isRight ? 'justify-end' : 'justify-start'} pl-20 md:pl-0`}>

                                    {/* Location pin on road */}
                                    <div
                                        className="absolute left-8 -translate-x-1/2 md:left-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center shadow-lg border-[3px] border-[var(--bg-surface)] z-10"
                                        style={{ background: role.accent }}
                                    >
                                        <MapPin className="w-3 h-3 md:w-4 md:h-4 text-white" aria-hidden="true" />
                                    </div>

                                    {/* Card */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 30, scale: 0.98 }}
                                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                        viewport={{ once: true, margin: "-60px" }}
                                        transition={{ duration: 0.45, ease: "easeOut" }}
                                        className={`w-full max-w-xs md:max-w-sm bg-[var(--bg-surface)] rounded-[24px] p-6 md:p-8 border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] hover:border-[rgba(255,159,10,0.34)] transition-colors ${
                                            isRight ? 'md:mr-[10%]' : 'md:ml-[10%]'
                                        }`}
                                    >
                                        {/* Accent top bar */}
                                        <div className="h-1.5 w-full rounded-full mb-6" style={{ background: role.accent }} />

                                        {/* Icon */}
                                        <div
                                            className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 border"
                                            style={{
                                                background: `${role.accent}18`,
                                                borderColor: `${role.accent}33`,
                                            }}
                                        >
                                            <role.icon className="w-5 h-5" style={{ color: role.accent }} aria-hidden="true" />
                                        </div>

                                        <h2 className="text-lg md:text-xl font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-2 leading-tight">
                                            {role.title}
                                        </h2>
                                        <p className="text-[var(--text-secondary)] text-xs sm:text-sm font-normal leading-relaxed mb-4">
                                            {role.desc}
                                        </p>

                                        <div className="flex flex-wrap gap-1.5 mb-5">
                                            {role.tags.map((tag, tIdx) => (
                                                <span
                                                    key={tIdx}
                                                    className="text-[11px] font-semibold px-2.5 py-1 rounded-full border"
                                                    style={{
                                                        background: `${role.accent}14`,
                                                        color: role.accent,
                                                        borderColor: `${role.accent}33`,
                                                    }}
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        <a
                                            href={`mailto:kannelijo@gmail.com?subject=Kanelijo Application: ${encodeURIComponent(role.title)}`}
                                            className="inline-flex items-center gap-1.5 text-xs font-semibold py-2.5 px-5 rounded-full text-white transition-all shadow-sm hover:brightness-105 active:scale-95"
                                            style={{ background: role.accent }}
                                        >
                                            <span>Apply to Kanelijo</span>
                                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                                        </a>
                                    </motion.div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Obsidian Perks Section */}
                <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-6">
                    <div className="bg-[#0B0B0F] text-[#F5F5F7] rounded-[24px] p-8 md:p-14 text-center overflow-hidden relative border border-white/10 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.72)]">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-20 right-0 w-80 h-80 rounded-full opacity-30 blur-[100px]"
                            style={{
                                background:
                                    "radial-gradient(circle, rgba(255,159,10,0.5) 0%, rgba(255,107,74,0.28) 55%, transparent 100%)",
                            }}
                        />

                        <p className="text-xs font-semibold uppercase tracking-wider text-[#FFB340] mb-2 relative z-10">
                            Why Kanelijo
                        </p>
                        <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-white mb-2 relative z-10">
                            Why build with <span className="mango-text-gradient">Kanelijo</span>
                        </h2>
                        <p className="text-[#A1A1A6] text-sm mb-10 relative z-10 max-w-md mx-auto leading-relaxed">
                            No corporate fluff. High ownership across Real Estate, Stay, Personal Financing, and Student Services.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
                            {[
                                { title: "Real experience", body: "Work on live products across Real Estate, Verified Stays, and Personal Financing used across India." },
                                { title: "Student Community", body: "Lead student initiatives and build meaningful networks across colleges and local communities." },
                                { title: "Flexible hours", body: "No fixed schedule. Outcomes and impact matter far more than clock hours." },
                                { title: "Growth with Kanelijo", body: "Early builders and campus leaders get priority as Kanelijo scales into Real Estate and Finance." }
                            ].map((perk, i) => (
                                <div key={i} className="bg-[#15151A]/90 border border-white/10 rounded-[20px] p-5 text-left hover:border-[#FF9F0A]/30 transition-colors">
                                    <CheckCircle2 className="w-4 h-4 text-[#FF9F0A] mb-2.5" aria-hidden="true" />
                                    <h3 className="text-white font-semibold text-sm mb-1.5">{perk.title}</h3>
                                    <p className="text-[#98989F] text-xs leading-relaxed">{perk.body}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-12 pt-8 border-t border-white/10 relative z-10">
                            <h3 className="text-lg font-semibold text-white mb-1.5">Don&apos;t see your role?</h3>
                            <p className="text-[#98989F] text-xs sm:text-sm mb-6 max-w-sm mx-auto">
                                If you have a skill and believe you can help Kanelijo build and scale &mdash; just write to us.
                            </p>
                            <a
                                href="mailto:kannelijo@gmail.com"
                                className="inline-flex items-center gap-1.5 bg-[#F5F5F7] text-[#0B0B0F] font-semibold px-7 py-3 rounded-full hover:bg-white transition-all shadow-sm text-xs sm:text-sm active:scale-[0.98]"
                            >
                                <span>Write to Kanelijo</span>
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    )
}
