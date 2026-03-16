'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { MapPin, Briefcase, GraduationCap, Users, Megaphone, CheckCircle2 } from 'lucide-react'

const roles = [
    {
        title: "City Ambassador — Sehore",
        desc: "Talk to room owners. Help them list on Kanelijo. You are the face of Kanelijo in Sehore. No tech skills needed — just energy and local knowledge.",
        tags: ["Office work", "Sehore based", "No experience needed"],
        icon: Users,
        accent: "#3b82f6",
        accentLight: "#eff6ff",
    },
    {
        title: "Frontend Developer",
        desc: "Help us build new features on the Kanelijo web app. We use Next.js, TypeScript, and Tailwind CSS. You should be comfortable building UI components.",
        tags: ["Next.js", "TypeScript", "Tailwind", "Remote"],
        icon: Briefcase,
        accent: "#E83A30",
        accentLight: "#fff5f5",
    },
    {
        title: "Social Media & Content",
        desc: "Create content that speaks to students — reels, posts, WhatsApp updates. You understand student life in small Indian cities.",
        tags: ["Instagram", "WhatsApp", "Hinglish", "Reels"],
        icon: Megaphone,
        accent: "#ec4899",
        accentLight: "#fdf2f8",
    },
    {
        title: "Student Advisor",
        desc: "You are a student in Sehore. You test new features, give honest feedback, tell us what is actually useful. Your name goes on the website.",
        tags: ["Student in Sehore", "Product testing", "Feedback role"],
        icon: GraduationCap,
        accent: "#10b981",
        accentLight: "#f0fdf4",
    }
]

// The exact same path used in the SVG so the character can follow it
const ROAD_PATH_D = "M 160,0 C 260,150 60,300 160,500 C 260,700 60,900 160,1100 C 260,1300 60,1500 160,1700 C 260,1900 160,2100 160,2100"
const MOBILE_PATH_D = "M 50,0 C 110,150 10,300 70,500 C 130,700 10,900 70,1100 C 130,1300 10,1500 70,1700 C 110,1900 70,2100 70,2100"

