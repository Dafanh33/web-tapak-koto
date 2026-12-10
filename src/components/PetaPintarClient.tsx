"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Navigation,
  Crosshair,
  Play,
  Pause,
  RotateCcw,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Plus,
  X,
  Bike,
  Car,
  Layers,
  Gauge,
  Clock,
  Route,
  Fuel,
} from "lucide-react";
import type {
  DestinationSeed,
  NagariSeed,
  DisasterStatusSeed,
  UmkmProductSeed,
} from "@/lib/seed-data";
import { HEALTH_FACILITIES_SEED } from "@/lib/seed-data";
import type { MapMarkerPoint, RoutePoint } from "./SmartMapCanvas";
import { haversineKm, formatRupiah } from "@/lib/format";

const SmartMapCanvas = dynamic(() => import("./SmartMapCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[520px] rounded-2xl bg-[#F4F0E8] flex flex-col items-center justify-center text-sm text-[#7F1D1D] font-semibold">
      Memuat Peta Pintar OpenStreetMap IV Koto...
    </div>
  ),
});

const PRESET_ORIGINS = [
  { id: "jam-gadang", label: "Jam Gadang Bukittinggi (Titik Populer)", lat: -0.3052, lng: 100.3692 },
  { id: "kantor-camat", label: "Kantor Camat IV Koto (Balingka)", lat: -0.3595, lng: 100.3522 },
  { id: "padang-lua", label: "Simpang Padang Lua (Jalur Lintas)", lat: -0.3358, lng: 100.3772 },
  { id: "koto-gadang-gate", label: "Gerbang Nagari Koto Gadang", lat: -0.3125, lng: 100.3547 },
];

/**
 * Generates smooth curved road-like interpolated points between waypoints
 * so the simulated vehicle glides naturally along the highland corridors of IV Koto.
 */
function buildInterpolatedRoute(waypoints: RoutePoint[]): [number, number][] {
  if (waypoints.length < 2) return [];
  const path: [number, number][] = [];
  const stepsPerLeg = 36;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    // Subtle road curve control point
    const midLat = (a.lat + b.lat) / 2 + (i % 2 === 0 ? 0.0022 : -0.0018);
    const midLng = (a.lng + b.lng) / 2 + (i % 2 === 0 ? -0.0016 : 0.0021);

    for (let s = 0; s <= stepsPerLeg; s++) {
      if (i > 0 && s === 0) continue;
      const t = s / stepsPerLeg;
      const lat = (1 - t) * (1 - t) * a.lat + 2 * (1 - t) * t * midLat + t * t * b.lat;
      const lng = (1 - t) * (1 - t) * a.lng + 2 * (1 - t) * t * midLng + t * t * b.lng;
      path.push([lat, lng]);
    }
  }
  return path;
}

