"use client";

import { useState, useEffect } from "react";
import { MapPin } from "lucide-react";
import { detectUserCity, getStoredCity, setStoredCity } from "@/utils/userCityDetection";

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
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 shrink-0">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block animate-pulse"></span>
            <MapPin className="w-3 h-3" />
            Kanelijo is live in {city}
        </div>
    );
}
