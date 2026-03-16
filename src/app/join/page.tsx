'use client'

import { useRef, useState, useEffect } from 'react'
import { motion, useScroll, useVelocity, useSpring, useTransform } from 'framer-motion'
import { MapPin, Briefcase, GraduationCap, Users, Megaphone, CheckCircle2 } from 'lucide-react'

const roles = [
    {
        title: "City Ambassador — Sehore",
        desc: "Talk to room owners. Help them list on Kanelijo. You are the face of Kanelijo in Sehore. No tech skills needed — just energy and local knowledge.",
        tags: ["Office work", "Sehore based", "No experience needed"],
        icon: Users,
        color: "bg-blue-500",
        yPosition: 0.15
    },
    {
        title: "Frontend Developer",
        desc: "Help us build new features on the Kanelijo web app. We use Next.js, TypeScript, and Tailwind CSS. You should be comfortable building UI components.",
        tags: ["Next.js", "TypeScript", "Tailwind", "Remote"],
        icon: Briefcase,
        color: "bg-orange-500",
        yPosition: 0.40
    },
    {
        title: "Social Media & Content",
        desc: "Create content that speaks to students — reels, posts, WhatsApp updates. You understand student life in small Indian cities.",
        tags: ["Instagram", "WhatsApp", "Hinglish", "Reels"],
        icon: Megaphone,
        color: "bg-pink-500",
        yPosition: 0.65
    },
    {
        title: "Student Advisor",
        desc: "You are a student in Sehore. You test new features, give honest feedback, tell us what is actually useful. Your name goes on the website.",
        tags: ["Student in Sehore", "Product testing", "Feedback role"],
        icon: GraduationCap,
        color: "bg-green-500",
        yPosition: 0.90
    }
]

