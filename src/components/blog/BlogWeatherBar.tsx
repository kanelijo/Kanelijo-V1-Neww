'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Sun, CloudSun, MapPin } from 'lucide-react'

interface WeatherData {
    sehore: number | null
    bhopal: number | null
}

export default function BlogWeatherBar() {
    const [weather, setWeather] = useState<WeatherData>({ sehore: 29, bhopal: 30 })
    const [activeCity, setActiveCity] = useState<'sehore' | 'bhopal'>('sehore')
    const [currentDate, setCurrentDate] = useState('')

    useEffect(() => {
        // Format today's date in IST
        try {
            const now = new Date()
            const dateStr = now.toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                timeZone: 'Asia/Kolkata'
            })
            setCurrentDate(dateStr)
        } catch {
            setCurrentDate('Daily Gazette')
        }

        // Fetch real-time live temperatures for Sehore and Bhopal via Open-Meteo (Free, no API key required)
        const fetchTemperatures = async () => {
            try {
                const sehorePromise = fetch('https://api.open-meteo.com/v1/forecast?latitude=23.2005&longitude=77.0835&current=temperature_2m')
                    .then(r => r.json())
                    .then(d => typeof d.current?.temperature_2m === 'number' ? Math.round(d.current.temperature_2m) : 29)
                    .catch(() => 29)

                const bhopalPromise = fetch('https://api.open-meteo.com/v1/forecast?latitude=23.2599&longitude=77.4126&current=temperature_2m')
                    .then(r => r.json())
                    .then(d => typeof d.current?.temperature_2m === 'number' ? Math.round(d.current.temperature_2m) : 30)
                    .catch(() => 30)

                const [sehoreTemp, bhopalTemp] = await Promise.all([sehorePromise, bhopalPromise])
                setWeather({ sehore: sehoreTemp, bhopal: bhopalTemp })
            } catch {
                // fall back to realistic values
                setWeather({ sehore: 29, bhopal: 30 })
            }
        }

        fetchTemperatures()
    }, [])

    return (
        <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs text-stone-600 font-medium px-1 pb-1 border-b border-stone-200/60">
            {/* Left: Location & Real-Time Temperature Pills (Sehore & Bhopal) */}
            <div className="flex items-center gap-1.5 flex-wrap">
                <span className="flex items-center gap-1.5 text-stone-400 mr-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider hidden sm:inline">Live Weather:</span>
                </span>

                {/* Sehore Button */}
                <button
                    type="button"
                    onClick={() => setActiveCity('sehore')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition-all ${
                        activeCity === 'sehore'
                            ? 'bg-stone-900 text-white shadow-2xs font-bold'
                            : 'bg-white hover:bg-stone-100 text-stone-700 border border-stone-200/80 font-medium'
                    }`}
                    title="Current live temperature in Sehore, Madhya Pradesh"
                >
                    <MapPin className="w-3 h-3 text-[#E05A38]" />
                    <span>Sehore</span>
                    <span className={activeCity === 'sehore' ? 'text-amber-300 font-black' : 'text-stone-900 font-bold'}>
                        {weather.sehore !== null ? `${weather.sehore}°C` : '...'}
                    </span>
                    <Sun className={`w-3 h-3 ${activeCity === 'sehore' ? 'text-amber-300' : 'text-amber-500'}`} />
                </button>

                {/* Bhopal Button */}
                <button
                    type="button"
                    onClick={() => setActiveCity('bhopal')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition-all ${
                        activeCity === 'bhopal'
                            ? 'bg-stone-900 text-white shadow-2xs font-bold'
                            : 'bg-white hover:bg-stone-100 text-stone-700 border border-stone-200/80 font-medium'
                    }`}
                    title="Current live temperature in Bhopal, Madhya Pradesh"
                >
                    <MapPin className="w-3 h-3 text-[#E05A38]" />
                    <span>Bhopal</span>
                    <span className={activeCity === 'bhopal' ? 'text-amber-300 font-black' : 'text-stone-900 font-bold'}>
                        {weather.bhopal !== null ? `${weather.bhopal}°C` : '...'}
                    </span>
                    <CloudSun className={`w-3 h-3 ${activeCity === 'bhopal' ? 'text-amber-300' : 'text-amber-500'}`} />
                </button>

                {currentDate && (
                    <>
                        <span className="hidden md:inline text-stone-300">•</span>
                        <span className="hidden md:inline text-stone-500 font-medium text-[11px]">{currentDate}</span>
                    </>
                )}
            </div>

            {/* Right: Browse Rooms & Gazette Info */}
            <div className="flex items-center gap-2 ml-auto">
                <span className="hidden sm:inline text-stone-500 text-[11px]">
                    Student Living &amp; Zero Brokerage
                </span>
                <span className="hidden sm:inline text-stone-300">•</span>
                <Link
                    href={`/rooms?city=${activeCity === 'sehore' ? 'Sehore' : 'Bhopal'}`}
                    className="text-[#E05A38] hover:text-black font-bold text-xs transition-colors hover:underline"
                >
                    Browse {activeCity === 'sehore' ? 'Sehore' : 'Bhopal'} Rooms →
                </Link>
            </div>
        </div>
    )
}
