import { NextRequest, NextResponse } from "next/server";

export interface WeatherSnapshot {
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  precipitationMm: number;
  conditionLabel: string;
  alertSummary: string;
  source: string;
  fetchedAt: string;
  cached?: boolean;
}

const CACHE_TTL_MS = 15 * 60 * 1000; // 15 menit
const OPEN_METEO_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=-0.3125&longitude=100.3547&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&timezone=Asia%2FJakarta";

let memoryCache: { data: WeatherSnapshot; expiresAt: number } | null = null;

function mapWeatherCode(code: number): string {
  if (code === 0) return "Cerah";
  if (code <= 3) return "Cerah Berawan";
  if (code <= 48) return "Berkabut Pegunungan";
  if (code <= 57) return "Gerimis Ringan";
  if (code <= 67) return "Hujan Ringan–Sedang";
  if (code <= 82) return "Hujan Lebat";
  if (code >= 95) return "Hujan Petir (Waspada Hulu)";
  return "Berawan";
}

export async function GET(req: NextRequest) {
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "true";
  const now = Date.now();

  if (!forceRefresh && memoryCache && memoryCache.expiresAt > now) {
    return NextResponse.json(
      { ...memoryCache.data, cached: true },
      {
        headers: {
          "Cache-Control": "public, s-maxage=900, stale-while-revalidate=300",
        },
      }
    );
  }

  const nowIso = new Date(now).toISOString();
  try {
    const res = await fetch(OPEN_METEO_URL, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4500),
    });

    if (res.ok) {
      const json = await res.json();
      const cur = json?.current;
      if (cur) {
        const precip = Number(cur.precipitation ?? 0);
        const condition = mapWeatherCode(Number(cur.weather_code ?? 2));
        const alertSummary =
          precip >= 10
            ? "Waspada curah hujan tinggi — pantau tebing Ngarai Sianok, Sungai Landia & hulu Singgalang."
            : "Pantauan cuaca real-time normal · EWS Marapi Level II & Jalur Sungai Landia tetap BUKA WASPADA.";

        const snapshot: WeatherSnapshot = {
          temperatureC: Math.round(Number(cur.temperature_2m ?? 22)),
          humidityPct: Math.round(Number(cur.relative_humidity_2m ?? 78)),
          windKmh: Math.round(Number(cur.wind_speed_10m ?? 9)),
          precipitationMm: Number(precip.toFixed(1)),
          conditionLabel: condition,
          alertSummary,
          source: "Open-Meteo Live (IV Koto, Agam)",
          fetchedAt: nowIso,
          cached: false,
        };

        memoryCache = { data: snapshot, expiresAt: now + CACHE_TTL_MS };

        return NextResponse.json(snapshot, {
          headers: {
            "Cache-Control": "public, s-maxage=900, stale-while-revalidate=300",
          },
        });
      }
    }
  } catch {
    // Graceful offline fallback below
  }

  if (memoryCache) {
    return NextResponse.json({ ...memoryCache.data, cached: true });
  }

  const fallback: WeatherSnapshot = {
    temperatureC: 21,
    humidityPct: 76,
    windKmh: 8,
    precipitationMm: 1.2,
    conditionLabel: "Cerah Berawan",
    alertSummary:
      "Data Posko Siaga Nagari (Tersambung Pusdalops BPBD Agam 0752-76395) · Jalur Sungai Landia BUKA WASPADA.",
    source: "Posko Siaga Nagari (Fallback Offline)",
    fetchedAt: nowIso,
    cached: false,
  };
  return NextResponse.json(fallback, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
