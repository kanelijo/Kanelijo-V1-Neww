"use client";

import { useState, useEffect } from "react";
import { detectUserCity, getStoredCity } from "@/utils/userCityDetection";

export function DetectedCityText() {
    const [city, setCity] = useState(() => getStoredCity() || "Bhopal");

    useEffect(() => {
        detectUserCity().then((res) => {
            if (res?.city) setCity(res.city);
        });
    }, []);

    return <span>{city}</span>;
}

export function DetailedCityFooter() {
    const [city, setCity] = useState(() => getStoredCity() || "Bhopal");

    useEffect(() => {
        detectUserCity().then((res) => {
            if (res?.city) setCity(res.city);
        });
    }, []);

    return (
        <div className="flex items-center gap-2 text-xs font-medium text-[#A1A1A6] shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#30D158] inline-block animate-pulse" />
            <i className="fa-solid fa-location-dot text-[11px] text-[#FF9F0A]" />
            <span>Kanelijo is live in {city}</span>
        </div>
    );
}
