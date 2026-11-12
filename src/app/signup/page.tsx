import { Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import BackButton from '@/components/ui/BackButton'
import SignupForm from './SignupForm'

export default function Signup() {
    return (
        <div className="min-h-screen bg-[#FAF9F6] flex flex-col justify-center px-4 sm:px-6 lg:px-8 pt-3 pb-6 sm:py-6 relative">
            <div className="max-w-5xl w-full mx-auto">
                {/* Compact top bar with Back button + Mobile Brand */}
                <div className="flex items-center justify-between mb-3 sm:mb-5">
                    <BackButton className="static" />
                    <Link href="/" className="flex items-center gap-2 lg:hidden">
                        <Image
                            src="/main-logo.jpeg"
                            alt="Kanelijo Logo"
                            width={30}
                            height={30}
                            className="rounded-md shadow-2xs"
                        />
                        <span className="text-xl font-black tracking-tight text-[#111111]">
                            Kane<span className="text-[#E83A30]">lijo</span>
                        </span>
                    </Link>
                    <div className="w-16 lg:hidden" />
                </div>

                <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                    {/* Left editorial branding (desktop) */}
                    <div className="hidden lg:flex lg:col-span-5 flex-col gap-5 pr-4">
                        <Link href="/" className="flex items-center gap-2.5 w-fit">
                            <Image
                                src="/main-logo.jpeg"
                                alt="Kanelijo Logo"
                                width={36}
                                height={36}
                                className="rounded-lg shadow-2xs"
                            />
                            <span className="text-3xl font-black tracking-tight text-[#111111]">
                                Kane<span className="text-[#E83A30]">lijo</span>
                            </span>
                        </Link>
                        <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#E83A30]">
                            Zero Brokerage Platform
                        </p>
                        <h1 className="text-4xl font-serif text-[#111111] leading-tight">
                            Find verified rooms &amp; PGs,{' '}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E83A30] to-[#F0994E]">
                                directly from owners.
                            </span>
                        </h1>
                        <p className="text-base text-stone-600 leading-relaxed">
                            No middleman charges. Verified phone numbers. Clean and transparent listings for students and property owners across India.
                        </p>
                        <div className="space-y-2.5 pt-2 text-xs font-semibold text-stone-700">
                            <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#FDECE7] text-[#D95338] flex items-center justify-center">
                                    <i className="fa-solid fa-check text-[10px]" />
                                </span>
                                Save rooms, compare PGs &amp; contact owners directly
                            </div>
                            <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#FDECE7] text-[#D95338] flex items-center justify-center">
                                    <i className="fa-solid fa-check text-[10px]" />
                                </span>
                                List rooms, libraries, coaching or properties for free
                            </div>
                            <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-[#FDECE7] text-[#D95338] flex items-center justify-center">
                                    <i className="fa-solid fa-check text-[10px]" />
                                </span>
                                Earn UPI payouts with the Kanelijo Referral Program
                            </div>
                        </div>
                    </div>

                    {/* Right form card */}
                    <div className="lg:col-span-7 w-full max-w-lg mx-auto lg:ml-auto">
                        <Suspense
                            fallback={
                                <div className="bg-white p-8 rounded-3xl border border-stone-200/80 shadow-sm space-y-4 animate-pulse">
                                    <div className="h-7 w-44 bg-stone-200 rounded mx-auto" />
                                    <div className="h-11 bg-stone-100 rounded-xl" />
                                    <div className="h-11 bg-stone-100 rounded-xl" />
                                    <div className="h-11 bg-stone-200 rounded-full" />
                                </div>
                            }
                        >
                            <SignupForm />
                        </Suspense>
                    </div>
                </div>
            </div>
        </div>
    )
}
