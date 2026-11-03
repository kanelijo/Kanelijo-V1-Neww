import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Metadata } from 'next';
import {
    Download, ExternalLink, Shield, Globe,
    ArrowRight, Terminal, Layers, Sparkles, Users, User,
    CheckCircle2, Flame, Laptop, Heart, Mail
} from 'lucide-react';

export const metadata: Metadata = {
    title: "Team43 — The Product & Engineering Engine of Cataverse",
    description: "Team43 is the product, software, and engineering collective under Cata (Cataverse) founded by Nilesh Kuntal. Builders of Kanelijo, SecureBox, Mocks, and next-gen student tech.",
    alternates: { canonical: 'https://kanelijo.com/team43' },
    openGraph: {
        title: "Team43 — The Product & Engineering Engine of Cataverse",
        description: "The builder collective behind Kanelijo, SecureBox, Mocks, and the Cataverse ecosystem.",
        images: ['/main-logo.jpeg'],
    }
};


    const team43Schema = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Organization',
                '@id': 'https://kanelijo.com/team43#organization',
                name: 'Team43',
                alternateName: ['Team 43', 'Team43 Collective', 'Team43 Builds'],
                url: 'https://kanelijo.com/team43',
                logo: 'https://kanelijo.com/main-logo.jpeg',
                description: 'Team43 is the product, software, and engineering collective under Cataverse founded by Nilesh Kuntal, building Kanelijo, SecureBox, and Mocks.',
                founder: {
                    '@type': 'Person',
                    name: 'Nilesh Kuntal',
                    jobTitle: 'Founder & Lead Architect',
                    url: 'https://kanelijo.com/team43',
                },
                parentOrganization: {
                    '@type': 'Organization',
                    name: 'Cataverse',
                },
                subOrganization: [
                    {
                        '@type': 'SoftwareApplication',
                        name: 'SecureBox',
                        url: 'https://kanelijo.com/securebox',
                        downloadUrl: 'https://kanelijo.com/SecureBox.apk',
                    },
                    {
                        '@type': 'WebApplication',
                        name: 'Kanelijo',
                        url: 'https://kanelijo.com',
                    },
                ],
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    {
                        '@type': 'ListItem',
                        position: 1,
                        name: 'Kanelijo',
                        item: 'https://kanelijo.com',
                    },
                    {
                        '@type': 'ListItem',
                        position: 2,
                        name: 'Team43',
                        item: 'https://kanelijo.com/team43',
                    },
                ],
            },
        ],
    };

