'use client'

import { useRef, useState, useEffect } from 'react'
import { motion, useScroll, useVelocity, useSpring, useTransform } from 'framer-motion'
import { MapPin, Briefcase, GraduationCap, Users, Megaphone, CheckCircle2 } from 'lucide-react'

const roles = [
    {
        title: "Campus & Community Ambassador",
        desc: "Connect with students, creators, and hosts. Help expand Kanelijo and SecureBox. You are the face of Team43 in your region. No tech skills needed — just energy and drive.",
        tags: ["Community work", "Team43", "No experience needed"],
        icon: Users,
        accent: "#3b82f6",
        accentLight: "#eff6ff",
    },
    {
        title: "Frontend Developer",
        desc: "Help us build new features across Kanelijo, SecureBox, and Mocks. We use Next.js, TypeScript, and Tailwind CSS. You should be comfortable building clean, responsive UI components.",
        tags: ["Next.js", "TypeScript", "Tailwind", "Remote"],
        icon: Briefcase,
        accent: "#E05A38",
        accentLight: "#FDECE7",
    },
    {
        title: "Social Media & Content",
        desc: "Create authentic content that speaks to students — reels, posts, product launch updates. You understand genuine student culture and digital storytelling.",
        tags: ["Instagram", "WhatsApp", "Content", "Reels"],
        icon: Megaphone,
        accent: "#ec4899",
        accentLight: "#fdf2f8",
    },
    {
        title: "Student Advisor",
        desc: "You test new features across Kanelijo and SecureBox, give honest feedback, and tell us what students actually need. Your name goes directly on the platform.",
        tags: ["Student Advisor", "Product Testing", "Team43"],
        icon: GraduationCap,
        accent: "#10b981",
        accentLight: "#f0fdf4",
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
        <div className="bg-[#FAF9F6] text-[#1A1A1A] min-h-screen pt-16 sm:pt-20 pb-20 font-sans selection:bg-[#E86043] selection:text-white">

            {/* Header — Tight top padding to eliminate empty gaps */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center pt-2 sm:pt-4 mb-10 sm:mb-14">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FDECE7] text-[#D95338] text-xs font-black tracking-widest uppercase mb-3 shadow-2xs">
                    Join Team43
                </div>
                <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif text-[#111111] mb-4 tracking-tight leading-tight font-normal">
                    Build something <br />
                    <span className="text-[#E05A38]">
                        Team43 will remember.
                    </span>
                </h1>
                <p className="text-sm sm:text-lg text-stone-600 max-w-2xl mx-auto font-normal leading-relaxed mb-4">
                    Team43 is a focused builder team with an ambitious mission. Scroll down the roadmap &mdash; pick up your role.
                </p>
                <div className="flex justify-center items-center gap-2 text-stone-400 text-xs sm:text-sm animate-bounce mt-3">
                    <span>Scroll to walk the road</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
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
                            stroke="#e7e5e4"
                            strokeWidth="44"
                            strokeLinecap="round"
                        />
                        <path
                            d="M 160 0 C 260 200, 60 400, 160 650 C 260 900, 60 1100, 160 1350 C 260 1600, 60 1800, 160 2000"
                            stroke="white"
                            strokeWidth="4"
                            strokeDasharray="18 14"
                            strokeLinecap="round"
                        />
                    </svg>
                    {/* Progress road */}
                    <svg viewBox="0 0 320 2000" preserveAspectRatio="none" className="w-full h-full absolute top-0 left-0" fill="none">
                        <motion.path
                            d="M 160 0 C 260 200, 60 400, 160 650 C 260 900, 60 1100, 160 1350 C 260 1600, 60 1800, 160 2000"
                            stroke="#E05A38"
                            strokeWidth="44"
                            strokeLinecap="round"
                            style={{ pathLength, opacity: 0.18 }}
                        />
                        <motion.path
                            d="M 160 0 C 260 200, 60 400, 160 650 C 260 900, 60 1100, 160 1350 C 260 1600, 60 1800, 160 2000"
                            stroke="#E05A38"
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
                            stroke="#e7e5e4"
                            strokeWidth="28"
                            strokeLinecap="round"
                        />
                        <path
                            d="M 30 0 C 55 200, 5 400, 30 650 C 55 900, 5 1100, 30 1350 C 55 1600, 5 1800, 30 2000"
                            stroke="white"
                            strokeWidth="3"
                            strokeDasharray="12 10"
                            strokeLinecap="round"
                        />
                    </svg>
                    <svg viewBox="0 0 60 2000" preserveAspectRatio="none" className="w-full h-full absolute top-0 left-0" fill="none">
                        <motion.path
                            d="M 30 0 C 55 200, 5 400, 30 650 C 55 900, 5 1100, 30 1350 C 55 1600, 5 1800, 30 2000"
                            stroke="#E05A38"
                            strokeWidth="28"
                            strokeLinecap="round"
                            style={{ pathLength, opacity: 0.18 }}
                        />
                        <motion.path
                            d="M 30 0 C 55 200, 5 400, 30 650 C 55 900, 5 1100, 30 1350 C 55 1600, 5 1800, 30 2000"
                            stroke="#E05A38"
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
                                    className="absolute left-8 -translate-x-1/2 md:left-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center shadow-xl border-[3px] border-white z-10"
                                    style={{ background: role.accent }}
                                >
                                    <MapPin className="w-3 h-3 md:w-4 md:h-4 text-white" />
                                </div>

                                {/* Card */}
                                <motion.div
                                    initial={{ opacity: 0, y: 30, scale: 0.98 }}
                                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                    viewport={{ once: true, margin: "-60px" }}
                                    transition={{ duration: 0.45, ease: "easeOut" }}
                                    className="w-full max-w-xs md:max-w-sm bg-white rounded-[32px] p-6 md:p-8 border border-stone-200/80 shadow-xs"
                                    style={{
                                        marginLeft: !isRight && !isMobile() ? '10%' : undefined,
                                        marginRight: isRight && !isMobile() ? '10%' : undefined,
                                    }}
                                >
                                    {/* Accent top bar */}
                                    <div className="h-1.5 w-full rounded-full mb-6" style={{ background: role.accent }} />

                                    {/* Icon */}
                                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4" style={{ background: role.accentLight }}>
                                        <role.icon className="w-5 h-5" style={{ color: role.accent }} />
                                    </div>

                                    <h2 className="text-lg md:text-xl font-bold text-stone-900 mb-2 leading-tight">{role.title}</h2>
                                    <p className="text-stone-600 text-xs sm:text-sm font-normal leading-relaxed mb-4">{role.desc}</p>

                                    <div className="flex flex-wrap gap-1.5 mb-5">
                                        {role.tags.map((tag, tIdx) => (
                                            <span
                                                key={tIdx}
                                                className="text-xs font-bold px-2.5 py-1 rounded-full border"
                                                style={{ background: role.accentLight, color: role.accent, borderColor: role.accent + '33' }}
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>

                                    <a
                                        href={`mailto:onlyteam43@gmail.com?subject=Team43 Application: ${encodeURIComponent(role.title)}`}
                                        className="inline-flex items-center gap-1.5 text-xs font-bold py-2.5 px-5 rounded-full text-white transition-all shadow-sm hover:opacity-90 active:scale-95"
                                        style={{ background: role.accent }}
                                    >
                                        Apply to Team43 ↗
                                    </a>
                                </motion.div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Perks Section (Dark Card matching SecureBox) */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
                <div className="bg-[#141518] text-white rounded-[40px] p-8 md:p-14 text-center overflow-hidden relative border border-white/10 shadow-xl">
                    <div className="absolute top-0 right-0 w-72 h-72 bg-[#E05A38] opacity-10 blur-3xl rounded-full pointer-events-none" />

                    <h2 className="text-2xl sm:text-3xl font-serif font-normal text-white mb-2 relative z-10">
                        Why build with Team43
                    </h2>
                    <p className="text-stone-400 text-sm mb-10 relative z-10 max-w-md mx-auto">
                        No corporate fluff. Pure autonomy, real products, and code that serves real people.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
                        {[
                            { title: "Real experience", body: "Work on live products like Kanelijo and SecureBox used by real students. Goes straight on your resume." },
                            { title: "Name on platform", body: "Contributors are credited publicly on the Team43 and Kanelijo platforms." },
                            { title: "Flexible hours", body: "No fixed schedule. Work when inspiration strikes. Outcomes matter, not clock hours." },
                            { title: "First in line", body: "When Team43 projects generate revenue, early contributors get priority for paid roles." }
                        ].map((perk, i) => (
                            <div key={i} className="bg-white/5 border border-white/10 rounded-3xl p-5 text-left hover:bg-white/10 transition-colors">
                                <CheckCircle2 className="w-4 h-4 text-[#E05A38] mb-2.5" />
                                <h3 className="text-white font-bold text-sm mb-1.5">{perk.title}</h3>
                                <p className="text-stone-400 text-xs leading-relaxed">{perk.body}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 pt-8 border-t border-white/10 relative z-10">
                        <h3 className="text-lg font-bold text-white mb-1.5">Don&apos;t see your role?</h3>
                        <p className="text-stone-400 text-xs sm:text-sm mb-6 max-w-sm mx-auto">
                            If you have a skill and believe you can help Team43 build and scale &mdash; just write to us.
                        </p>
                        <a
                            href="mailto:onlyteam43@gmail.com"
                            className="inline-flex items-center gap-1.5 bg-white text-stone-900 font-bold px-7 py-3 rounded-full hover:bg-stone-100 transition-colors shadow-md text-xs sm:text-sm"
                        >
                            Write to Team43 ↗
                        </a>
                    </div>
                </div>
            </div>

        </div>
    )
}

// Helper to avoid SSR window access
function isMobile() {
    if (typeof window === 'undefined') return false
    return window.innerWidth < 768
}
