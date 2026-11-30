"use client";

import { useEffect, useState } from "react";
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudRain,
  CloudSnow,
  CloudLightning,
  type Icon,
} from "@phosphor-icons/react";

interface GreetingData {
  greeting: string;
  date: string;
}

interface WeatherData {
  tempC: number;
  code: number;
  isDay: boolean;
}

// إحداثيات افتراضية: دمشق، سوريا (تُستخدم عند فشل IP)
const DEFAULT_LAT = 33.5138;
const DEFAULT_LON = 36.2765;

const WEATHER_CACHE_KEY = "qsolar:weather:v1";
const WEATHER_TTL_MS = 15 * 60 * 1000;

function weatherIcon(code: number, isDay: boolean): Icon {
  if (code === 0) return isDay ? Sun : Moon;
  if (code === 1 || code === 2) return isDay ? CloudSun : CloudMoon;
  if (code === 3) return Cloud;
  if (code === 45 || code === 48) return CloudFog;
  if (code >= 51 && code <= 67) return CloudRain;
  if (code >= 71 && code <= 77) return CloudSnow;
  if (code >= 80 && code <= 82) return CloudRain;
  if (code >= 85 && code <= 86) return CloudSnow;
  if (code >= 95) return CloudLightning;
  return Cloud;
}

function readCachedWeather(): WeatherData | null {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data: WeatherData; ts: number };
    if (Date.now() - parsed.ts > WEATHER_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

// جلب الإحداثيات عبر IP — بلا إذن، بلا prompt
async function fetchCoordsByIP(): Promise<{ lat: number; lon: number } | null> {
  try {
    const res = await fetch("https://ipwho.is/", {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const j = await res.json();
    if (!j?.success || typeof j.latitude !== "number") return null;
    return { lat: j.latitude, lon: j.longitude };
  } catch {
    return null;
  }
}

async function fetchWeather(
  lat: number,
  lon: number,
): Promise<WeatherData | null> {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,weather_code,is_day&timezone=auto`;

    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;

    const json = await res.json();
    const c = json?.current;
    if (!c || typeof c.temperature_2m !== "number") return null;

    return {
      tempC: Math.round(c.temperature_2m),
      code: c.weather_code ?? 0,
      isDay: c.is_day === 1,
    };
  } catch {
    return null;
  }
}

// IP أولاً، ثم السقوط إلى إحداثيات سوريا
async function fetchWeatherWithFallback(): Promise<WeatherData | null> {
  const coords = await fetchCoordsByIP();
  if (coords) {
    const w = await fetchWeather(coords.lat, coords.lon);
    if (w) return w;
  }
  return fetchWeather(DEFAULT_LAT, DEFAULT_LON);
}

export function Greeting() {
  const [data, setData] = useState<GreetingData | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    const now = new Date();
    const h = now.getHours();
    const greeting = h < 12 ? "صباح الخير" : "مساء الخير";

    const date = new Intl.DateTimeFormat("ar-u-nu-latn", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(now);

    setData({ greeting, date });

    const cached = readCachedWeather();
    if (cached) setWeather(cached);

    let cancelled = false;
    fetchWeatherWithFallback().then((w) => {
      if (cancelled || !w) return;
      setWeather(w);
      try {
        localStorage.setItem(
          WEATHER_CACHE_KEY,
          JSON.stringify({ data: w, ts: Date.now() }),
        );
      } catch {
        /* تجاهل */
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) {
    return (
      <header className="space-y-1 pt-2">
        <h1 className="text-h1 text-qsolar-text">مرحباً</h1>
        <p className="text-body-sm text-qsolar-text-secondary h-5" />
      </header>
    );
  }

  const WeatherIcon = weather ? weatherIcon(weather.code, weather.isDay) : null;

  return (
    <header className="space-y-1 pt-2">
      <h1 className="text-h1 text-qsolar-text">{data.greeting}</h1>

      <div className="flex items-center gap-2 text-body-sm text-qsolar-text-secondary tabular-nums">
        <span suppressHydrationWarning>{data.date}</span>

        {weather && WeatherIcon && (
          <>
            <span aria-hidden className="opacity-40">
              ·
            </span>
            <span
              className="inline-flex items-center gap-1"
              aria-label={`الطقس ${weather.tempC} درجة`}
            >
              <WeatherIcon size={14} weight="duotone" aria-hidden />
              <span>{weather.tempC}°</span>
            </span>
          </>
        )}
      </div>
    </header>
  );
}