export default function JoinTeamPage() {
    const containerRef = useRef<HTMLDivElement>(null)
    const svgPathRef = useRef<SVGPathElement>(null)
    const charRef = useRef<HTMLDivElement>(null)
    const [isScrolling, setIsScrolling] = useState(false)
    const [scrollProgress, setScrollProgress] = useState(0)
    const scrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
    const [isMobile, setIsMobile] = useState(false)

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768)
        checkMobile()
        window.addEventListener('resize', checkMobile)
        return () => window.removeEventListener('resize', checkMobile)
    }, [])

    const updateCharacter = useCallback(() => {
        const container = containerRef.current
        const path = svgPathRef.current
        const char = charRef.current
        if (!container || !path || !char) return

        const containerRect = container.getBoundingClientRect()
        const containerTop = containerRect.top + window.scrollY
        const containerHeight = container.scrollHeight

        const rawProgress = Math.max(0, Math.min(1,
            (window.scrollY - containerTop + window.innerHeight * 0.3) / (containerHeight - window.innerHeight * 0.4)
        ))

        setScrollProgress(rawProgress)

        const totalLength = path.getTotalLength()
        const point = path.getPointAtLength(rawProgress * totalLength)

        // Get the SVG element's bounding box to scale coordinates
        const svgEl = path.closest('svg')
        if (!svgEl) return
        const svgRect = svgEl.getBoundingClientRect()
        const viewBox = svgEl.viewBox.baseVal

        const scaleX = svgRect.width / viewBox.width
        const scaleY = svgRect.height / viewBox.height

        const charX = (point.x * scaleX) + svgRect.left - (container.getBoundingClientRect().left)
        const charY = (point.y * scaleY)

        char.style.transform = `translate(${charX - 24}px, ${charY - 24}px)`
    }, [])

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolling(true)
            updateCharacter()

            if (scrollTimeout.current) clearTimeout(scrollTimeout.current)
            scrollTimeout.current = setTimeout(() => {
                setIsScrolling(false)
            }, 600)
        }

        window.addEventListener('scroll', handleScroll, { passive: true })
        // Init on mount
        setTimeout(updateCharacter, 100)
        return () => {
            window.removeEventListener('scroll', handleScroll)
            if (scrollTimeout.current) clearTimeout(scrollTimeout.current)
        }
    }, [updateCharacter])

    const pathD = isMobile ? MOBILE_PATH_D : ROAD_PATH_D

    return (
        <div className="bg-gradient-to-b from-gray-50 to-white min-h-screen pt-28 pb-20 font-sans">

            {/* ── Header ─────────────────────────────────────── */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center mb-16">
                <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1.5 rounded-full font-bold text-sm tracking-widest uppercase mb-6 shadow-sm">
                    Join The Team
                </div>
                <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 tracking-tight leading-tight">
                    Build something <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E83A30] to-[#F0994E]">
                        Sehore will remember.
                    </span>
                </h1>
                <p className="text-xl text-gray-500 max-w-2xl mx-auto font-medium leading-relaxed mb-4">
                    Kanelijo is a small team with a big mission. Scroll down the highway — pick up your role.
                </p>
                <div className="flex justify-center items-center gap-2 text-gray-400 text-sm animate-bounce mt-4">
                    <span>Scroll to walk the road</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>

            {/* ── ROADMAP SECTION ─────────────────────────────── */}
            <div ref={containerRef} className="relative max-w-5xl mx-auto px-2 md:px-8" style={{ minHeight: '2400px' }}>

                {/* ── SVG Road ─────────────────────────────────── */}
                <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                    <svg
                        viewBox={isMobile ? "0 0 120 2100" : "0 0 320 2100"}
                        preserveAspectRatio="none"
                        className="absolute top-0 left-0 w-full h-full"
                        style={{ minHeight: '2400px' }}
                    >
                        {/* Road border / shadow */}
                        <path
                            d={pathD}
                            fill="none"
                            stroke="#d1d5db"
                            strokeWidth={isMobile ? "28" : "44"}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        {/* Road surface */}
                        <path
                            d={pathD}
                            fill="none"
                            stroke="#e5e7eb"
                            strokeWidth={isMobile ? "24" : "38"}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        {/* Dashed center line (white dashes) */}
                        <path
                            d={pathD}
                            fill="none"
                            stroke="white"
                            strokeWidth={isMobile ? "3" : "4"}
                            strokeDasharray={isMobile ? "14 12" : "18 15"}
                            strokeLinecap="round"
                        />
                        {/* Progress road (red reveal) */}
                        <path
                            d={pathD}
                            ref={svgPathRef}
                            fill="none"
                            stroke="#E83A30"
                            strokeWidth={isMobile ? "24" : "38"}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{
                                strokeDasharray: '10000',
                                strokeDashoffset: `${10000 - (scrollProgress * 10000)}`,
                                transition: 'stroke-dashoffset 0.08s linear',
                                mixBlendMode: 'multiply',
                                opacity: 0.15
                            }}
                        />
                        {/* Progress dashed centre line on top */}
                        <path
                            d={pathD}
                            fill="none"
                            stroke="#E83A30"
                            strokeWidth={isMobile ? "3" : "4"}
                            strokeDasharray={isMobile ? "14 12" : "18 15"}
                            strokeLinecap="round"
                            style={{
                                strokeDasharray: '10000',
                                strokeDashoffset: `${10000 - (scrollProgress * 10000)}`,
                                transition: 'stroke-dashoffset 0.08s linear',
                                opacity: 0.6
                            }}
                        />
                    </svg>
                </div>

                {/* ── The Walking Character ──────────────────────── */}
                <div
                    ref={charRef}
                    className="absolute z-30 w-12 h-12 flex items-center justify-center text-2xl select-none pointer-events-none"
                    style={{
                        top: 0,
                        left: 0,
                        filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.25))',
                        transition: 'transform 0.08s linear, filter 0.3s',
                        willChange: 'transform'
                    }}
                >
                    <span style={{ fontSize: '28px' }}>
                        {isScrolling ? '🏃‍♂️' : '🧍‍♂️'}
                    </span>
                </div>

                {/* ── Role Cards ─────────────────────────────────── */}
                <div className="relative z-10 pt-10">
                    {roles.map((role, idx) => {
                        const isRight = idx % 2 === 0
                        const topPercent = 12 + (idx * 22)
                        return (
                            <div
                                key={idx}
                                className="absolute w-full"
                                style={{ top: `${topPercent}%` }}
                            >
                                <div className={`flex ${isRight ? 'justify-end' : 'justify-start'} px-4 md:px-0`}
                                    style={{
                                        paddingLeft: isMobile ? '90px' : (!isRight && !isMobile ? '15%' : ''),
                                        paddingRight: (isRight && !isMobile) ? '15%' : ''
                                    }}
                                >
                                    <div
                                        className="relative bg-white rounded-3xl p-6 md:p-8 border border-gray-100 w-full max-w-xs md:max-w-sm"
                                        style={{
                                            boxShadow: '0 8px 32px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.06)',
                                            marginLeft: isRight || isMobile ? undefined : !isMobile ? '15%' : undefined,
                                            marginRight: !isRight && !isMobile ? undefined : !isMobile ? '15%' : undefined,
                                        }}
                                    >
                                        {/* Top accent bar */}
                                        <div className="h-1 rounded-full mb-6 -mx-8 -mt-8 rounded-t-3xl" style={{ background: role.accent, marginTop: '-2px', paddingTop:'2px' }} />

                                        {/* Location pin */}
                                        <div className="absolute -top-4 left-6 w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 border-white"
                                            style={{ background: role.accent }}>
                                            <MapPin className="w-4 h-4 text-white" />
                                        </div>

                                        {/* Icon */}
                                        <div className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4 mt-2"
                                            style={{ background: role.accentLight }}>
                                            <role.icon className="w-5 h-5" style={{ color: role.accent }} />
                                        </div>

                                        <h2 className="text-lg md:text-xl font-black text-gray-900 mb-2 leading-tight">{role.title}</h2>
                                        <p className="text-gray-500 text-sm font-medium leading-relaxed mb-4">{role.desc}</p>

                                        <div className="flex flex-wrap gap-1.5 mb-5">
                                            {role.tags.map((tag, tIdx) => (
                                                <span key={tIdx}
                                                    className="text-xs font-bold px-2.5 py-1 rounded-full border"
                                                    style={{ background: role.accentLight, color: role.accent, borderColor: role.accent + '33' }}>
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        <a
                                            href={`mailto:onlyteam43@gmail.com?subject=Application: ${encodeURIComponent(role.title)}`}
                                            className="inline-flex items-center gap-1 text-sm font-bold py-2.5 px-5 rounded-xl text-white transition-all shadow-sm hover:opacity-90 active:scale-95"
                                            style={{ background: role.accent }}
                                        >
                                            Apply ↗
                                        </a>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* ── Perks Section ─────────────────────────────────── */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                <div className="bg-gray-900 rounded-3xl p-10 md:p-16 text-center overflow-hidden relative"
                    style={{ boxShadow: '0 24px 64px rgba(0,0,0,0.18)' }}>
                    <div className="absolute top-0 right-0 w-72 h-72 bg-[#E83A30] opacity-10 blur-3xl rounded-full pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-500 opacity-10 blur-3xl rounded-full pointer-events-none" />

                    <h2 className="text-3xl font-black text-white mb-3 relative z-10">What you get</h2>
                    <p className="text-gray-400 mb-10 relative z-10">No salary (yet). But real experience that actually matters.</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
                        {[
                            { title: "Real experience", body: "Work on a live product used by real students in Sehore. Goes straight on your resume." },
                            { title: "Name on platform", body: "Contributors are credited publicly on the Kanelijo platform." },
                            { title: "Flexible hours", body: "No fixed schedule. Work when you can. Outcomes matter, not clock hours." },
                            { title: "First in line", body: "When Kanelijo generates revenue, early contributors get priority for paid roles." }
                        ].map((perk, i) => (
                            <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left hover:bg-white/10 transition-colors"
                                style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
                                <CheckCircle2 className="w-5 h-5 text-[#E83A30] mb-3" />
                                <h3 className="text-white font-bold mb-2">{perk.title}</h3>
                                <p className="text-gray-400 text-sm font-medium leading-relaxed">{perk.body}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-14 pt-10 border-t border-white/10 relative z-10">
                        <h3 className="text-xl font-bold text-white mb-2">Don't see your role?</h3>
                        <p className="text-gray-400 text-sm mb-6">If you have a skill and believe you can help Kanelijo grow — just write to us.</p>
                        <a href="mailto:onlyteam43@gmail.com"
                            className="inline-block bg-white text-gray-900 font-bold px-8 py-3 rounded-xl hover:bg-gray-100 transition-colors shadow-lg">
                            Write to us ↗
                        </a>
                    </div>
                </div>
            </div>

        </div>
    )
}
