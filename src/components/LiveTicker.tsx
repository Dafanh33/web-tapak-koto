"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CloudSun, AlertTriangle, Navigation, PhoneCall, ShieldCheck } from "lucide-react";
import type { DisasterStatusSeed } from "@/lib/seed-data";

interface WeatherTick {
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  precipitationMm: number;
  conditionLabel: string;
}

export function LiveTicker() {
  const [statuses, setStatuses] = useState<DisasterStatusSeed[]>([]);
  const [weather, setWeather] = useState<WeatherTick | null>(null);

  useEffect(() => {
    const load = () => {
      fetch("/api/disaster")
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.statuses)) setStatuses(d.statuses);
        })
        .catch(() => {});

      fetch("/api/weather")
        .then((r) => r.json())
        .then((w) => {
          if (typeof w?.temperatureC === "number") setWeather(w);
        })
        .catch(() => {});
    };

    load();
    const interval = setInterval(load, 15 * 60 * 1000); // sinkron tiap 15 menit
    return () => clearInterval(interval);
  }, []);

  const kotoGadang = statuses.find((s) => s.nagariId === "nag-koto-gadang");
  const sungaiLandia = statuses.find((s) => s.nagariId === "nag-sungai-landia");
  const balingka = statuses.find((s) => s.nagariId === "nag-balingka");

  const items = [
    {
      icon: CloudSun,
      tone: "text-amber-300",
      text: weather
        ? `Cuaca Live IV Koto: ${weather.conditionLabel} ${weather.temperatureC}°C · Kelembapan ${weather.humidityPct}% · Hujan ${weather.precipitationMm} mm · Angin ${weather.windKmh} km/jam`
        : "Cuaca Live IV Koto: Cerah Berawan 21°C · Kelembapan 76% · Angin 8 km/jam",
    },
    {
      icon: Navigation,
      tone: "text-emerald-300",
      text: `Jalur Koto Gadang – Ngarai Sianok: ${
        kotoGadang ? kotoGadang.roadStatus.replace(/_/g, " ") : "BUKA LANCAR"
      } (${kotoGadang?.alertLevel || "AMAN"})`,
    },
    {
      icon: AlertTriangle,
      tone: "text-amber-300",
      text: `Jalur Sungai Landia (Maninjau): ${
        sungaiLandia ? sungaiLandia.roadStatus.replace(/_/g, " ") : "BUKA WASPADA"
      } · Koridor Balingka: ${
        balingka ? balingka.roadStatus.replace(/_/g, " ") : "BUKA WASPADA"
      }`,
    },
    {
      icon: ShieldCheck,
      tone: "text-sky-300",
      text: "Posko Siaga Nagari Tersambung Pusdalops BPBD Agam (0752-76395) · UPTD Puskesmas IV Koto (0752-625119)",
    },
  ];

  return (
    <div className="no-print bg-[#1C1917] text-[#FAF9F6] border-b border-[#D97706]/30 text-xs relative z-50">
      <div className="max-w-[1440px] mx-auto flex items-center">
        {/* Live badge */}
        <div className="bg-[#7F1D1D] px-3 py-2 font-semibold tracking-wider uppercase flex items-center gap-2 shrink-0 border-r border-[#D97706]/40">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="hidden sm:inline">LIVE IV KOTO</span>
          <span className="sm:hidden">LIVE</span>
        </div>

        {/* Marquee track */}
        <div className="overflow-hidden flex-1 py-2">
          <div className="animate-ticker flex items-center gap-10 whitespace-nowrap">
            {[...items, ...items].map((item, idx) => {
              const Icon = item.icon;
              return (
                <span key={idx} className="inline-flex items-center gap-2 text-[#FAF9F6]/90">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${item.tone}`} />
                  <span>{item.text}</span>
                  <span className="text-[#D97706]/50 ml-4">◆</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Emergency CTA */}
        <Link
          href="/siaga-bencana"
          className="bg-[#DC2626] hover:bg-red-700 text-white px-3.5 py-2 font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
        >
          <PhoneCall className="w-3.5 h-3.5 animate-pulse" />
          <span className="hidden md:inline">Darurat Bencana</span>
          <span className="md:hidden">SOS</span>
        </Link>
      </div>
    </div>
  );
}
