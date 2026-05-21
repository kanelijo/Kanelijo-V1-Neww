"use client";

import { useState, useEffect } from "react";
import { MapPin } from "lucide-react";

export function DetectedCityText() {
    const [city, setCity] = useState("your city");

    useEffect(() => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                try {
                    const { latitude, longitude } = pos.coords;
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
                        { headers: { "Accept-Language": "en" } }
                    );
                    const data = await res.json();
                    const detected =
                        data?.address?.city ||
                        data?.address?.town ||
                        data?.address?.village ||
                        data?.address?.suburb ||
                        null;
                    if (detected) setCity(detected);
                } catch {}
            },
            () => {},
            { timeout: 5000 }
        );
    }, []);

    return <span>{city}</span>;
}

export function DetailedCityFooter() {
    const [city, setCity] = useState("your city");

    useEffect(() => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                try {
                    const { latitude, longitude } = pos.coords;
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
                        { headers: { "Accept-Language": "en" } }
                    );
                    const data = await res.json();
                    const detected =
                        data?.address?.city ||
                        data?.address?.town ||
                        data?.address?.village ||
                        data?.address?.suburb ||
                        null;
                    if (detected) setCity(detected);
                } catch {}
            },
            () => {},
            { timeout: 5000 }
        );
    }, []);

    return (
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 shrink-0">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block animate-pulse"></span>
            <MapPin className="w-3 h-3" />
            Kanelijo is live in {city}
        </div>
    );
}
