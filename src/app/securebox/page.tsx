'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    Download, Shield, ChevronRight, Menu, Volume2,
    Heart, Trophy, MessageSquare, Phone, Clock,
    Trash2, User, ArrowRight, X, Zap
} from 'lucide-react';

export default function SecureBoxPage() {
    // Interactive hold-to-unlock state
    const [holdProgress, setHoldProgress] = useState(0);
    const [isHolding, setIsHolding] = useState(false);
    const [unlockedView, setUnlockedView] = useState<'game' | 'menu' | 'chats' | 'requests'>('game');
    const [selectedAnimal, setSelectedAnimal] = useState<'panda' | 'cat' | 'puppy' | 'fox' | 'bear' | 'bunny'>('panda');
    const [unreadCount, setUnreadCount] = useState(1);
    const [soundOn, setSoundOn] = useState(true);

    // Download APK Modal
    const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
    const [downloadTriggered, setDownloadTriggered] = useState(false);

    const holdIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Start holding 3 seconds
    const startHold = () => {
        setIsHolding(true);
        setHoldProgress(0);
        const startTime = Date.now();
        const duration = 3000; // 3 seconds

        if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);

        holdIntervalRef.current = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min((elapsed / duration) * 100, 100);
            setHoldProgress(progress);

            if (progress >= 100) {
                if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
                setIsHolding(false);
                setUnlockedView('chats');
            }
        }, 50);
    };

    const cancelHold = () => {
        if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
        setIsHolding(false);
        setHoldProgress(0);
    };

    const handleDownloadApk = () => {
        setDownloadTriggered(true);
        const link = document.createElement("a");
        link.href = "/SecureBox.apk";
        link.download = "SecureBox-AnimalSmash.apk";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const animals = [
        {
            id: 'panda',
            name: 'Panda',
            avatar: '🐼',
            tag: 'Zen, balanced, calm.',
        },
        {
            id: 'cat',
            name: 'Cat',
            avatar: '🐱',
            tag: 'Nimble, independent, sharp.',
        },
        {
            id: 'puppy',
            name: 'Puppy',
            avatar: '🐶',
            tag: 'Energetic, loyal, warm.',
        },
        {
            id: 'fox',
            name: 'Fox',
            avatar: '🦊',
            tag: 'Clever, stealthy, swift.',
        },
        {
            id: 'bear',
            name: 'Bear',
            avatar: '🐻',
            tag: 'Strong, protective, grounded.',
        },
        {
            id: 'bunny',
            name: 'Bunny',
            avatar: '🐰',
            tag: 'Gentle, alert, quick.',
        }
    ];

    return (
        <div className="bg-[#FAF9F6] text-[#1A1A1A] font-sans min-h-screen selection:bg-[#E86043] selection:text-white">
            
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-40 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-stone-200/80">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <Image
                            src="/main-logo.jpeg"
                            alt="Kanelijo Logo"
                            width={26}
                            height={26}
                            className="rounded-md group-hover:scale-105 transition-transform"
                        />
                        <span className="text-xs font-black tracking-widest uppercase text-stone-500 group-hover:text-black">
                            KANELIJO
                        </span>
                    </Link>

                    <div className="flex items-center gap-3">
                        <span className="text-xs font-bold uppercase tracking-wider text-stone-400 hidden sm:inline">
                            Android App
                        </span>
                        <a
                            href="/SecureBox.apk"
                            download="SecureBox-AnimalSmash.apk"
                            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#18181B] text-white font-bold text-xs hover:bg-black transition-all shadow-sm"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download APK</span>
                        </a>
                    </div>
                </div>
            </header>

            {/* Main Content Container */}
            <main className="max-w-xl mx-auto px-4 sm:px-6 pt-12 pb-24">
                
                {/* HERO SECTION */}
                <section className="text-left mb-12">
                    <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-4">
                        SECUREBOX FOR ANDROID
                    </p>

                    <h1 className="text-4xl sm:text-5xl font-serif tracking-tight text-[#111111] leading-[1.12] mb-6 font-normal">
                        Looks like a <br />
                        game. Opens like <br />
                        a vault.
                    </h1>

                    <p className="text-base sm:text-lg text-stone-600 leading-relaxed mb-8 max-w-lg">
                        SecureBox is a private chat and calling app hidden inside a brick-breaker game. Hold the animal for 3 seconds and your chats open.
                    </p>

                    <div>
                        <a
                            href="/SecureBox.apk"
                            download="SecureBox-AnimalSmash.apk"
                            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#111111] text-white font-bold text-sm hover:bg-black transition-transform active:scale-95 shadow-md"
                        >
                            <Download className="w-4 h-4 stroke-[2.5]" />
                            <span>Download APK</span>
                        </a>
                        <p className="text-xs text-stone-500 mt-3 font-medium">
                            Android only. v1.0.4 • 52.0 MB
                        </p>
                    </div>
                </section>

                {/* INTERACTIVE PHONE SIMULATOR */}
                <section className="mb-20">
                    <div className="relative mx-auto w-full max-w-[340px] sm:max-w-[370px] bg-[#111111] rounded-[48px] p-3 shadow-2xl border-4 border-stone-800">
                        
                        {/* Notch */}
                        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-4 bg-stone-900 rounded-full z-30 flex items-center justify-center">
                            <div className="w-2.5 h-2.5 rounded-full bg-stone-800 mr-2" />
                            <div className="w-2 h-2 rounded-full bg-indigo-950/70" />
                        </div>

                        {/* Screen */}
                        <div className="relative bg-[#FFF9F3] rounded-[40px] overflow-hidden min-h-[580px] flex flex-col border border-stone-200/50 shadow-inner">
                            
                            {/* Screen Status Bar */}
                            <div className="h-8 px-6 flex items-center justify-between text-[11px] font-bold text-stone-500 pt-2 z-20">
                                <span>09:41</span>
                                <div className="flex items-center gap-1.5">
                                    <span>5G</span>
                                    <div className="w-4 h-2 border border-stone-400 rounded-2xs p-0.5">
                                        <div className="h-full bg-stone-700 rounded-2xs w-3/4" />
                                    </div>
                                </div>
                            </div>

                            {/* VIEW 1: GAME SCREEN */}
                            {unlockedView === 'game' && (
                                <div className="flex-1 flex flex-col p-4 select-none relative">
                                    
                                    {/* Game Top Bar */}
                                    <div className="flex items-center justify-between pb-3 pt-1">
                                        <button
                                            onClick={() => setUnlockedView('menu')}
                                            className="p-1 rounded-lg hover:bg-stone-200/50 text-stone-700"
                                            title="Game Menu"
                                        >
                                            <Menu className="w-5 h-5" />
                                        </button>

                                        {/* Center Animal Companion with Hold Trigger */}
                                        <div className="relative flex flex-col items-center">
                                            <div
                                                onMouseDown={startHold}
                                                onMouseUp={cancelHold}
                                                onMouseLeave={cancelHold}
                                                onTouchStart={startHold}
                                                onTouchEnd={cancelHold}
                                                className="relative w-12 h-12 rounded-full bg-white border-2 border-stone-300 shadow-sm flex items-center justify-center text-2xl cursor-pointer hover:scale-105 transition-transform"
                                                title="Hold for 3 seconds to unlock secret vault!"
                                            >
                                                <span>
                                                    {animals.find(a => a.id === selectedAnimal)?.avatar || '🐼'}
                                                </span>

                                                {/* Silent Unread Message Counter Badge */}
                                                {unreadCount > 0 && (
                                                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E86043] text-white text-[10px] font-black flex items-center justify-center shadow-sm">
                                                        {unreadCount}
                                                    </span>
                                                )}

                                                {/* Circular Progress Ring during Hold */}
                                                {isHolding && (
                                                    <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
                                                        <circle
                                                            cx="24"
                                                            cy="24"
                                                            r="22"
                                                            fill="none"
                                                            stroke="#E86043"
                                                            strokeWidth="3"
                                                            strokeDasharray={138}
                                                            strokeDashoffset={138 - (138 * holdProgress) / 100}
                                                            className="transition-all duration-75"
                                                        />
                                                    </svg>
                                                )}
                                            </div>

                                            {/* Hold hint */}
                                            <span className="text-[9px] font-black uppercase tracking-wider text-[#E86043] mt-1">
                                                {isHolding ? `HOLD (${Math.round(holdProgress)}%)` : 'HOLD 3 SEC'}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => setSoundOn(!soundOn)}
                                                className="text-stone-500 hover:text-stone-800"
                                            >
                                                <Volume2 className={`w-4 h-4 ${!soundOn ? 'opacity-30' : ''}`} />
                                            </button>
                                            <span className="text-[11px] font-black text-stone-500 font-mono">
                                                LVL 1
                                            </span>
                                        </div>
                                    </div>

                                    {/* Score, Lives, Best Bar */}
                                    <div className="flex items-center justify-between px-2 py-2 mb-3 bg-white/70 rounded-2xl border border-stone-200/60 shadow-xs">
                                        <div className="text-center">
                                            <div className="text-[9px] font-bold text-stone-400 uppercase">SCORE</div>
                                            <div className="text-sm font-black text-stone-800 font-mono">45</div>
                                        </div>

                                        <div className="text-center">
                                            <div className="text-[9px] font-bold text-stone-400 uppercase">LIVES</div>
                                            <div className="flex items-center gap-1 text-[#E86043]">
                                                <Heart className="w-3.5 h-3.5 fill-[#E86043]" />
                                                <Heart className="w-3.5 h-3.5 fill-[#E86043]" />
                                                <Heart className="w-3.5 h-3.5 fill-[#E86043]" />
                                            </div>
                                        </div>

                                        <div className="text-center">
                                            <div className="text-[9px] font-bold text-stone-400 uppercase">BEST</div>
                                            <div className="text-sm font-black text-stone-800 font-mono flex items-center gap-1">
                                                <Trophy className="w-3 h-3 text-amber-500" />
                                                <span>5660</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Power-up badge */}
                                    <div className="mx-auto inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E57850] text-white text-[10px] font-extrabold shadow-sm mb-3">
                                        <Zap className="w-3 h-3 fill-white" />
                                        <span>WIDE PADDLE!</span>
                                    </div>

                                    {/* Brick Grid */}
                                    <div className="grid grid-cols-7 gap-1 px-1 mb-8">
                                        {/* Row 1 - Orange */}
                                        {Array.from({ length: 7 }).map((_, i) => (
                                            <div key={`r1-${i}`} className="h-3.5 rounded-sm bg-[#E97645] shadow-xs" />
                                        ))}
                                        {/* Row 2 - Light Orange */}
                                        {Array.from({ length: 7 }).map((_, i) => (
                                            <div key={`r2-${i}`} className="h-3.5 rounded-sm bg-[#EE9C4E] shadow-xs" />
                                        ))}
                                        {/* Row 3 - Olive Green */}
                                        {Array.from({ length: 7 }).map((_, i) => (
                                            <div key={`r3-${i}`} className="h-3.5 rounded-sm bg-[#95A548] shadow-xs" />
                                        ))}
                                        {/* Row 4 - Teal Green */}
                                        {Array.from({ length: 7 }).map((_, i) => (
                                            <div key={`r4-${i}`} className="h-3.5 rounded-sm bg-[#4BA59C] shadow-xs" />
                                        ))}
                                        {/* Row 5 - Light Blue */}
                                        {Array.from({ length: 7 }).map((_, i) => (
                                            <div key={`r5-${i}`} className="h-3.5 rounded-sm bg-[#588AB8] shadow-xs" />
                                        ))}
                                        {/* Row 6 - Slate Indigo */}
                                        {Array.from({ length: 7 }).map((_, i) => (
                                            <div key={`r6-${i}`} className="h-3.5 rounded-sm bg-[#6B6E9E] shadow-xs" />
                                        ))}
                                        {/* Row 7 - Dusty Rose */}
                                        {Array.from({ length: 7 }).map((_, i) => (
                                            <div key={`r7-${i}`} className="h-3.5 rounded-sm bg-[#A66779] shadow-xs" />
                                        ))}
                                    </div>

                                    {/* Floating Falling Orb */}
                                    <div className="absolute top-[280px] left-1/3 w-6 h-6 rounded-full bg-white border border-amber-300 shadow-md flex items-center justify-center text-amber-500 animate-bounce">
                                        <Zap className="w-3.5 h-3.5 fill-amber-400" />
                                    </div>

                                    {/* Paddle at bottom */}
                                    <div className="mt-auto mb-4 flex justify-between items-center px-4">
                                        <div className="w-24 h-3.5 bg-[#242426] rounded-full mx-auto shadow-md relative">
                                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-1 bg-[#E86043] rounded-full" />
                                        </div>
                                    </div>

                                    {/* Bottom Subtext */}
                                    <p className="text-center text-[10px] text-stone-400 font-medium">
                                        Smash bricks & catch falling power-up gifts!
                                    </p>

                                </div>
                            )}

                            {/* VIEW 2: GAME MENU (Slideout) */}
                            {unlockedView === 'menu' && (
                                <div className="flex-1 flex flex-col p-4 bg-white select-none">
                                    <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl">🐼</span>
                                            <div>
                                                <div className="text-xs font-black text-stone-900">Animal Smash</div>
                                                <div className="text-[10px] text-stone-400">Classic Arcade Vault</div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setUnlockedView('game')}
                                            className="p-1 rounded-full hover:bg-stone-100 text-stone-400"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Player Stats */}
                                    <div className="my-4 p-3 rounded-2xl bg-stone-50 border border-stone-100 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xl">🐼</span>
                                            <div>
                                                <div className="text-xs font-bold text-stone-800">Player 1</div>
                                                <div className="text-[10px] text-stone-400">@alex_secret</div>
                                            </div>
                                        </div>
                                        <div className="text-right text-[10px] text-stone-500 font-medium space-y-0.5">
                                            <div>🏆 BEST 5660</div>
                                            <div>🎯 LVL 3/200</div>
                                        </div>
                                    </div>

                                    {/* Audio & Settings */}
                                    <div className="space-y-3 mb-6">
                                        <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                                            SETTINGS & AUDIO
                                        </div>
                                        <div className="flex items-center justify-between py-2 border-b border-stone-100 text-xs">
                                            <span className="font-semibold text-stone-700">Game Sound Effects</span>
                                            <span className="px-2 py-0.5 rounded-full bg-[#E86043] text-white text-[10px] font-black">
                                                ON
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between py-2 border-b border-stone-100 text-xs">
                                            <span className="font-semibold text-stone-700">Select Level (3 of 200)</span>
                                            <ChevronRight className="w-4 h-4 text-stone-400" />
                                        </div>
                                        <div className="flex items-center justify-between py-2 border-b border-stone-100 text-xs">
                                            <span className="font-semibold text-stone-700">Restart Game</span>
                                            <span className="text-stone-400 text-[11px]">Level 1</span>
                                        </div>
                                    </div>

                                    {/* Secret Door in Menu */}
                                    <div className="mt-auto space-y-2">
                                        <button
                                            onClick={() => setUnlockedView('chats')}
                                            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-[#FDECE7] text-[#D95338] font-bold text-xs hover:bg-[#FAD9D0] transition-colors"
                                        >
                                            <div className="flex items-center gap-2">
                                                <Shield className="w-4 h-4" />
                                                <span>Open SecureBox</span>
                                            </div>
                                            <ArrowRight className="w-4 h-4" />
                                        </button>

                                        <button
                                            onClick={() => setUnlockedView('game')}
                                            className="w-full py-2.5 rounded-xl border border-stone-200 text-stone-600 font-semibold text-xs hover:bg-stone-50"
                                        >
                                            Log Out Google Account
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* VIEW 3: CHATS (MESSAGES) */}
                            {unlockedView === 'chats' && (
                                <div className="flex-1 flex flex-col bg-white p-3 select-none">
                                    {/* Chats Header */}
                                    <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                                        <h3 className="font-bold text-base text-stone-900">Messages</h3>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => setUnlockedView('game')}
                                                className="px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-[10px] flex items-center gap-1"
                                            >
                                                <span>🎮 Game</span>
                                            </button>
                                            <button
                                                className="px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-[10px]"
                                            >
                                                Invite
                                            </button>
                                        </div>
                                    </div>

                                    {/* Search ID */}
                                    <div className="mt-3 mb-4">
                                        <input
                                            type="text"
                                            readOnly
                                            placeholder="@ Search unique ID to chat..."
                                            className="w-full bg-stone-50 border border-stone-200/80 rounded-xl px-3 py-1.5 text-xs text-stone-600 focus:outline-none"
                                        />
                                    </div>

                                    {/* Empty State */}
                                    <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                                        <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 mb-3 shadow-xs">
                                            💌
                                        </div>
                                        <p className="font-bold text-xs text-stone-800 mb-1">No conversations yet</p>
                                        <p className="text-[10px] text-stone-400 max-w-[200px] leading-relaxed">
                                            Type your contact&apos;s unique ID in the search bar above to start private chatting.
                                        </p>
                                    </div>

                                    {/* Bottom Navigation */}
                                    <div className="pt-2 border-t border-stone-100 flex items-center justify-around text-stone-400">
                                        <button className="flex flex-col items-center gap-0.5 text-[#E86043]">
                                            <MessageSquare className="w-4 h-4" />
                                            <span className="text-[9px] font-bold">Messages</span>
                                        </button>
                                        <button className="flex flex-col items-center gap-0.5 hover:text-stone-700">
                                            <Phone className="w-4 h-4" />
                                            <span className="text-[9px] font-medium">Calls</span>
                                        </button>
                                        <button
                                            onClick={() => setUnlockedView('requests')}
                                            className="flex flex-col items-center gap-0.5 relative hover:text-stone-700"
                                        >
                                            <User className="w-4 h-4" />
                                            <span className="absolute -top-1 right-2 w-3.5 h-3.5 rounded-full bg-[#E86043] text-white text-[8px] font-black flex items-center justify-center">
                                                1
                                            </span>
                                            <span className="text-[9px] font-medium">Requests</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* VIEW 4: REQUESTS (CONNECT FIRST, THEN CHAT) */}
                            {unlockedView === 'requests' && (
                                <div className="flex-1 flex flex-col bg-white p-3 select-none">
                                    <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                                        <div>
                                            <h3 className="font-bold text-sm text-stone-900">Requests</h3>
                                            <p className="text-[9px] text-stone-400">Connect with your intimate partner before chatting</p>
                                        </div>
                                        <button
                                            onClick={() => setUnlockedView('game')}
                                            className="px-2 py-0.5 rounded-full bg-stone-100 text-[10px] font-bold text-stone-600"
                                        >
                                            🎮 Game
                                        </button>
                                    </div>

                                    {/* Search handle */}
                                    <div className="my-2 flex gap-1.5">
                                        <input
                                            type="text"
                                            readOnly
                                            placeholder="@ Search handle to connect..."
                                            className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-2.5 py-1 text-[11px] text-stone-600"
                                        />
                                        <button className="px-3 py-1 bg-[#D95338] text-white text-[10px] font-bold rounded-xl">
                                            Search
                                        </button>
                                    </div>

                                    {/* Tabs */}
                                    <div className="flex gap-4 border-b border-stone-100 pb-1 text-[11px] font-bold mb-3">
                                        <span className="text-stone-900 border-b-2 border-[#D95338] pb-1">Received (1)</span>
                                        <span className="text-stone-400">Sent</span>
                                    </div>

                                    {/* Request Item */}
                                    <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80 mb-auto">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="w-7 h-7 rounded-full bg-stone-200 flex items-center justify-center text-xs">
                                                👤
                                            </div>
                                            <div>
                                                <div className="text-xs font-bold text-stone-800">@sam_intimate</div>
                                                <div className="text-[9px] text-stone-400">Wants to connect privately</div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    setUnreadCount(0);
                                                    setUnlockedView('chats');
                                                }}
                                                className="flex-1 py-1.5 bg-[#D95338] text-white rounded-xl text-[10px] font-bold hover:brightness-105"
                                            >
                                                Accept ✓
                                            </button>
                                            <button
                                                onClick={() => setUnreadCount(0)}
                                                className="flex-1 py-1.5 bg-stone-200 text-stone-700 rounded-xl text-[10px] font-bold"
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    </div>

                                    {/* Bottom Navigation */}
                                    <div className="pt-2 border-t border-stone-100 flex items-center justify-around text-stone-400">
                                        <button
                                            onClick={() => setUnlockedView('chats')}
                                            className="flex flex-col items-center gap-0.5 hover:text-stone-700"
                                        >
                                            <MessageSquare className="w-4 h-4" />
                                            <span className="text-[9px] font-medium">Messages</span>
                                        </button>
                                        <button className="flex flex-col items-center gap-0.5 hover:text-stone-700">
                                            <Phone className="w-4 h-4" />
                                            <span className="text-[9px] font-medium">Calls</span>
                                        </button>
                                        <button className="flex flex-col items-center gap-0.5 text-[#E86043]">
                                            <User className="w-4 h-4" />
                                            <span className="text-[9px] font-bold">Requests</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Home Indicator */}
                            <div className="h-5 flex items-center justify-center">
                                <div className="w-24 h-1 bg-stone-400 rounded-full" />
                            </div>

                        </div>
                    </div>

                    {/* Simulator Instructions */}
                    <div className="text-center mt-4">
                        <p className="text-xs font-bold text-stone-500">
                            👆 Click & hold the animal at the top for 3 seconds to test unlocking!
                        </p>
                    </div>
                </section>

                {/* 4 STAT CARDS */}
                <section className="grid grid-cols-2 gap-3.5 mb-20">
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">200</div>
                        <div className="text-xs font-medium text-stone-500">game levels</div>
                    </div>

                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">6</div>
                        <div className="text-xs font-medium text-stone-500">animal companions</div>
                    </div>

                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">3 sec</div>
                        <div className="text-xs font-medium text-stone-500">hold to open</div>
                    </div>

                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">1</div>
                        <div className="text-xs font-medium text-stone-500">Google sign-in</div>
                    </div>
                </section>

                {/* HOW THE SECRET DOOR WORKS */}
                <section className="mb-20">
                    <h2 className="text-3xl sm:text-4xl font-serif text-[#111111] mb-2 font-normal">
                        How the secret door works
                    </h2>
                    <p className="text-sm text-stone-500 mb-8">
                        No password screens. No hidden buttons.
                    </p>

                    <div className="space-y-4">
                        {/* Step 1 */}
                        <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
                            <div className="w-8 h-8 rounded-full bg-[#E86043] text-white font-bold flex items-center justify-center text-sm mb-4">
                                1
                            </div>
                            <h3 className="text-lg font-bold text-[#111111] mb-1">
                                Play Animal Smash
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                SecureBox opens as a normal arcade game with 200 levels, lives, and a high score.
                            </p>
                        </div>

                        {/* Step 2 */}
                        <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
                            <div className="w-8 h-8 rounded-full bg-[#E86043] text-white font-bold flex items-center justify-center text-sm mb-4">
                                2
                            </div>
                            <h3 className="text-lg font-bold text-[#111111] mb-1">
                                Hold your animal
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Press and hold the ball for 3 seconds. You feel a buzz at 1 and 2 seconds, then a strong one as it opens.
                            </p>
                        </div>

                        {/* Step 3 */}
                        <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
                            <div className="w-8 h-8 rounded-full bg-[#E86043] text-white font-bold flex items-center justify-center text-sm mb-4">
                                3
                            </div>
                            <h3 className="text-lg font-bold text-[#111111] mb-1">
                                You&apos;re in your vault
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Signed in with Google? You go straight to your chats. First time? A quick sign-in sheet appears.
                            </p>
                        </div>
                    </div>
                </section>

                {/* WHAT'S INSIDE */}
                <section className="mb-20">
                    <h2 className="text-3xl sm:text-4xl font-serif text-[#111111] mb-2 font-normal">
                        What&apos;s inside
                    </h2>
                    <p className="text-sm text-stone-500 mb-8">
                        Everything you need to talk privately, nothing you don&apos;t.
                    </p>

                    <div className="space-y-4">
                        {/* Feature 1 */}
                        <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mb-4">
                                <Shield className="w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-[#111111] mb-1.5">
                                Hidden in plain sight
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Nothing on screen says chat. Anyone who picks up your phone sees a brick game.
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mb-4">
                                <User className="w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-[#111111] mb-1.5">
                                One Google sign-in, one handle
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Your email maps to a single permanent @handle. Log back in and your handle and nickname come right back.
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mb-4">
                                <MessageSquare className="w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-[#111111] mb-1.5">
                                Chat with the originals
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Typing indicators, read receipts, and full-size photos, documents and voice notes, kept on your device.
                            </p>
                        </div>

                        {/* Feature 4 */}
                        <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mb-4">
                                <Phone className="w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-[#111111] mb-1.5">
                                Audio and video calls
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Calls connect directly between phones, with no media server in the middle. Incoming calls can look like a game challenge.
                            </p>
                        </div>

                        {/* Feature 5 */}
                        <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mb-4">
                                <Clock className="w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-[#111111] mb-1.5">
                                Disappearing messages
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Switch them on for conversations that shouldn&apos;t stay around.
                            </p>
                        </div>

                        {/* Feature 6 */}
                        <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs">
                            <div className="w-10 h-10 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mb-4">
                                <Trash2 className="w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-[#111111] mb-1.5">
                                Instant panic wipe
                            </h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                One tap erases the local database and all media, then the app goes back to being just a game.
                            </p>
                        </div>
                    </div>
                </section>

                {/* QUICK TOUR (DARK SECTION) */}
                <section className="mb-20 -mx-4 sm:-mx-6 px-6 py-12 rounded-[40px] bg-[#141518] text-white">
                    <p className="text-xs font-black uppercase tracking-widest text-[#E86043] mb-3">
                        QUICK TOUR
                    </p>

                    <h2 className="text-3xl sm:text-4xl font-serif text-white mb-4 font-normal">
                        A tour that teaches the secret
                    </h2>

                    <p className="text-sm text-stone-300 leading-relaxed mb-8 max-w-lg">
                        New players get a short three-step tour. It points at the animal in the middle and says to hold it for 3 seconds. It also explains the silent counter: when a private message or request arrives, a small number appears on your animal. No loud pop-ups give you away.
                    </p>

                    {/* Tour Cards Showcase */}
                    <div className="space-y-4">
                        <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-between text-xs font-bold text-[#E86043] mb-1">
                                <span>QUICK TOUR • 1 OF 3</span>
                                <span>🐾</span>
                            </div>
                            <h4 className="font-bold text-white text-base mb-1">Secret Vault Gate</h4>
                            <p className="text-xs text-stone-300 leading-relaxed">
                                Press and hold this center animal companion icon for 3 seconds to reveal your private encrypted chat, calls, and stealth vault.
                            </p>
                        </div>

                        <div className="p-5 rounded-2xl bg-white/5 border border-white/10">
                            <div className="flex items-center justify-between text-xs font-bold text-[#E86043] mb-1">
                                <span>QUICK TOUR • 3 OF 3</span>
                                <span>💬</span>
                            </div>
                            <h4 className="font-bold text-white text-base mb-1">Silent Message Counter</h4>
                            <p className="text-xs text-stone-300 leading-relaxed">
                                When private messages or requests arrive, a subtle counter appears directly on your companion icon. Zero loud notification popups will ever give you away!
                            </p>
                        </div>
                    </div>
                </section>

                {/* CONNECT FIRST, THEN CHAT */}
                <section className="mb-20">
                    <h2 className="text-3xl sm:text-4xl font-serif text-[#111111] mb-4 font-normal">
                        Connect first, then chat
                    </h2>

                    <p className="text-sm sm:text-base text-stone-600 leading-relaxed mb-6">
                        Nothing opens until the other person says yes. Search an @handle, send a request, and they accept or decline. Once connected, your chats live under Messages, with Calls, Requests and Profile one tap away. The Game button takes you straight back to the bricks, and Invite brings a friend in.
                    </p>
                </section>

                {/* THE DOOR IS IN THE MENU */}
                <section className="mb-20">
                    <h2 className="text-3xl sm:text-4xl font-serif text-[#111111] mb-4 font-normal">
                        The door is in the menu
                    </h2>

                    <p className="text-sm sm:text-base text-stone-600 leading-relaxed mb-6">
                        Tap the menu on the game screen to see your profile, sound settings, level select and restart. &quot;Open SecureBox&quot; takes you to your chats, and you can sign out of Google from the same place.
                    </p>
                </section>

                {/* PICK YOUR ANIMAL */}
                <section className="mb-20">
                    <h2 className="text-3xl sm:text-4xl font-serif text-[#111111] mb-3 font-normal">
                        Pick your animal
                    </h2>

                    <p className="text-sm text-stone-600 leading-relaxed mb-8">
                        Your companion shows up in the game and in your vault. Panda, cat and puppy are below, with fox, bear and bunny too.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        {animals.map(animal => (
                            <div
                                key={animal.id}
                                onClick={() => setSelectedAnimal(animal.id as any)}
                                className={`p-5 rounded-3xl bg-white border text-center cursor-pointer transition-all ${
                                    selectedAnimal === animal.id
                                        ? 'border-[#E86043] shadow-md ring-2 ring-[#E86043]/20'
                                        : 'border-stone-200/80 shadow-xs hover:border-stone-400'
                                }`}
                            >
                                <div className="text-4xl mb-2">{animal.avatar}</div>
                                <div className="text-base font-bold text-stone-900 mb-0.5">{animal.name}</div>
                                <div className="text-xs text-stone-500">{animal.tag}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* GET SECUREBOX (FINAL CTA) */}
                <section className="p-8 sm:p-10 rounded-[40px] bg-[#141518] text-white text-center">
                    <h2 className="text-3xl sm:text-4xl font-serif text-white mb-3 font-normal">
                        Get SecureBox
                    </h2>

                    <p className="text-sm text-stone-300 leading-relaxed mb-8 max-w-md mx-auto">
                        Download the APK, open the file, and allow installs from your browser or file manager when Android asks.
                    </p>

                    <a
                        href="/SecureBox.apk"
                        download="SecureBox-AnimalSmash.apk"
                        className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-[#E05A38] hover:bg-[#d04a28] text-white font-bold text-sm shadow-lg transition-transform active:scale-95 mb-6"
                    >
                        <Download className="w-4 h-4 stroke-[2.5]" />
                        <span>Download APK</span>
                    </a>

                    <p className="text-xs text-stone-400 font-medium">
                        SecureBox · Animal Smash
                    </p>
                </section>

            </main>

            {/* DOWNLOAD MODAL */}
            {isDownloadModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-sm w-full p-6 relative shadow-2xl animate-fade-in border border-stone-200">
                        <button
                            onClick={() => setIsDownloadModalOpen(false)}
                            className="absolute top-4 right-4 text-stone-400 hover:text-stone-700"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="w-12 h-12 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mb-4">
                            <Download className="w-6 h-6 stroke-[2.5]" />
                        </div>

                        <h3 className="text-xl font-bold text-stone-900 mb-1">Get SecureBox APK</h3>
                        <p className="text-stone-500 text-xs mb-4">
                            Official package • Version 1.0.4 • Android 8.0+
                        </p>

                        <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600 mb-5 space-y-1 font-mono">
                            <div className="flex justify-between">
                                <span>Package:</span>
                                <span className="font-bold text-stone-800">com.kanelijo.securebox</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Size:</span>
                                <span className="font-bold text-stone-800">52.0 MB</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Target:</span>
                                <span className="font-bold text-emerald-600">Verified Clean</span>
                            </div>
                        </div>

                        <a
                            href="/SecureBox.apk"
                            download="SecureBox-AnimalSmash.apk"
                            onClick={() => setDownloadTriggered(true)}
                            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#E05A38] hover:bg-[#d04a28] text-white font-bold text-sm shadow-md transition-all active:scale-95 text-center"
                        >
                            <Download className="w-4 h-4 stroke-[2]" />
                            <span>Start Download (.apk)</span>
                        </a>

                        {downloadTriggered && (
                            <p className="text-[11px] text-emerald-600 font-bold mt-3 text-center">
                                ✓ Download started! Check your phone&apos;s Downloads.
                            </p>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
}
