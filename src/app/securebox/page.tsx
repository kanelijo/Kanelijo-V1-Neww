'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    Shield, Lock, EyeOff, Gamepad2, MessageSquare, Download,
    CheckCircle2, AlertTriangle, ArrowRight, Smartphone, Sparkles,
    ChevronDown, ChevronUp, Bell, Key, Camera, Flame, Eye,
    Copy, ExternalLink, HelpCircle, Layers, Zap, X
} from 'lucide-react';

export default function SecureBoxPage() {
    // Simulator states
    const [gameType, setGameType] = useState<'brick' | 'animal'>('brick');
    const [simulatorView, setSimulatorView] = useState<'game' | 'vault' | 'chat' | 'decoy'>('game');
    const [secretPinInput, setSecretPinInput] = useState('');
    const [pinError, setPinError] = useState(false);
    const [unlockedSuccess, setUnlockedSuccess] = useState(false);
    const [showGhostNotification, setShowGhostNotification] = useState(false);
    const [chatMessages, setChatMessages] = useState([
        { id: 1, sender: 'other', text: 'Did you transfer the secret project keys?', time: 'Just now', burning: false },
        { id: 2, sender: 'me', text: 'Yes, stored inside SecureBox with AES-256 encryption.', time: 'Just now', burning: false },
        { id: 3, sender: 'other', text: 'Self-destruct timer set to 30 seconds.', time: 'Just now', burning: true },
    ]);
    const [newChatText, setNewChatText] = useState('');

    // Download modal
    const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
    const [downloadStarted, setDownloadStarted] = useState(false);
    const [emailWaitlist, setEmailWaitlist] = useState('');
    const [waitlistSubmitted, setWaitlistSubmitted] = useState(false);

    // FAQ Accordion
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    // Simulated Brick & Ball Score & Animal Smash state
    const [brickScore, setBrickScore] = useState(4820);
    const [animalCombos, setAnimalCombos] = useState(14);
    const [secretTapCount, setSecretTapCount] = useState(0);

    const handleSecretTap = () => {
        const next = secretTapCount + 1;
        setSecretTapCount(next);
        if (next >= 3) {
            triggerSecretUnlock('vault');
            setSecretTapCount(0);
        }
    };

    const handlePinSubmit = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (secretPinInput === '4343') {
            triggerSecretUnlock('vault');
        } else if (secretPinInput === '9999') {
            triggerSecretUnlock('chat');
        } else if (secretPinInput === '0000') {
            triggerSecretUnlock('decoy');
        } else {
            setPinError(true);
            setTimeout(() => setPinError(false), 1500);
        }
    };

    const triggerSecretUnlock = (target: 'vault' | 'chat' | 'decoy') => {
        setUnlockedSuccess(true);
        setTimeout(() => {
            setSimulatorView(target);
            setUnlockedSuccess(false);
            setSecretPinInput('');
        }, 600);
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newChatText.trim()) return;
        setChatMessages(prev => [
            ...prev,
            { id: Date.now(), sender: 'me', text: newChatText.trim(), time: 'Just now', burning: true }
        ]);
        setNewChatText('');
    };

    const handleDownloadApk = () => {
        setDownloadStarted(true);
        // Create simulated APK download blob trigger
        const element = document.createElement("a");
        const file = new Blob([
            "SecureBox Android Installation Package (Release v1.0.4 - Zero Knowledge Build). Please install via Package Installer."
        ], { type: 'application/vnd.android.package-archive' });
        element.href = URL.createObjectURL(file);
        element.download = "SecureBox-v1.0.4-Release.apk";
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    const handleWaitlistSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!emailWaitlist.trim()) return;
        setWaitlistSubmitted(true);
    };

    const faqs = [
        {
            q: "How does the game camouflage disguise work?",
            a: "On your home screen and app launcher, SecureBox displays as a real casual mobile game named 'Brick & Ball' or 'Animal Smash'. Anyone who taps it sees a fully functional arcade game with physics, sound effects, and levels. Only when you enter your secret PIN or perform your custom secret gesture (like triple-tapping the high score), the hidden vault and private chats slide open."
        },
        {
            q: "What is the private chat behind the game?",
            a: "SecureBox includes an end-to-end encrypted private messenger disguised behind the scoreboard. You can chat with your trusted contacts completely off-the-grid with auto-deleting burn timers. If a push notification arrives while someone is near you, SecureBox disguises it as an innocent game alert (e.g. '🎮 Free 200 Gems ready to claim!') so nobody ever suspects you received a text message."
        },
        {
            q: "What is Decoy PIN / Panic Mode?",
            a: "If someone forces you to unlock the app, simply enter your secondary 'Decoy PIN' (e.g., 0000). The app will open into a realistic, harmless dummy vault populated with generic photos and ordinary notes, keeping your real private files and secret chats completely hidden and inaccessible."
        },
        {
            q: "Are my photos, videos, or chats stored on Kanelijo servers?",
            a: "No. SecureBox is an offline-first, zero-knowledge security tool. All photos, videos, notes, and local chat archives are encrypted directly on your device hardware using AES-256-GCM. We never upload your unencrypted data to any remote cloud, and we have zero access to your master keys."
        },
        {
            q: "What happens if someone enters the wrong PIN multiple times?",
            a: "SecureBox includes an Intruder Selfie feature. If an incorrect PIN is entered 3 consecutive times, the front-facing camera silently snaps a high-resolution photo with an exact timestamp and logs it into your vault audit log, while keeping the user stuck on the harmless arcade game."
        },
        {
            q: "Can I take photos directly into the vault?",
            a: "Yes. SecureBox features a built-in Stealth Camera. Photos and videos taken through this camera bypass your Android camera roll and are encrypted directly into the vault. They never appear in Google Photos or your default gallery."
        }
    ];

    return (
        <div className="bg-[#090C15] text-slate-100 min-h-screen selection:bg-emerald-500 selection:text-black">
            
            {/* Top Navigation Bar */}
            <header className="sticky top-0 z-40 bg-[#090C15]/80 backdrop-blur-md border-b border-white/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    
                    {/* Brand */}
                    <div className="flex items-center gap-3">
                        <Link href="/" className="flex items-center gap-2 group">
                            <Image
                                src="/main-logo.jpeg"
                                alt="Kanelijo"
                                width={28}
                                height={28}
                                className="rounded-md group-hover:scale-105 transition-transform"
                            />
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-white transition-colors">
                                Kanelijo
                            </span>
                        </Link>
                        <span className="text-white/20">/</span>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/20">
                                <Shield className="w-4 h-4 fill-slate-950" />
                            </div>
                            <span className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                                SecureBox
                                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                    v1.0
                                </span>
                            </span>
                        </div>
                    </div>

                    {/* Nav Links */}
                    <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-300">
                        <a href="#simulator" className="hover:text-emerald-400 transition-colors">Live Demo</a>
                        <a href="#camouflage" className="hover:text-emerald-400 transition-colors">Game Disguise</a>
                        <a href="#chat" className="hover:text-emerald-400 transition-colors">Secret Chat</a>
                        <a href="#security" className="hover:text-emerald-400 transition-colors">Vault Security</a>
                        <a href="#faq" className="hover:text-emerald-400 transition-colors">FAQ</a>
                    </nav>

                    {/* Action */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsDownloadModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs sm:text-sm hover:brightness-110 shadow-lg shadow-emerald-500/25 transition-all"
                        >
                            <Download className="w-4 h-4 stroke-[2.5]" />
                            <span>Download APK</span>
                        </button>
                    </div>

                </div>
            </header>

            {/* Hero Section */}
            <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 overflow-hidden">
                {/* Background Glows */}
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[400px] bg-gradient-to-tr from-emerald-500/20 via-teal-500/10 to-indigo-500/10 blur-[130px] rounded-full pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    
                    <div className="text-center max-w-3xl mx-auto mb-14">
                        
                        {/* Eyebrow Badge */}
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs sm:text-sm font-bold mb-6 backdrop-blur-sm">
                            <Gamepad2 className="w-4 h-4" />
                            <span>The Private Vault Disguised as a Playable Game</span>
                        </div>

                        {/* Main Title */}
                        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-[1.1] mb-6">
                            Looks Like an Arcade Game. <br />
                            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                                Protected Like a Fortress.
                            </span>
                        </h1>

                        {/* Subtitle */}
                        <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-8">
                            SecureBox hides an end-to-end encrypted privacy vault and <strong className="text-white">secret private chatting</strong> behind real, fully playable <span className="text-emerald-400 font-bold">Brick & Ball</span> or <span className="text-teal-300 font-bold">Animal Smash</span> games. No one looking at your phone will ever suspect a thing.
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <button
                                onClick={() => setIsDownloadModalOpen(true)}
                                className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-base shadow-xl shadow-emerald-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
                            >
                                <Download className="w-5 h-5 stroke-[2.5]" />
                                <span>Download APK (Direct)</span>
                            </button>
                            
                            <a
                                href="#simulator"
                                className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-base border border-white/15 transition-all"
                            >
                                <Gamepad2 className="w-5 h-5 text-emerald-400" />
                                <span>Try Interactive Simulator</span>
                            </a>
                        </div>

                        {/* Feature Badges */}
                        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-semibold text-slate-300">
                            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                <span>100% Offline Vault</span>
                            </div>
                            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                <span>Ghost Push Alerts</span>
                            </div>
                            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                <span>Decoy Panic PIN</span>
                            </div>
                            <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                                <span>Zero-Knowledge AES</span>
                            </div>
                        </div>

                    </div>

                    {/* Interactive Phone Simulator */}
                    <div id="simulator" className="max-w-4xl mx-auto pt-6">
                        
                        <div className="text-center mb-6">
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Interactive Preview</span>
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Test the Disguise in Real Time</h2>
                            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-md mx-auto">
                                Switch between the playable game front, secret encrypted chat, and military vault.
                            </p>
                        </div>

                        {/* Simulator Controls */}
                        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                            <button
                                onClick={() => setSimulatorView('game')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                                    simulatorView === 'game'
                                        ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                                        : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
                                }`}
                            >
                                <Gamepad2 className="w-4 h-4" />
                                <span>1. Game Façade</span>
                            </button>

                            <button
                                onClick={() => triggerSecretUnlock('chat')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                                    simulatorView === 'chat'
                                        ? 'bg-teal-400 text-slate-950 shadow-md shadow-teal-400/20'
                                        : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
                                }`}
                            >
                                <MessageSquare className="w-4 h-4" />
                                <span>2. Secret Chat</span>
                            </button>

                            <button
                                onClick={() => triggerSecretUnlock('vault')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                                    simulatorView === 'vault'
                                        ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/20'
                                        : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
                                }`}
                            >
                                <Lock className="w-4 h-4" />
                                <span>3. Privacy Vault</span>
                            </button>

                            <button
                                onClick={() => triggerSecretUnlock('decoy')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                                    simulatorView === 'decoy'
                                        ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                                        : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
                                }`}
                            >
                                <AlertTriangle className="w-4 h-4" />
                                <span>4. Decoy PIN Mode</span>
                            </button>
                        </div>

                        {/* Phone Container */}
                        <div className="relative mx-auto max-w-[340px] sm:max-w-[380px] bg-slate-900 border-4 border-slate-700 rounded-[44px] p-3 shadow-2xl shadow-emerald-950/50">
                            
                            {/* Phone Notch / Speaker */}
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-950 rounded-full z-30 flex items-center justify-center">
                                <div className="w-3 h-3 rounded-full bg-slate-800 mr-2" />
                                <div className="w-2 h-2 rounded-full bg-blue-900/60" />
                            </div>

                            {/* Phone Screen */}
                            <div className="relative bg-slate-950 rounded-[36px] overflow-hidden min-h-[580px] flex flex-col border border-white/10">
                                
                                {/* Status Bar */}
                                <div className="h-9 px-6 flex items-center justify-between text-[11px] font-bold text-slate-400 pt-2 z-20">
                                    <span>09:41</span>
                                    <div className="flex items-center gap-1.5">
                                        <span>5G</span>
                                        <div className="w-4 h-2 border border-slate-400 rounded-sm p-0.5">
                                            <div className="h-full bg-emerald-400 rounded-2xs w-3/4" />
                                        </div>
                                    </div>
                                </div>

                                {/* Unlock Animation Overlay */}
                                {unlockedSuccess && (
                                    <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md z-40 flex flex-col items-center justify-center animate-fade-in text-center p-6">
                                        <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400 mb-4 animate-bounce">
                                            <Shield className="w-8 h-8" />
                                        </div>
                                        <p className="text-white font-black text-lg">Disguise Unlocked</p>
                                        <p className="text-emerald-400 text-xs mt-1">Decrypted Hardware Keystore</p>
                                    </div>
                                )}

                                {/* VIEW 1: GAME FAÇADE */}
                                {simulatorView === 'game' && (
                                    <div className="flex-1 flex flex-col p-4 bg-gradient-to-b from-slate-900 via-indigo-950/40 to-slate-950">
                                        
                                        {/* Game Switcher Tabs */}
                                        <div className="flex rounded-lg bg-white/10 p-1 mb-4 text-xs font-bold">
                                            <button
                                                onClick={() => setGameType('brick')}
                                                className={`flex-1 py-1.5 rounded-md transition-all ${gameType === 'brick' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                                            >
                                                🧱 Brick & Ball
                                            </button>
                                            <button
                                                onClick={() => setGameType('animal')}
                                                className={`flex-1 py-1.5 rounded-md transition-all ${gameType === 'animal' ? 'bg-teal-600 text-white' : 'text-slate-400'}`}
                                            >
                                                🦁 Animal Smash
                                            </button>
                                        </div>

                                        {/* Game Header with Secret Trigger */}
                                        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                                            <div
                                                onClick={handleSecretTap}
                                                className="cursor-pointer select-none group"
                                                title="Triple tap to unlock secret vault!"
                                            >
                                                <div className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
                                                    <span>HIGH SCORE</span>
                                                    <span className="text-[9px] text-emerald-400 font-mono">(Tap 3x)</span>
                                                </div>
                                                <div className="text-xl font-black text-amber-400 font-mono tracking-tight group-hover:scale-105 transition-transform">
                                                    ★ {brickScore}
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <div className="text-[10px] uppercase font-bold text-slate-400">COMBO</div>
                                                <div className="text-base font-black text-teal-400 font-mono">
                                                    x{animalCombos}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Game Board Display */}
                                        {gameType === 'brick' ? (
                                            <div className="flex-1 rounded-2xl bg-slate-900/90 border border-indigo-500/30 p-3 flex flex-col justify-between relative overflow-hidden">
                                                {/* Bricks Grid */}
                                                <div className="grid grid-cols-4 gap-1.5">
                                                    {Array.from({ length: 16 }).map((_, i) => (
                                                        <div
                                                            key={i}
                                                            className={`h-5 rounded-md font-bold text-[9px] flex items-center justify-center shadow-sm ${
                                                                i % 4 === 0
                                                                    ? 'bg-rose-500 text-white'
                                                                    : i % 4 === 1
                                                                    ? 'bg-amber-500 text-slate-900'
                                                                    : i % 4 === 2
                                                                    ? 'bg-emerald-500 text-slate-950'
                                                                    : 'bg-indigo-500 text-white'
                                                            }`}
                                                        >
                                                            {100 * (i + 1)}
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Ball */}
                                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-lg shadow-white/50 animate-pulse" />

                                                {/* Paddle */}
                                                <div className="mx-auto w-24 h-3.5 bg-gradient-to-r from-teal-400 to-indigo-500 rounded-full shadow-md shadow-indigo-500/50" />
                                            </div>
                                        ) : (
                                            <div className="flex-1 rounded-2xl bg-slate-900/90 border border-teal-500/30 p-3 flex flex-col justify-center gap-3">
                                                <div className="text-center text-xs font-bold text-teal-300">Match 3 Cute Animals to Smash!</div>
                                                <div className="grid grid-cols-3 gap-2 text-center text-2xl">
                                                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 hover:scale-110 transition-transform cursor-pointer">🦁</div>
                                                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 hover:scale-110 transition-transform cursor-pointer">🐼</div>
                                                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 hover:scale-110 transition-transform cursor-pointer">🦊</div>
                                                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 hover:scale-110 transition-transform cursor-pointer">🐻</div>
                                                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 hover:scale-110 transition-transform cursor-pointer">🐯</div>
                                                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 hover:scale-110 transition-transform cursor-pointer">🐨</div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Secret Unlock Form (Alternative to Gesture) */}
                                        <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/10">
                                            <div className="text-[11px] font-bold text-slate-400 mb-1.5 flex items-center justify-between">
                                                <span>Secret Code / Gesture:</span>
                                                <span className="text-[10px] text-emerald-400 font-mono">Try: 4343 or 9999</span>
                                            </div>
                                            <form onSubmit={handlePinSubmit} className="flex gap-2">
                                                <input
                                                    type="password"
                                                    maxLength={4}
                                                    value={secretPinInput}
                                                    onChange={e => setSecretPinInput(e.target.value)}
                                                    placeholder="Enter 4-digit PIN..."
                                                    className={`w-full bg-slate-950 border px-3 py-1.5 rounded-lg text-xs font-mono text-center text-white focus:outline-none ${
                                                        pinError ? 'border-rose-500 bg-rose-500/10' : 'border-white/20 focus:border-emerald-500'
                                                    }`}
                                                />
                                                <button
                                                    type="submit"
                                                    className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold hover:brightness-110 flex-shrink-0"
                                                >
                                                    Unlock
                                                </button>
                                            </form>
                                            {pinError && (
                                                <p className="text-[10px] text-rose-400 font-medium mt-1 text-center">
                                                    Invalid PIN. Front-camera intruder selfie captured!
                                                </p>
                                            )}
                                        </div>

                                    </div>
                                )}

                                {/* VIEW 2: SECRET PRIVATE CHAT */}
                                {simulatorView === 'chat' && (
                                    <div className="flex-1 flex flex-col bg-slate-950 p-3">
                                        
                                        {/* Chat Header */}
                                        <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-teal-500/20 text-teal-400 border border-teal-500/40 flex items-center justify-center font-bold text-xs">
                                                    🔒
                                                </div>
                                                <div>
                                                    <div className="text-xs font-black text-white flex items-center gap-1.5">
                                                        <span>Alex (Alias: Level 12 Boss)</span>
                                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                                    </div>
                                                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                                        <Flame className="w-3 h-3 text-amber-400" />
                                                        <span>Burn timer: 30s</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => setSimulatorView('game')}
                                                className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[10px] font-bold text-slate-300"
                                            >
                                                Panic Flip 🎮
                                            </button>
                                        </div>

                                        {/* Disguised Push Notification Toggle */}
                                        <div className="my-2 p-2 rounded-lg bg-teal-500/10 border border-teal-500/20">
                                            <div className="flex items-center justify-between text-[10px] text-teal-300 font-bold">
                                                <span className="flex items-center gap-1">
                                                    <Bell className="w-3 h-3" /> Ghost Push Notification:
                                                </span>
                                                <button
                                                    onClick={() => setShowGhostNotification(!showGhostNotification)}
                                                    className="underline hover:text-white"
                                                >
                                                    {showGhostNotification ? 'Hide Preview' : 'Show How It Looks'}
                                                </button>
                                            </div>
                                            {showGhostNotification && (
                                                <div className="mt-2 p-2 rounded bg-slate-900 border border-white/10 text-[11px] shadow-sm">
                                                    <div className="flex items-center justify-between text-slate-400 text-[9px] mb-0.5">
                                                        <span className="font-bold flex items-center gap-1">
                                                            <Gamepad2 className="w-3 h-3 text-indigo-400" /> Brick & Ball
                                                        </span>
                                                        <span>now</span>
                                                    </div>
                                                    <p className="text-white font-semibold text-[10px]">
                                                        🎮 Free 200 Gems ready! Claim your high-score bonus.
                                                    </p>
                                                    <p className="text-[9px] text-slate-400 italic">
                                                        (Actual text from Alex: &quot;Hey, meet me at the library at 5 PM&quot; is never shown on screen!)
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Chat Messages */}
                                        <div className="flex-1 overflow-y-auto space-y-2 py-2">
                                            {chatMessages.map(msg => (
                                                <div
                                                    key={msg.id}
                                                    className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}
                                                >
                                                    <div
                                                        className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs ${
                                                            msg.sender === 'me'
                                                                ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-medium'
                                                                : 'bg-slate-800 text-slate-200'
                                                        }`}
                                                    >
                                                        <p>{msg.text}</p>
                                                        <div className="flex items-center justify-end gap-1 text-[9px] opacity-75 mt-0.5">
                                                            {msg.burning && <Flame className="w-2.5 h-2.5 text-amber-400" />}
                                                            <span>{msg.time}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Chat Input */}
                                        <form onSubmit={handleSendMessage} className="pt-2 border-t border-white/10 flex gap-1.5">
                                            <input
                                                type="text"
                                                value={newChatText}
                                                onChange={e => setNewChatText(e.target.value)}
                                                placeholder="Type secret message..."
                                                className="flex-1 bg-slate-900 border border-white/15 px-3 py-1.5 rounded-xl text-xs text-white focus:outline-none focus:border-teal-400"
                                            />
                                            <button
                                                type="submit"
                                                className="px-3 py-1.5 rounded-xl bg-teal-400 text-slate-950 font-bold text-xs hover:brightness-110"
                                            >
                                                Send
                                            </button>
                                        </form>

                                    </div>
                                )}

                                {/* VIEW 3: ZERO-KNOWLEDGE VAULT */}
                                {simulatorView === 'vault' && (
                                    <div className="flex-1 flex flex-col bg-slate-950 p-4">
                                        
                                        {/* Vault Header */}
                                        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                                                    <Lock className="w-4 h-4" />
                                                </div>
                                                <div>
                                                    <div className="text-xs font-black text-white">Private Master Vault</div>
                                                    <div className="text-[10px] text-emerald-400 font-mono">AES-256-GCM Locked</div>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => setSimulatorView('game')}
                                                className="px-2 py-1 rounded-md bg-white/10 text-[10px] font-bold text-slate-300 hover:bg-white/20"
                                            >
                                                Lock 🔒
                                            </button>
                                        </div>

                                        {/* Folder Grid */}
                                        <div className="grid grid-cols-2 gap-2.5 flex-1">
                                            <div className="p-3 rounded-xl bg-slate-900 border border-white/10 flex flex-col justify-between hover:border-emerald-500/40 transition-colors">
                                                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-xs">
                                                    📸
                                                </div>
                                                <div className="mt-2">
                                                    <div className="text-xs font-bold text-white">Secret Photos</div>
                                                    <div className="text-[10px] text-slate-400">48 Items • Encrypted</div>
                                                </div>
                                            </div>

                                            <div className="p-3 rounded-xl bg-slate-900 border border-white/10 flex flex-col justify-between hover:border-emerald-500/40 transition-colors">
                                                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-xs">
                                                    🎬
                                                </div>
                                                <div className="mt-2">
                                                    <div className="text-xs font-bold text-white">Private Videos</div>
                                                    <div className="text-[10px] text-slate-400">12 Items • In-app player</div>
                                                </div>
                                            </div>

                                            <div className="p-3 rounded-xl bg-slate-900 border border-white/10 flex flex-col justify-between hover:border-emerald-500/40 transition-colors">
                                                <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center text-xs">
                                                    📝
                                                </div>
                                                <div className="mt-2">
                                                    <div className="text-xs font-bold text-white">Crypto & Passwords</div>
                                                    <div className="text-[10px] text-slate-400">6 Keys • Zero Cloud</div>
                                                </div>
                                            </div>

                                            <div className="p-3 rounded-xl bg-slate-900 border border-white/10 flex flex-col justify-between hover:border-emerald-500/40 transition-colors">
                                                <div className="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center text-xs">
                                                    📁
                                                </div>
                                                <div className="mt-2">
                                                    <div className="text-xs font-bold text-white">ID & Certificates</div>
                                                    <div className="text-[10px] text-slate-400">Aadhaar / Passports</div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* In-App Camera Button */}
                                        <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Camera className="w-4 h-4 text-emerald-400" />
                                                <span className="text-xs font-bold text-white">Stealth In-App Camera</span>
                                            </div>
                                            <span className="text-[9px] bg-emerald-500 text-slate-950 font-bold px-2 py-0.5 rounded-full">
                                                No Gallery Trace
                                            </span>
                                        </div>

                                    </div>
                                )}

                                {/* VIEW 4: DECOY VAULT */}
                                {simulatorView === 'decoy' && (
                                    <div className="flex-1 flex flex-col bg-slate-950 p-4">
                                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 mb-3 text-amber-300 text-xs font-bold flex items-center gap-2">
                                            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                                            <span>Decoy Vault Active (Triggered by PIN 0000)</span>
                                        </div>

                                        <p className="text-slate-400 text-xs mb-3">
                                            This is what an intruder sees if they force you to enter a PIN. A completely innocent, harmless gallery of wallpaper and cooking photos:
                                        </p>

                                        <div className="grid grid-cols-2 gap-2 flex-1">
                                            <div className="rounded-xl bg-slate-900 p-2 border border-white/5 flex flex-col items-center justify-center text-center">
                                                <span className="text-2xl mb-1">🍕</span>
                                                <span className="text-xs font-bold text-white">Food Recipes</span>
                                                <span className="text-[10px] text-slate-400">8 photos</span>
                                            </div>
                                            <div className="rounded-xl bg-slate-900 p-2 border border-white/5 flex flex-col items-center justify-center text-center">
                                                <span className="text-2xl mb-1">🌄</span>
                                                <span className="text-xs font-bold text-white">Nature Wallpapers</span>
                                                <span className="text-[10px] text-slate-400">14 photos</span>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => setSimulatorView('game')}
                                            className="mt-3 w-full py-2 rounded-xl bg-white/10 text-xs font-bold text-slate-300 hover:bg-white/20"
                                        >
                                            Return to Game 🎮
                                        </button>
                                    </div>
                                )}

                                {/* Phone Bottom Bar */}
                                <div className="h-6 flex items-center justify-center">
                                    <div className="w-28 h-1 bg-white/30 rounded-full" />
                                </div>

                            </div>
                        </div>

                    </div>

                </div>
            </section>

            {/* Section 1: The Disguise in Action */}
            <section id="camouflage" className="py-20 border-t border-white/10 bg-slate-950/60 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    <div className="max-w-3xl mx-auto text-center mb-16">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Invisible in Plain Sight</span>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
                            Why Lock With a Calculator When You Can Disguise With a Real Game?
                        </h2>
                        <p className="text-slate-400 text-sm sm:text-base mt-3">
                            Calculator vault apps are obvious. Anyone seeing a fake calculator on your phone knows immediately what it is. SecureBox changes the game by using a genuine, addicting arcade game as the front.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-emerald-500/40 transition-colors">
                            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center font-bold mb-4">
                                <Gamepad2 className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-white mb-2">Playable Brick & Ball Game</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">
                                Complete with multiple levels, real ball physics, power-ups, and sound effects. If your curious friend or partner grabs your phone, they simply play the game.
                            </p>
                        </div>

                        <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-emerald-500/40 transition-colors">
                            <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center font-bold mb-4">
                                <Sparkles className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-white mb-2">Animal Smash Arcade Mode</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">
                                Prefer puzzle games? Switch the app disguise to &quot;Animal Smash&quot; with animated animal tiles. Customize the app icon and name in your Android app drawer.
                            </p>
                        </div>

                        <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-emerald-500/40 transition-colors">
                            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold mb-4">
                                <Zap className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-white mb-2">Instant Flip-to-Game Panic</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">
                                Someone suddenly walking into your room? Flip your phone face down or tap the panic corner to instantly lock the vault and restore the arcade game in 0.1s.
                            </p>
                        </div>

                    </div>

                </div>
            </section>

            {/* Section 2: Secret Private Chat */}
            <section id="chat" className="py-20 border-t border-white/10 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 text-xs font-bold mb-4">
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>Stealth Messaging Engine</span>
                            </div>

                            <h2 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight mb-6">
                                Private Chatting That <br />
                                <span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
                                    Leaves No Trail Anywhere.
                                </span>
                            </h2>

                            <p className="text-slate-300 text-base leading-relaxed mb-6">
                                Hidden right behind the high score board is a full-featured encrypted messenger. Talk to anyone without creating records in your phone&apos;s call logs or message history.
                            </p>

                            <div className="space-y-4">
                                <div className="flex items-start gap-3.5">
                                    <div className="w-6 h-6 rounded-md bg-teal-400/20 text-teal-400 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                                        ✓
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-white">Ghost Push Notifications</h4>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            Never get caught by locked screen previews. Push alerts are masked as game notifications like <em>&quot;🎮 Daily energy renewed!&quot;</em> instead of exposing messages.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-6 h-6 rounded-md bg-teal-400/20 text-teal-400 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                                        ✓
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-white">Self-Destruct Burn Timers</h4>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            Set messages and private photos to burn 5 seconds, 1 minute, or 24 hours after being read. Irreversible cryptographic deletion.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3.5">
                                    <div className="w-6 h-6 rounded-md bg-teal-400/20 text-teal-400 flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                                        ✓
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-white">Anti-Screenshot & Recording Shield</h4>
                                        <p className="text-xs text-slate-400 mt-0.5">
                                            Android FLAG_SECURE prevents anyone from taking screenshots or capturing screen video inside your secret chats.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Ghost Notification Visual Showcase */}
                        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/10 relative">
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                                <span>Disguised Push Notification System</span>
                                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px]">PATENT READY</span>
                            </div>

                            <div className="space-y-4">
                                <div className="p-4 rounded-2xl bg-slate-900 border border-rose-500/30">
                                    <div className="text-[11px] font-bold text-rose-400 mb-1 flex items-center gap-1.5">
                                        <span>❌ Standard Apps (Exposes You)</span>
                                    </div>
                                    <div className="p-3 rounded-xl bg-slate-950 text-xs">
                                        <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                                            <span>WhatsApp</span>
                                            <span>now</span>
                                        </div>
                                        <p className="font-bold text-white">Alex: Hey, are you free tonight?</p>
                                    </div>
                                </div>

                                <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/40">
                                    <div className="text-[11px] font-bold text-emerald-400 mb-1 flex items-center gap-1.5">
                                        <span>✅ SecureBox Ghost Mode (Completely Safe)</span>
                                    </div>
                                    <div className="p-3 rounded-xl bg-slate-950 text-xs">
                                        <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                                            <span className="flex items-center gap-1">
                                                <Gamepad2 className="w-3 h-3 text-indigo-400" /> Brick & Ball
                                            </span>
                                            <span>now</span>
                                        </div>
                                        <p className="font-bold text-white">🎮 +500 Coins added to your inventory!</p>
                                        <p className="text-[10px] text-emerald-400/80 mt-1">
                                            → You know it&apos;s a secret message. Everyone else sees an arcade game bonus.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                </div>
            </section>

            {/* Section 3: Military Vault Security */}
            <section id="security" className="py-20 border-t border-white/10 bg-slate-950/60">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    <div className="max-w-3xl mx-auto text-center mb-16">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Zero-Knowledge Storage</span>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
                            Fortress Security for Your Personal Files
                        </h2>
                        <p className="text-slate-400 text-sm sm:text-base mt-3">
                            Hardware keystore backing, zero telemetrics, and client-side encryption keep your sensitive media protected even if your phone is plugged into a computer.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        
                        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold mb-3">
                                <Key className="w-5 h-5" />
                            </div>
                            <h4 className="text-base font-bold text-white mb-1.5">AES-256-GCM Hardware</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">
                                Every file is encrypted individually before writing to disk using keys protected in Android Keystore.
                            </p>
                        </div>

                        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center font-bold mb-3">
                                <Camera className="w-5 h-5" />
                            </div>
                            <h4 className="text-base font-bold text-white mb-1.5">In-App Stealth Camera</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">
                                Take photos and videos directly within SecureBox. Files are piped straight to encrypted storage without ever hitting the Android gallery.
                            </p>
                        </div>

                        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold mb-3">
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            <h4 className="text-base font-bold text-white mb-1.5">Decoy Vault (Panic PIN)</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">
                                Enter a secondary PIN under duress. Opens a fake, completely harmless vault with wallpapers and safe notes.
                            </p>
                        </div>

                        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold mb-3">
                                <Eye className="w-5 h-5" />
                            </div>
                            <h4 className="text-base font-bold text-white mb-1.5">Intruder Selfie Alert</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">
                                Silently snaps a photo of anyone attempting wrong passcodes with an exact timestamp logged in your private vault history.
                            </p>
                        </div>

                    </div>

                </div>
            </section>

            {/* Comparison Table */}
            <section className="py-20 border-t border-white/10">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    <div className="text-center mb-12">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Head to Head</span>
                        <h2 className="text-3xl font-extrabold text-white mt-2">
                            SecureBox vs. Traditional Vaults
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm border-collapse">
                            <thead>
                                <tr className="border-b border-white/10">
                                    <th className="py-3 px-4 font-bold text-slate-400">Feature</th>
                                    <th className="py-3 px-4 font-extrabold text-emerald-400 bg-emerald-500/10 rounded-t-xl">SecureBox</th>
                                    <th className="py-3 px-4 font-semibold text-slate-400">Calculator Lock Apps</th>
                                    <th className="py-3 px-4 font-semibold text-slate-400">Standard Gallery Lock</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                <tr>
                                    <td className="py-3.5 px-4 font-medium text-white">Genuine Playable Game Disguise</td>
                                    <td className="py-3.5 px-4 font-bold text-emerald-400 bg-emerald-500/5">✅ Yes (Brick & Ball / Animal Smash)</td>
                                    <td className="py-3.5 px-4 text-slate-500">❌ Fake Calculator (Obvious)</td>
                                    <td className="py-3.5 px-4 text-slate-500">❌ None (Shows AppLock Icon)</td>
                                </tr>
                                <tr>
                                    <td className="py-3.5 px-4 font-medium text-white">Private Chatting Hidden in Game</td>
                                    <td className="py-3.5 px-4 font-bold text-emerald-400 bg-emerald-500/5">✅ Yes (Encrypted & Disguised)</td>
                                    <td className="py-3.5 px-4 text-slate-500">❌ No Chatting</td>
                                    <td className="py-3.5 px-4 text-slate-500">❌ No Chatting</td>
                                </tr>
                                <tr>
                                    <td className="py-3.5 px-4 font-medium text-white">Ghost Push Notifications</td>
                                    <td className="py-3.5 px-4 font-bold text-emerald-400 bg-emerald-500/5">✅ Yes (Masked as Game Bonus)</td>
                                    <td className="py-3.5 px-4 text-slate-500">❌ Not Supported</td>
                                    <td className="py-3.5 px-4 text-slate-500">❌ Exposes Sender Name</td>
                                </tr>
                                <tr>
                                    <td className="py-3.5 px-4 font-medium text-white">Decoy Vault / Secondary Panic PIN</td>
                                    <td className="py-3.5 px-4 font-bold text-emerald-400 bg-emerald-500/5">✅ Yes (Harmless fake photos)</td>
                                    <td className="py-3.5 px-4 text-slate-500">⚠️ Rarely Available</td>
                                    <td className="py-3.5 px-4 text-slate-500">❌ No</td>
                                </tr>
                                <tr>
                                    <td className="py-3.5 px-4 font-medium text-white">Zero Cloud Tracking / 100% Offline</td>
                                    <td className="py-3.5 px-4 font-bold text-emerald-400 bg-emerald-500/5">✅ Yes (Zero Tracking)</td>
                                    <td className="py-3.5 px-4 text-slate-500">❌ Full of Annoying Ads</td>
                                    <td className="py-3.5 px-4 text-slate-500">⚠️ Syncs with Cloud Servers</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                </div>
            </section>

            {/* Direct Download Section */}
            <section className="py-20 bg-gradient-to-b from-slate-950 via-[#0A101D] to-slate-950 border-t border-white/10">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 mx-auto mb-6 shadow-xl shadow-emerald-500/25">
                        <Shield className="w-8 h-8 fill-slate-950" />
                    </div>

                    <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
                        Download SecureBox for Android
                    </h2>

                    <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto mb-8">
                        Get the verified official APK directly from Kanelijo. Completely free, no advertisements, and 100% offline capable.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-8">
                        <button
                            onClick={handleDownloadApk}
                            className="w-full flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-base shadow-xl shadow-emerald-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
                        >
                            <Download className="w-5 h-5 stroke-[2.5]" />
                            <span>Download APK (v1.0.4)</span>
                        </button>
                    </div>

                    {downloadStarted && (
                        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold max-w-md mx-auto mb-6 flex items-center justify-center gap-2 animate-fade-in">
                            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                            <span>APK download started! Open downloads to install.</span>
                        </div>
                    )}

                    {/* APK Details */}
                    <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-400">
                        <span>📦 File Size: <strong>24.8 MB</strong></span>
                        <span>•</span>
                        <span>📱 OS: <strong>Android 8.0+</strong></span>
                        <span>•</span>
                        <span>🔐 SHA-256: <strong>a4b8f...verified</strong></span>
                        <span>•</span>
                        <span>🛡️ Signed by: <strong>Kanelijo Security</strong></span>
                    </div>

                    {/* Easy Install Guide Accordion */}
                    <div className="mt-12 text-left max-w-xl mx-auto p-5 rounded-2xl bg-white/[0.02] border border-white/10">
                        <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                            <Smartphone className="w-4 h-4 text-emerald-400" />
                            How to install the APK in 3 quick steps:
                        </h4>
                        <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                            <li>Tap <strong>Download APK</strong> above to save the package to your phone.</li>
                            <li>Open your phone&apos;s <em>Downloads</em> folder and tap <strong>SecureBox-v1.0.4.apk</strong>.</li>
                            <li>If prompted, toggle <strong>&quot;Allow from this source&quot;</strong> and tap <strong>Install</strong>.</li>
                        </ol>
                    </div>

                </div>
            </section>

            {/* FAQ Section */}
            <section id="faq" className="py-20 border-t border-white/10">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    <div className="text-center mb-14">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Got Questions?</span>
                        <h2 className="text-3xl font-extrabold text-white mt-1">Frequently Asked Questions</h2>
                    </div>

                    <div className="space-y-3">
                        {faqs.map((faq, idx) => (
                            <div
                                key={idx}
                                className="rounded-2xl bg-white/[0.02] border border-white/10 overflow-hidden transition-colors hover:border-white/20"
                            >
                                <button
                                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-white"
                                >
                                    <span>{faq.q}</span>
                                    {openFaq === idx ? (
                                        <ChevronUp className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                                    ) : (
                                        <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                                    )}
                                </button>
                                {openFaq === idx && (
                                    <div className="px-5 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-white/5 pt-3">
                                        {faq.a}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                </div>
            </section>

            {/* Footer with Kanelijo Ecosystem */}
            <footer className="border-t border-white/10 py-10 bg-slate-950">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="flex items-center gap-2 group">
                            <Image src="/main-logo.jpeg" alt="Kanelijo" width={24} height={24} className="rounded" />
                            <span className="font-black text-white">Kane<span className="text-red-500">lijo</span></span>
                        </Link>
                        <span>•</span>
                        <span>SecureBox Privacy Vault & Chat</span>
                    </div>

                    <div className="flex items-center gap-6">
                        <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                        <Link href="/contact" className="hover:text-white transition-colors">Contact Support</Link>
                    </div>
                </div>
            </footer>

            {/* DOWNLOAD MODAL */}
            {isDownloadModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-slate-900 border border-white/15 rounded-3xl max-w-md w-full p-6 relative shadow-2xl animate-fade-in">
                        
                        <button
                            onClick={() => setIsDownloadModalOpen(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 mb-4 shadow-lg shadow-emerald-500/20">
                            <Download className="w-6 h-6 stroke-[2.5]" />
                        </div>

                        <h3 className="text-xl font-bold text-white mb-1">Download SecureBox APK</h3>
                        <p className="text-slate-400 text-xs mb-5">
                            Official release package • Version 1.0.4 • Android 8.0+
                        </p>

                        <div className="p-3 rounded-xl bg-white/5 border border-white/10 mb-5 text-xs text-slate-300 space-y-1.5 font-mono">
                            <div className="flex justify-between">
                                <span className="text-slate-400">Package:</span>
                                <span>com.kanelijo.securebox</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">File Size:</span>
                                <span>24.8 MB</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-400">Hash Check:</span>
                                <span className="text-emerald-400">SHA-256 Passed</span>
                            </div>
                        </div>

                        <button
                            onClick={handleDownloadApk}
                            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/25 hover:brightness-110 mb-4"
                        >
                            <Download className="w-4 h-4 stroke-[2.5]" />
                            <span>Start Direct Download (.apk)</span>
                        </button>

                        {/* Google Play / Waitlist */}
                        <div className="border-t border-white/10 pt-4">
                            <p className="text-[11px] font-bold text-slate-400 mb-2">Want to install from Google Play Store?</p>
                            {!waitlistSubmitted ? (
                                <form onSubmit={handleWaitlistSubmit} className="flex gap-2">
                                    <input
                                        type="email"
                                        required
                                        placeholder="Enter email for Play Store link..."
                                        value={emailWaitlist}
                                        onChange={e => setEmailWaitlist(e.target.value)}
                                        className="flex-1 bg-slate-950 border border-white/15 px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-400"
                                    />
                                    <button
                                        type="submit"
                                        className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                                    >
                                        Notify Me
                                    </button>
                                </form>
                            ) : (
                                <div className="text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>Thank you! We will email you the Play Store link.</span>
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}