export default function Team43Page() {
    const builds = [
        {
            id: 'kanelijo',
            name: 'Kanelijo',
            tagline: 'Student Living & Zero Brokerage Accommodation',
            category: 'Web Platform • Live Nationwide',
            status: 'Flagship Platform',
            statusColor: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
            appIcon: '/main-logo.jpeg',
            icon: Globe,
            description:
                'India’s student-first accommodation platform connecting students directly with verified property owners. Browse PGs, private rooms, hostels, and discover local study libraries with 0% brokerage fees.',
            highlights: ['200+ Verified Rooms', '0% Brokerage Guarantee', 'In-Person Verification', 'Education & Library Hub'],
            primaryAction: {
                label: 'Explore Rooms',
                href: '/rooms',
                isExternal: false,
            },
            secondaryAction: {
                label: 'List a Property',
                href: '/list-room',
                isExternal: false,
            },
            badge: 'Web App'
        },
        {
            id: 'securebox',
            name: 'SecureBox (Animal Smash)',
            tagline: 'Stealth Privacy Vault Disguised as an Arcade Game',
            category: 'Android Mobile App & Web App • 53.4 MB',
            status: 'Updated Today 04:29 PM',
            statusColor: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30',
            appIcon: '/securebox-icon.png',
            iconScale: 'scale-[1.48]',
            icon: Shield,
            description:
                'An ultra-private communication app hidden inside a genuine 200-level brick-breaker arcade game. Chat and connect peer-to-peer either via the native Android APK or directly on the web app without installing anything.',
            highlights: ['Hold-to-Unlock Gate', 'P2P Audio & Video Calls', 'Web Version (No Install)', 'Instant Panic Wipe'],
            updatedAt: '01 Nov 2026, 04:29 PM',
            primaryAction: {
                label: 'Download APK (53.4 MB)',
                href: '/SecureBox.apk',
                isDownload: true,
                filename: 'SecureBox-AnimalSmash.apk'
            },
            secondaryAction: {
                label: 'Open Web App',
                href: 'https://thesecurebox.vercel.app/',
                isExternal: true,
            },
            tertiaryAction: {
                label: 'Overview',
                href: '/securebox',
                isExternal: false,
            },
            badge: 'Android & Web'
        },
        {
            id: 'mocks',
            name: 'Mocks',
            tagline: 'High-Speed Student Test Preparation & Practice',
            category: 'Exam Tech • Web & Practice Suite',
            status: 'Active Build',
            statusColor: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20',
            appIcon: null,
            icon: Laptop,
            description:
                'A distraction-free, lightning-fast testing environment tailored for collegiate and competitive examinations. Practice with timed mock papers, analyze weaknesses, and track performance scores without clutter or ads.',
            highlights: ['Timed Exam Simulation', 'Instant Performance Analytics', 'Topic-wise Question Banks', 'Zero Distraction UI'],
            primaryAction: {
                label: 'Explore Education Hub',
                href: '/education',
                isExternal: false,
            },
            secondaryAction: {
                label: 'Contact for Early Access',
                href: '/contact',
                isExternal: false,
            },
            badge: 'Platform'
        },
    ];

    return (
        <div className="bg-[#FAF9F6] text-[#1A1A1A] font-sans min-h-screen selection:bg-[#E86043] selection:text-white">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(team43Schema) }}
            />
            
            {/* DEDICATED TEAM43 HEADER — NO HOUSING / ROOM NAVIGATION */}
            <header className="sticky top-0 z-40 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-stone-200/80">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    
                    {/* Left: Brand + Org Tag */}
                    <div className="flex items-center gap-2.5">
                        <Link href="/" className="flex items-center gap-2 group">
                            <Image
                                src="/main-logo.jpeg"
                                alt="Kanelijo Logo"
                                width={26}
                                height={26}
                                className="rounded-md group-hover:scale-105 transition-transform shadow-2xs"
                            />
                            <span className="text-xs font-black tracking-widest uppercase text-stone-500 group-hover:text-black">
                                KANELIJO
                            </span>
                        </Link>
                        <span className="text-stone-300 text-xs">/</span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#141518] text-white text-[10px] font-black uppercase tracking-wider shadow-2xs">
                            <span>TEAM43</span>
                        </span>
                    </div>

                    {/* Center/Right: Team43 Actions & Builds */}
                    <div className="flex items-center gap-2 sm:gap-4">
                        <a
                            href="#builds"
                            className="text-xs font-bold uppercase tracking-wider text-stone-600 hover:text-black transition-colors hidden sm:inline"
                        >
                            Builds
                        </a>
                        <a
                            href="#philosophy"
                            className="text-xs font-bold uppercase tracking-wider text-stone-600 hover:text-black transition-colors hidden sm:inline"
                        >
                            Philosophy
                        </a>
                        <a
                            href="#team"
                            className="text-xs font-bold uppercase tracking-wider text-stone-600 hover:text-black transition-colors hidden sm:inline"
                        >
                            Team
                        </a>

                        {/* Hidden on mobile, shown on desktop */}
                        <Link
                            href="/securebox"
                            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FDECE7] text-[#D95338] text-[11px] font-black uppercase tracking-wider hover:brightness-95 transition-all shadow-2xs"
                        >
                            <Shield className="w-3 h-3" />
                            <span>SecureBox</span>
                        </Link>

                        <Link
                            href="/join"
                            className="flex items-center gap-1.5 px-4 py-1.5 sm:py-2 rounded-full bg-[#18181B] text-white font-bold text-xs hover:bg-black transition-all shadow-sm active:scale-95"
                        >
                            <span>Join Team</span>
                        </Link>
                    </div>

                </div>
            </header>

            {/* HERO SECTION — Tight top padding on mobile to avoid empty gaps */}
            <section className="border-b border-stone-200/80 bg-[#FAF9F6] pt-4 pb-8 sm:pt-14 sm:pb-14">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    
                    {/* Eyebrow Pill */}
                    <div className="flex items-center gap-2 mb-2 sm:mb-4 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141518] text-white text-[10px] font-black uppercase tracking-wider shadow-2xs">
                            <Layers className="w-3 h-3 text-[#E05A38]" />
                            <span>Cataverse Labs</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDECE7] text-[#D95338] text-[10px] font-black uppercase tracking-wider">
                            <span>TEAM43</span>
                        </span>
                    </div>

                    <p className="text-[11px] sm:text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                        THE BUILDER COLLECTIVE
                    </p>

                    <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif tracking-tight text-[#111111] leading-[1.14] mb-4 sm:mb-6 font-normal">
                        We build things that matter.
                    </h1>

                    <p className="text-sm sm:text-lg text-stone-600 leading-relaxed max-w-2xl font-normal mb-5 sm:mb-8">
                        Team43 is the core software and product engineering team operating under our parent umbrella, <strong className="text-stone-900 font-semibold">Cata</strong> (the <strong className="text-stone-900 font-semibold">Cataverse</strong>). We design and ship high-utility tools, privacy apps, and student platforms from the ground up.
                    </p>

                    {/* Quick Meta Pills */}
                    <div className="flex flex-wrap items-center gap-2 pt-4 sm:pt-6 border-t border-stone-200/60 text-xs font-medium text-stone-600">
                        <div className="flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white border border-stone-200 shadow-2xs">
                            <User className="w-3.5 h-3.5 text-[#D95338]" />
                            <span>Founded by <strong className="text-stone-900">Nilesh Kuntal</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white border border-stone-200 shadow-2xs">
                            <Terminal className="w-3.5 h-3.5 text-stone-600" />
                            <span>Parent: <strong className="text-stone-900">Cata / Cataverse</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white border border-stone-200 shadow-2xs">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            <span>Multiple Apps Under One Roof</span>
                        </div>
                    </div>

                </div>
            </section>

            {/* Main Content Container */}
            <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-20 space-y-12 sm:space-y-16">

                {/* 4 STAT PILLARS */}
                <section className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">3+</div>
                        <div className="text-xs font-medium text-stone-500">core products</div>
                    </div>

                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">1</div>
                        <div className="text-xs font-medium text-stone-500">unified mothership</div>
                    </div>

                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">100%</div>
                        <div className="text-xs font-medium text-stone-500">student engineered</div>
                    </div>

                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">₹0</div>
                        <div className="text-xs font-medium text-stone-500">broker fees</div>
                    </div>
                </section>

                {/* PRODUCT BUILDS SHOWCASE */}
                <section id="builds">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-1">
                                PORTFOLIO & RELEASES
                            </p>
                            <h2 className="text-3xl sm:text-4xl font-serif text-[#111111] font-normal">
                                Team43 Builds
                            </h2>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {builds.map((build) => {
                            const IconComponent = build.icon;
                            return (
                                <div
                                    key={build.id}
                                    className="p-7 sm:p-9 rounded-[36px] bg-white border border-stone-200/80 shadow-xs hover:border-stone-300 hover:shadow-md transition-all duration-300"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                                        <div className="flex items-center gap-4">
                                            {build.appIcon ? (
                                                <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-[20px] sm:rounded-[24px] bg-[#111111] border border-stone-200/90 shadow-md flex items-center justify-center overflow-hidden flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                                                    <Image
                                                        src={build.appIcon}
                                                        alt={`${build.name} App Icon`}
                                                        width={64}
                                                        height={64}
                                                        className={`w-full h-full object-cover rounded-[18px] sm:rounded-[22px] ${build.iconScale || ''}`}
                                                    />
                                                </div>
                                            ) : (
                                                <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-[20px] sm:rounded-[24px] bg-[#FDECE7] text-[#D95338] flex items-center justify-center flex-shrink-0 shadow-xs border border-stone-200/60">
                                                    <IconComponent className="w-7 h-7 stroke-[2.2]" />
                                                </div>
                                            )}
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className="text-xl sm:text-2xl font-serif text-[#111111] font-normal">
                                                        {build.name}
                                                    </h3>
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${build.statusColor}`}>
                                                        {build.status}
                                                    </span>
                                                </div>
                                                <p className="text-xs font-semibold text-stone-500 mt-0.5">
                                                    {build.tagline}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="inline-flex self-start sm:self-auto px-3 py-1 rounded-full bg-stone-100 text-stone-600 text-[11px] font-bold">
                                            {build.badge}
                                        </span>
                                    </div>

                                    <p className="text-sm sm:text-base text-stone-600 leading-relaxed mb-6">
                                        {build.description}
                                    </p>

                                    {/* Feature Pills */}
                                    <div className="flex flex-wrap gap-2 mb-8">
                                        {build.highlights.map((h, i) => (
                                            <div
                                                key={i}
                                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-50 border border-stone-200/70 text-stone-700 text-xs font-medium"
                                            >
                                                <CheckCircle2 className="w-3.5 h-3.5 text-[#D95338]" />
                                                <span>{h}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-stone-100">
                                        {build.primaryAction.isDownload ? (
                                            <a
                                                href={build.primaryAction.href}
                                                download={build.primaryAction.filename}
                                                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#111111] hover:bg-black text-white font-bold text-xs sm:text-sm transition-transform active:scale-95 shadow-sm"
                                            >
                                                <Download className="w-4 h-4 stroke-[2.5]" />
                                                <span>{build.primaryAction.label}</span>
                                            </a>
                                        ) : (
                                            <Link
                                                href={build.primaryAction.href}
                                                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#111111] hover:bg-black text-white font-bold text-xs sm:text-sm transition-transform active:scale-95 shadow-sm"
                                            >
                                                <span>{build.primaryAction.label}</span>
                                                <ArrowRight className="w-3.5 h-3.5" />
                                            </Link>
                                        )}

                                        {build.secondaryAction && (
                                            build.secondaryAction.isExternal ? (
                                                <a
                                                    href={build.secondaryAction.href}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 font-bold text-xs sm:text-sm transition-colors shadow-2xs"
                                                >
                                                    <Globe className="w-3.5 h-3.5 text-[#E05A38]" />
                                                    <span>{build.secondaryAction.label}</span>
                                                    <ExternalLink className="w-3 h-3 text-stone-400" />
                                                </a>
                                            ) : (
                                                <Link
                                                    href={build.secondaryAction.href}
                                                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 font-bold text-xs sm:text-sm transition-colors shadow-2xs"
                                                >
                                                    <span>{build.secondaryAction.label}</span>
                                                    <ExternalLink className="w-3 h-3 text-stone-400" />
                                                </Link>
                                            )
                                        )}

                                        {build.tertiaryAction && (
                                            <Link
                                                href={build.tertiaryAction.href}
                                                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs sm:text-sm transition-colors"
                                            >
                                                <span>{build.tertiaryAction.label}</span>
                                                <ArrowRight className="w-3 h-3 text-stone-400" />
                                            </Link>
                                        )}

                                        {build.updatedAt && (
                                            <span className="text-[11px] font-medium text-stone-500 sm:ml-auto">
                                                Updated: {build.updatedAt}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* THE PHILOSOPHY (DARK CARD - SECUREBOX STYLE) */}
                <section id="philosophy" className="rounded-[40px] bg-[#141518] text-white p-8 sm:p-12 border border-white/10 relative overflow-hidden shadow-xl">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E05A38]/15 border border-[#E05A38]/30 text-[#E86043] text-xs font-black uppercase tracking-wider mb-4">
                            <Flame className="w-3.5 h-3.5" />
                            <span>The Team43 Philosophy</span>
                        </div>

                        <h2 className="text-3xl sm:text-4xl font-serif text-white mb-4 font-normal leading-tight">
                            Why multiple products live inside one home.
                        </h2>

                        <div className="space-y-4 text-stone-300 text-sm sm:text-base leading-relaxed">
                            <p>
                                Kanelijo was our very first web creation. Like many ambitious student builders, we don&apos;t have huge venture capital or marketing budgets to buy dozens of separate domain names and cloud infrastructures for every idea we develop.
                            </p>
                            <p>
                                Instead of letting that hold us back, we turned Kanelijo into the central mothership for all of Team43&apos;s creations. Whether it&apos;s a zero-brokerage room finder, an exam mock testing platform like <strong className="text-white">Mocks</strong>, or an encrypted stealth Android app like <strong className="text-white">SecureBox</strong>, everything gets crafted with relentless precision, tested with real users, and shipped here.
                            </p>
                            <p className="font-medium text-stone-200">
                                Think of Team43 as an autonomous product body &mdash; built with the hunger to innovate and the craftsmanship to build software that stands on its own merits.
                            </p>
                        </div>
                    </div>
                </section>

                {/* THE BUILDERS SECTION */}
                <section id="team" className="p-8 sm:p-10 rounded-[36px] bg-white border border-stone-200/80 shadow-xs">
                    <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                        PEOPLE & COLLABORATORS
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-serif text-[#111111] font-normal mb-6">
                        Behind Team43
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        
                        {/* Nilesh Kuntal */}
                        <div className="p-6 rounded-3xl bg-stone-50 border border-stone-200/70 flex flex-col justify-between">
                            <div>
                                <div className="w-12 h-12 rounded-2xl bg-[#111111] text-white flex items-center justify-center text-lg font-serif mb-4 shadow-xs">
                                    NK
                                </div>
                                <h3 className="text-lg font-bold text-[#111111] mb-1">
                                    Nilesh Kuntal
                                </h3>
                                <p className="text-xs font-black uppercase tracking-wider text-[#D95338] mb-3">
                                    Founder & Lead Architect
                                </p>
                                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                                    Conceptualized Kanelijo and led the engineering of SecureBox, Mocks, and the core Cataverse ecosystem. Passionate about solving everyday student challenges through direct software.
                                </p>
                            </div>
                        </div>

                        {/* The Collaborator Circle */}
                        <div className="p-6 rounded-3xl bg-stone-50 border border-stone-200/70 flex flex-col justify-between">
                            <div>
                                <div className="w-12 h-12 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center text-lg mb-4 shadow-xs">
                                    <Users className="w-6 h-6 stroke-[2.2]" />
                                </div>
                                <h3 className="text-lg font-bold text-[#111111] mb-1">
                                    The Core Circle
                                </h3>
                                <p className="text-xs font-black uppercase tracking-wider text-stone-500 mb-3">
                                    Friends, Students & Collaborators
                                </p>
                                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                                    An expanding collective of close friends, campus champions, and student builders joining the mission to test features, verify accommodations, and ship new products.
                                </p>
                            </div>

                            <div className="mt-5 pt-4 border-t border-stone-200/60">
                                <Link
                                    href="/join"
                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-800 hover:text-[#D95338] transition-colors"
                                >
                                    <span>Want to build with us? Join the team</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>

                    </div>
                </section>

                {/* GET IN TOUCH & SUPPORT */}
                <section className="text-center py-6">
                    <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-2">
                        LET&apos;S CONNECT
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-serif text-[#111111] font-normal mb-4">
                        Have ideas or want to partner?
                    </h2>
                    <p className="text-sm text-stone-600 max-w-md mx-auto mb-8">
                        Whether you want to integrate with Kanelijo, test our next APK, or bring Team43 to your university campus, we would love to hear from you.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <a
                            href="mailto:onlyteam43@gmail.com"
                            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#111111] hover:bg-black text-white font-bold text-xs sm:text-sm transition-transform active:scale-95 shadow-md"
                        >
                            <span>Email onlyteam43@gmail.com</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </a>

                        <Link
                            href="/contact"
                            className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 font-bold text-xs sm:text-sm transition-colors shadow-2xs"
                        >
                            <span>Contact Desk</span>
                        </Link>
                    </div>
                </section>

            </main>

            {/* DEDICATED TEAM43 FOOTER */}
            <footer className="border-t border-stone-200/80 bg-[#FAF9F6] py-10 text-center text-xs text-stone-500">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <span className="font-serif font-normal text-stone-900 text-sm">Team43</span>
                        <span>•</span>
                        <span>A Cataverse Collective</span>
                    </div>
                    <div className="flex items-center gap-4 font-medium text-stone-600">
                        <Link href="/securebox" className="hover:text-black transition-colors">SecureBox APK</Link>
                        <Link href="/rooms" className="hover:text-black transition-colors">Kanelijo</Link>
                        <Link href="/join" className="hover:text-black transition-colors">Join Us</Link>
                        <Link href="/contact" className="hover:text-black transition-colors">Contact</Link>
                    </div>
                    <p className="text-stone-400">© {new Date().getFullYear()} Team43. Built by Nilesh Kuntal.</p>
                </div>
            </footer>

        </div>
    );
}