export default function JoinTeamPage() {
    const containerRef = useRef<HTMLDivElement>(null)
    const { scrollY } = useScroll()
    const scrollVelocity = useVelocity(scrollY)
    const smoothVelocity = useSpring(scrollVelocity, {
        damping: 50,
        stiffness: 400
    })

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    })

    // To make the character bound to the SVG path
    const pathLength = useSpring(scrollYProgress, { stiffness: 400, damping: 90 })

    const [isScrolling, setIsScrolling] = useState(false)

    useEffect(() => {
        return smoothVelocity.onChange((latest) => {
            if (Math.abs(latest) > 10) {
                if (!isScrolling) setIsScrolling(true)
            } else {
                if (isScrolling) setIsScrolling(false)
            }
        })
    }, [smoothVelocity, isScrolling])

    // Character position along the road container
    const characterY = useTransform(scrollYProgress, [0, 1], ["0%", "100%"])
    
    // Simulate the character swaying left and right with the curve
    const characterX = useTransform(scrollYProgress, 
        [0, 0.2, 0.4, 0.6, 0.8, 1], 
        ["0px", "60px", "-60px", "60px", "-60px", "0px"]
    )

    return (
        <div className="bg-gray-50 min-h-screen pt-28 pb-20 overflow-hidden font-sans">
            
            {/* Header */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-20 relative z-20">
                <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1.5 rounded-full font-bold text-sm tracking-widest uppercase mb-6 shadow-sm">
                    Join The Team
                </div>
                <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 tracking-tight leading-tight">
                    Build something <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E83A30] to-[#F0994E]">
                        Sehore will remember.
                    </span>
                </h1>
                <p className="text-xl text-gray-600 max-w-2xl mx-auto font-medium leading-relaxed">
                    Kanelijo is a small team with a big mission — making it easy for every student arriving in Sehore to find a safe, affordable room. Scroll down the roadmap to find your role.
                </p>
            </div>

            {/* Scrolling Roadmap Container */}
            <div ref={containerRef} className="relative max-w-5xl mx-auto px-4 md:px-0 py-10">
                
                {/* The Highway Background (SVG) */}
                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[300px] h-full pointer-events-none z-0 hidden md:block">
                    <svg viewBox="0 0 300 2000" preserveAspectRatio="none" className="w-full h-full text-gray-200" strokeWidth="8" fill="none">
                        {/* A curving road path */}
                        <path d="M 150 0 C 250 200, 50 400, 150 600 C 250 800, 50 1000, 150 1200 C 250 1400, 50 1600, 150 1800 C 250 1900, 150 2000, 150 2000" stroke="currentColor" strokeDasharray="16 16" strokeLinecap="round" />
                    </svg>
                    <svg viewBox="0 0 300 2000" preserveAspectRatio="none" className="w-full h-full text-[#E83A30] absolute top-0 left-0" strokeWidth="8" fill="none">
                        <motion.path 
                            d="M 150 0 C 250 200, 50 400, 150 600 C 250 800, 50 1000, 150 1200 C 250 1400, 50 1600, 150 1800 C 250 1900, 150 2000, 150 2000" 
                            stroke="currentColor" 
                            strokeLinecap="round"
                            style={{ pathLength }}
                        />
                    </svg>
                </div>

                {/* Mobile Highway (Straight Line) */}
                <div className="absolute top-0 bottom-0 left-8 w-2 bg-gray-200 rounded-full md:hidden z-0">
                    <motion.div 
                        className="w-full bg-[#E83A30] rounded-full origin-top"
                        style={{ scaleY: pathLength }}
                    />
                </div>

                {/* The Character! */}
                <motion.div 
                    className="absolute left-4 md:left-1/2 w-16 h-16 bg-white border-4 border-[#E83A30] rounded-full shadow-xl shadow-orange-900/20 z-30 flex items-center justify-center text-3xl transition-transform"
                    style={{ 
                        y: characterY,
                        x: typeof window !== 'undefined' && window.innerWidth > 768 ? characterX : "0px", 
                        translateX: "-50%",
                        translateY: "-50%" 
                    }}
                >
                    {isScrolling ? "🏃‍♂️" : "🧘‍♂️"}
                </motion.div>

                {/* The Role Blocks (Roadmap Stops) */}
                <div className="relative z-10 space-y-32 md:space-y-64 py-20 pb-40">
                    {roles.map((role, idx) => (
                        <div key={idx} className={`flex flex-col md:flex-row items-center gap-8 md:gap-16 ${idx % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                            
                            {/* Marker Pin */}
                            <div className={`hidden md:flex absolute left-1/2 -translate-x-1/2 w-10 h-10 ${role.color} text-white rounded-full items-center justify-center shadow-lg border-4 border-white z-10`}>
                                <MapPin className="w-4 h-4" />
                            </div>

                            {/* Mobile Marker */}
                            <div className={`md:hidden absolute left-8 -translate-x-1/2 w-8 h-8 ${role.color} text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white z-10`}>
                                <MapPin className="w-3 h-3" />
                            </div>

                            {/* Empty space for alternating layout */}
                            <div className="hidden md:block md:w-1/2" />

                            {/* Role Card */}
                            <div className="w-full pl-16 md:pl-0 md:w-1/2">
                                <motion.div 
                                    initial={{ opacity: 0, y: 50 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-100px" }}
                                    className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 hover:border-orange-200 transition-colors relative overflow-hidden group"
                                >
                                    <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${role.color} opacity-5 rounded-bl-full transition-transform group-hover:scale-110`} />
                                    
                                    <div className={`w-12 h-12 ${role.color} bg-opacity-10 rounded-2xl flex items-center justify-center mb-6`}>
                                        <role.icon className={`w-6 h-6 text-${role.color.replace('bg-', '')}`} />
                                    </div>
                                    
                                    <h2 className="text-2xl font-black text-gray-900 mb-3">{role.title}</h2>
                                    <p className="text-gray-600 font-medium leading-relaxed mb-6">{role.desc}</p>
                                    
                                    <div className="flex flex-wrap gap-2 mb-8">
                                        {role.tags.map((tag, tIdx) => (
                                            <span key={tIdx} className="bg-gray-100 text-gray-700 text-xs font-bold px-3 py-1.5 rounded-full border border-gray-200">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>

                                    <button className="w-full md:w-auto bg-gray-900 hover:bg-black text-white font-bold py-3 px-8 rounded-xl transition-all shadow-md active:scale-95 text-sm flex items-center justify-center gap-2">
                                        Apply for this role ↗
                                    </button>
                                </motion.div>
                            </div>

                        </div>
                    ))}
                </div>
            </div>

            {/* Perks Section (Bottom) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 mt-10">
                <div className="bg-gray-900 rounded-3xl p-10 md:p-16 text-center shadow-2xl overflow-hidden relative">
                    {/* Decorative blobs */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[#E83A30] opacity-10 blur-3xl rounded-full" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500 opacity-10 blur-3xl rounded-full" />
                    
                    <h2 className="text-3xl font-black text-white mb-12 relative z-10">What You Get</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left hover:bg-white/10 transition-colors">
                            <CheckCircle2 className="w-6 h-6 text-[#E83A30] mb-4" />
                            <h3 className="text-white font-bold mb-2">Real experience</h3>
                            <p className="text-gray-400 text-sm font-medium leading-relaxed">Work on a live product used by real students. Goes straight on your resume.</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left hover:bg-white/10 transition-colors">
                            <CheckCircle2 className="w-6 h-6 text-[#E83A30] mb-4" />
                            <h3 className="text-white font-bold mb-2">Name on platform</h3>
                            <p className="text-gray-400 text-sm font-medium leading-relaxed">Contributors are credited publicly on the Kanelijo about page.</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left hover:bg-white/10 transition-colors">
                            <CheckCircle2 className="w-6 h-6 text-[#E83A30] mb-4" />
                            <h3 className="text-white font-bold mb-2">Flexible hours</h3>
                            <p className="text-gray-400 text-sm font-medium leading-relaxed">No fixed schedule. Work when you can. Results matter, not hours.</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-left hover:bg-white/10 transition-colors">
                            <CheckCircle2 className="w-6 h-6 text-[#E83A30] mb-4" />
                            <h3 className="text-white font-bold mb-2">First in line</h3>
                            <p className="text-gray-400 text-sm font-medium leading-relaxed">If Kanelijo generates revenue, early contributors get priority for paid roles.</p>
                        </div>
                    </div>

                    <div className="mt-16 pt-10 border-t border-white/10 relative z-10">
                        <h3 className="text-xl font-bold text-white mb-4">Don't see your role?</h3>
                        <p className="text-gray-400 text-sm mb-6">If you have a skill and believe you can help Kanelijo grow — just write to us.</p>
                        <a href="mailto:team@kanelijo.com" className="inline-block bg-white text-gray-900 font-bold px-8 py-3 rounded-xl hover:bg-gray-100 transition-colors">
                            Write to us ↗
                        </a>
                    </div>
                </div>
            </div>
            
        </div>
    )
}