export function PetaPintarClient({
  destinations,
  nagaris,
  umkmProducts,
  disasterStatuses,
}: {
  destinations: DestinationSeed[];
  nagaris: NagariSeed[];
  umkmProducts: UmkmProductSeed[];
  disasterStatuses: DisasterStatusSeed[];
}) {
  // Layer toggles
  const [visibleLayers, setVisibleLayers] = useState<Record<MapMarkerPoint["layer"], boolean>>({
    wisata: true,
    umkm: true,
    homestay: true,
    evakuasi: true,
    faskes: true,
  });

  // Route planner state
  const [originId, setOriginId] = useState<string>("jam-gadang");
  const [gpsOrigin, setGpsOrigin] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [stopIds, setStopIds] = useState<string[]>([
    destinations[0]?.id || "dest-janjang-koto-gadang",
    destinations[1]?.id || "dest-sentra-perak-sulaman",
  ]);
  const [vehicleType, setVehicleType] = useState<"motor" | "mobil">("motor");

  // Live Tracker simulation state
  const [isSimulating, setIsSimulating] = useState(false);
  const [progressIdx, setProgressIdx] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Construct unified map pins
  const allMarkers = useMemo<MapMarkerPoint[]>(() => {
    const pins: MapMarkerPoint[] = [];

    destinations.forEach((d) => {
      pins.push({
        id: d.id,
        name: d.name,
        layer: d.category === "Homestay & Penginapan" ? "homestay" : "wisata",
        nagariName: d.nagariName,
        subtitle: `${d.category} · Akses ${d.roadAccessStatus}`,
        lat: d.latitude,
        lng: d.longitude,
        href: `/wisata/${d.slug}`,
      });
    });

    // Unique UMKM cluster pins per Nagari
    const seenUmkmNagari = new Set<string>();
    umkmProducts.forEach((p, idx) => {
      const nag = nagaris.find((n) => n.id === p.nagariId);
      if (!nag || seenUmkmNagari.has(p.nagariId)) return;
      seenUmkmNagari.add(p.nagariId);
      pins.push({
        id: `umkm-pin-${p.nagariId}`,
        name: `Sentra UMKM ${p.nagariName.replace("Nagari ", "")}`,
        layer: "umkm",
        nagariName: p.nagariName,
        subtitle: `${p.artisanName} · ${p.name}`,
        lat: nag.latitude + 0.0014 * ((idx % 3) - 1),
        lng: nag.longitude + 0.0018,
        href: `/umkm/${p.slug}`,
      });
    });

    // Evacuation points
    disasterStatuses.forEach((dis) => {
      pins.push({
        id: `evac-${dis.id}`,
        name: `Titik Evakuasi: ${dis.evacuationPoint}`,
        layer: "evakuasi",
        nagariName: dis.nagariName,
        subtitle: `Kapasitas ${dis.evacuationCapacity} jiwa · Status ${dis.alertLevel}`,
        lat: dis.evacuationLat,
        lng: dis.evacuationLng,
        href: "/siaga-bencana",
      });
    });

    // Health facilities
    HEALTH_FACILITIES_SEED.forEach((f) => {
      pins.push({
        id: f.id,
        name: f.name,
        layer: "faskes",
        nagariName: f.nagariName,
        subtitle: `${f.type} · Telp ${f.phone}`,
        lat: f.latitude,
        lng: f.longitude,
        href: "/siaga-bencana",
      });
    });

    return pins;
  }, [destinations, umkmProducts, nagaris, disasterStatuses]);

  // Compute active route waypoints
  const routeWaypoints = useMemo<RoutePoint[]>(() => {
    const start: RoutePoint =
      originId === "gps" && gpsOrigin
        ? { lat: gpsOrigin.lat, lng: gpsOrigin.lng, label: "Lokasi GPS Saya" }
        : (() => {
            const p = PRESET_ORIGINS.find((o) => o.id === originId) || PRESET_ORIGINS[0];
            return { lat: p.lat, lng: p.lng, label: p.label };
          })();

    const stops: RoutePoint[] = stopIds
      .map((id) => destinations.find((d) => d.id === id))
      .filter((d): d is DestinationSeed => Boolean(d))
      .map((d) => ({ lat: d.latitude, lng: d.longitude, label: d.name }));

    return [start, ...stops];
  }, [originId, gpsOrigin, stopIds, destinations]);

  const animatedPath = useMemo(() => buildInterpolatedRoute(routeWaypoints), [routeWaypoints]);

  // Route metrics calculation
  const routeMetrics = useMemo(() => {
    let totalKm = 0;
    for (let i = 0; i < routeWaypoints.length - 1; i++) {
      totalKm += haversineKm(
        routeWaypoints[i].lat,
        routeWaypoints[i].lng,
        routeWaypoints[i + 1].lat,
        routeWaypoints[i + 1].lng
      );
    }
    totalKm = Number(totalKm.toFixed(2));
    const motorMin = Math.max(4, Math.round((totalKm / 34) * 60));
    const mobilMin = Math.max(6, Math.round((totalKm / 26) * 60));
    const bbmCost = Math.round(totalKm * (vehicleType === "motor" ? 850 : 1850));
    const ojekCost = Math.max(10000, Math.round(totalKm * 3500));

    // Check disaster / hazard along selected destinations
    const selectedDests = stopIds
      .map((id) => destinations.find((d) => d.id === id))
      .filter((d): d is DestinationSeed => Boolean(d));
    const alerts = selectedDests
      .map((d) => disasterStatuses.find((s) => s.nagariId === d.nagariId))
      .filter((s): s is DisasterStatusSeed => Boolean(s));

    const hasWaspada = alerts.some((a) => a.alertLevel !== "AMAN");
    const hazardNote = hasWaspada
      ? alerts.find((a) => a.alertLevel !== "AMAN")?.roadNote ||
        "Waspada tikungan tebing & hujan sore di jalur lembah."
      : "Seluruh segmen rute terpantau AMAN, bebas longsor & banjir.";

    return { totalKm, motorMin, mobilMin, bbmCost, ojekCost, hasWaspada, hazardNote };
  }, [routeWaypoints, vehicleType, stopIds, destinations, disasterStatuses]);

  // Simulation loop
  useEffect(() => {
    if (!isSimulating || animatedPath.length < 2) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setProgressIdx((prev) => {
        if (prev >= animatedPath.length - 1) {
          setIsSimulating(false);
          return animatedPath.length - 1;
        }
        return prev + 1;
      });
    }, 140);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSimulating, animatedPath.length]);

  const progressRatio =
    animatedPath.length > 1 ? progressIdx / (animatedPath.length - 1) : 0;
  const remainingKm = Number((routeMetrics.totalKm * (1 - progressRatio)).toFixed(2));
  const activeSpeed = isSimulating
    ? vehicleType === "motor"
      ? 36 + (progressIdx % 5)
      : 28 + (progressIdx % 4)
    : 0;
  const baseEta = vehicleType === "motor" ? routeMetrics.motorMin : routeMetrics.mobilMin;
  const remainingMin = Math.max(0, Math.ceil(baseEta * (1 - progressRatio)));
  const vehiclePos =
    animatedPath.length > 0 && (isSimulating || progressIdx > 0)
      ? animatedPath[Math.min(progressIdx, animatedPath.length - 1)]
      : null;

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus("Browser tidak mendukung GPS. Menggunakan titik Jam Gadang.");
      return;
    }
    setGpsLoading(true);
    setGpsStatus("Mendeteksi koordinat GPS...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsOrigin({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setOriginId("gps");
        setGpsLoading(false);
        setGpsStatus("Lokasi GPS berhasil dikunci!");
      },
      () => {
        // Fallback to Koto Gadang entrance when permission denied
        setGpsOrigin({ lat: -0.3095, lng: 100.3625 });
        setOriginId("gps");
        setGpsLoading(false);
        setGpsStatus("Izin GPS ditolak; simulasi GPS diarahkan ke Pintu Masuk Ngarai Sianok.");
      },
      { timeout: 6000 }
    );
  };

  const addStop = () => {
    if (stopIds.length >= 3) return;
    const nextDest = destinations.find((d) => !stopIds.includes(d.id)) || destinations[0];
    if (nextDest) {
      setStopIds([...stopIds, nextDest.id]);
      setProgressIdx(0);
      setIsSimulating(false);
    }
  };

  const removeStop = (idx: number) => {
    if (stopIds.length <= 1) return;
    setStopIds(stopIds.filter((_, i) => i !== idx));
    setProgressIdx(0);
    setIsSimulating(false);
  };

  const googleMapsUrl = useMemo(() => {
    if (routeWaypoints.length < 2) return "https://www.google.com/maps";
    const origin = `${routeWaypoints[0].lat},${routeWaypoints[0].lng}`;
    const dest = `${routeWaypoints[routeWaypoints.length - 1].lat},${
      routeWaypoints[routeWaypoints.length - 1].lng
    }`;
    const mids = routeWaypoints
      .slice(1, -1)
      .map((w) => `${w.lat},${w.lng}`)
      .join("|");
    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}${
      mids ? `&waypoints=${encodeURIComponent(mids)}` : ""
    }&travelmode=${vehicleType === "motor" ? "two-wheeler" : "driving"}`;
  }, [routeWaypoints, vehicleType]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#7F1D1D]">
            Live Map Tracer & Navigasi Cerdas
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
            Peta Pintar Kecamatan IV Koto
          </h1>
          <p className="text-sm text-[#1C1917]/70 mt-1">
            Eksplorasi 5 layer spasial, rencanakan rute multi-stop hingga 3 tujuan, dan pantau simulasi Live Tracker lengkap dengan status keamanan jalur.
          </p>
        </div>

        {/* Layer Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#1C1917]/60 inline-flex items-center gap-1 mr-1">
            <Layers className="w-3.5 h-3.5" /> Layer:
          </span>
          {(
            [
              { key: "wisata", label: "Wisata", color: "bg-[#7F1D1D]" },
              { key: "umkm", label: "Sentra UMKM", color: "bg-[#D97706]" },
              { key: "homestay", label: "Homestay", color: "bg-purple-700" },
              { key: "evakuasi", label: "Titik Evakuasi", color: "bg-[#14532D]" },
              { key: "faskes", label: "Puskesmas", color: "bg-[#DC2626]" },
            ] as const
          ).map((layer) => {
            const on = visibleLayers[layer.key];
            return (
              <button
                key={layer.key}
                type="button"
                onClick={() =>
                  setVisibleLayers((prev) => ({ ...prev, [layer.key]: !prev[layer.key] }))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  on
                    ? "bg-[#1C1917] text-white border-[#1C1917]"
                    : "bg-white text-[#1C1917]/55 border-[#1C1917]/15"
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${layer.color}`} />
                {layer.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Control Panel (Grab/Gojek style planner) */}
        <div className="lg:col-span-4 min-w-0 overflow-hidden rounded-3xl bg-white border border-[#D97706]/30 shadow-xl p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4 min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-bold text-[#7F1D1D] flex items-center gap-2">
                <Navigation className="w-5 h-5 text-[#D97706]" />
                Live Route Tracer
              </h2>
              {/* Vehicle Mode Toggle */}
              <div className="inline-flex rounded-xl bg-[#F4F0E8] p-1 border border-[#1C1917]/10">
                <button
                  type="button"
                  onClick={() => setVehicleType("motor")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    vehicleType === "motor"
                      ? "bg-[#7F1D1D] text-white"
                      : "text-[#1C1917]/70"
                  }`}
                >
                  <Bike className="w-3.5 h-3.5" /> Motor
                </button>
                <button
                  type="button"
                  onClick={() => setVehicleType("mobil")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${
                    vehicleType === "mobil"
                      ? "bg-[#7F1D1D] text-white"
                      : "text-[#1C1917]/70"
                  }`}
                >
                  <Car className="w-3.5 h-3.5" /> Mobil
                </button>
              </div>
            </div>

            {/* Origin Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[#14532D]">
                  Titik Awal (A)
                </label>
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  disabled={gpsLoading}
                  className="text-xs font-bold text-[#7F1D1D] hover:text-[#D97706] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  {gpsLoading ? "Mendeteksi..." : "Gunakan Lokasi GPS Saya"}
                </button>
              </div>
              <select
                value={originId}
                onChange={(e) => {
                  setOriginId(e.target.value);
                  setProgressIdx(0);
                  setIsSimulating(false);
                }}
                className="w-full min-w-0 truncate pl-3.5 pr-8 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#14532D]/30 text-sm font-medium focus:outline-none focus:border-[#7F1D1D]"
              >
                {gpsOrigin && <option value="gps">📍 Lokasi GPS Saya Saat Ini</option>}
                {PRESET_ORIGINS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
              {gpsStatus && <p className="text-[11px] text-[#14532D] font-medium">{gpsStatus}</p>}
            </div>

            {/* Multi-Stop Destinations (Up to 3) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[#7F1D1D]">
                  Titik Tujuan Multi-Stop ({stopIds.length}/3)
                </label>
                {stopIds.length < 3 && (
                  <button
                    type="button"
                    onClick={addStop}
                    className="text-xs font-bold text-[#14532D] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Tujuan
                  </button>
                )}
              </div>

              {stopIds.map((sid, idx) => (
                <div key={idx} className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#7F1D1D] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <select
                    value={sid}
                    onChange={(e) => {
                      const next = [...stopIds];
                      next[idx] = e.target.value;
                      setStopIds(next);
                      setProgressIdx(0);
                      setIsSimulating(false);
                    }}
                    className="w-full min-w-0 flex-1 truncate pl-3 pr-8 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#7F1D1D]"
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.nagariName.replace("Nagari ", "")})
                      </option>
                    ))}
                  </select>
                  {stopIds.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeStop(idx)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                      aria-label="Hapus Tujuan"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Route Calculation Cards */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#1C1917]/10">
                <p className="text-[11px] text-[#1C1917]/60 flex items-center gap-1">
                  <Route className="w-3.5 h-3.5 text-[#7F1D1D]" /> Jarak Tempuh
                </p>
                <p className="font-editorial text-xl font-bold text-[#1C1917] mt-0.5">
                  {routeMetrics.totalKm} km
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#1C1917]/10">
                <p className="text-[11px] text-[#1C1917]/60 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#D97706]" /> Motor vs Mobil
                </p>
                <p className="text-sm font-bold text-[#1C1917] mt-1">
                  {routeMetrics.motorMin} mnt / {routeMetrics.mobilMin} mnt
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#1C1917]/10 col-span-2 flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-[#1C1917]/60 flex items-center gap-1">
                    <Fuel className="w-3.5 h-3.5 text-[#14532D]" /> Est. Biaya BBM / Ojek Lokal
                  </p>
                  <p className="text-sm font-bold text-[#7F1D1D] mt-0.5">
                    BBM {formatRupiah(routeMetrics.bbmCost)} · Ojek Lokal ±
                    {formatRupiah(routeMetrics.ojekCost)}
                  </p>
                </div>
              </div>
            </div>

            {/* Safety Corridor Status */}
            <div
              className={`p-3.5 rounded-2xl border text-xs space-y-1 ${
                routeMetrics.hasWaspada
                  ? "bg-amber-50 border-amber-300 text-amber-950"
                  : "bg-emerald-50 border-emerald-300 text-emerald-950"
              }`}
            >
              <div className="font-bold flex items-center gap-1.5">
                {routeMetrics.hasWaspada ? (
                  <>
                    <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                    Status Jalur: BUKA WASPADA (Pantau Tebing)
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-[#14532D]" />
                    Status Jalur: AMAN (Bebas Longsor & Banjir)
                  </>
                )}
              </div>
              <p className="opacity-85 leading-relaxed">{routeMetrics.hazardNote}</p>
            </div>
          </div>

          {/* Tracker Controls */}
          <div className="space-y-2.5 pt-2 border-t border-[#1C1917]/10">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (progressIdx >= animatedPath.length - 1) setProgressIdx(0);
                  setIsSimulating((v) => !v);
                }}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 text-white shadow-md transition-all cursor-pointer ${
                  isSimulating
                    ? "bg-[#D97706] hover:bg-[#B45309]"
                    : "bg-[#14532D] hover:bg-[#166534]"
                }`}
              >
                {isSimulating ? (
                  <>
                    <Pause className="w-4 h-4" /> Jeda Simulasi
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" /> Mulai Simulasi Live Tracker
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSimulating(false);
                  setProgressIdx(0);
                }}
                className="px-3.5 py-3 rounded-xl border border-[#1C1917]/15 hover:bg-[#F4F0E8] text-[#1C1917] cursor-pointer"
                title="Reset Simulasi"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-xl bg-[#7F1D1D]/10 hover:bg-[#7F1D1D] text-[#7F1D1D] hover:text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Buka Rute Multi-Stop di Google Maps
            </a>
          </div>
        </div>

        {/* Right Fullscreen Interactive Map + Live Telemetry HUD */}
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-[#1C1917]/15 shadow-xl min-h-[560px] bg-[#F4F0E8]">
          <SmartMapCanvas
            markers={allMarkers}
            visibleLayers={visibleLayers}
            routeWaypoints={routeWaypoints}
            animatedPath={animatedPath}
            vehiclePos={vehiclePos}
            vehicleType={vehicleType}
            isSimulating={isSimulating}
          />

          {/* Live Telemetry HUD Overlay */}
          {(isSimulating || progressIdx > 0) && (
            <div className="absolute top-4 left-4 right-4 sm:right-auto sm:w-[370px] z-[400] rounded-2xl bg-[#1C1917]/92 backdrop-blur-md text-[#FAF9F6] border border-[#D97706]/50 p-4 shadow-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  Live Telemetry Tracker
                </div>
                <span className="text-[11px] font-bold bg-white/10 px-2 py-0.5 rounded-full">
                  {Math.round(progressRatio * 100)}% Selesai
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#D97706] to-emerald-400 transition-all duration-150"
                  style={{ width: `${Math.round(progressRatio * 100)}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-white/10">
                  <Gauge className="w-3.5 h-3.5 text-[#F59E0B] mx-auto mb-0.5" />
                  <p className="text-sm font-bold">{activeSpeed} km/j</p>
                  <p className="text-[10px] text-white/65">Kecepatan</p>
                </div>
                <div className="p-2 rounded-xl bg-white/10">
                  <Route className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-0.5" />
                  <p className="text-sm font-bold">{remainingKm} km</p>
                  <p className="text-[10px] text-white/65">Sisa Jarak</p>
                </div>
                <div className="p-2 rounded-xl bg-white/10">
                  <Clock className="w-3.5 h-3.5 text-sky-300 mx-auto mb-0.5" />
                  <p className="text-sm font-bold">{remainingMin} mnt</p>
                  <p className="text-[10px] text-white/65">Est. Tiba</p>
                </div>
              </div>

              <div className="text-[11px] px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F59E0B]" />
                <span>
                  {progressRatio > 0.95
                    ? "Anda telah tiba di destinasi terakhir! Selamat menikmati pesona IV Koto."
                    : routeMetrics.hasWaspada
                    ? "Peringatan depan: Tikungan menurun & tebing Ngarai Sianok — kurangi kecepatan."
                    : "Jalur depan terpantau aman & kering. Selamat berkendara!"}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
