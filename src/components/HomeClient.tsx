"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Sparkles,
  Search,
  Users,
  Calendar,
  Wallet,
  MapPin,
  Store,
  ShieldAlert,
  ArrowRight,
  Star,
  CheckCircle2,
  Mountain,
  Compass,
  ShoppingBag,
  Copy,
  Check,
  Award,
  TrendingUp,
  ExternalLink,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type {
  NagariSeed,
  DestinationSeed,
  UmkmProductSeed,
  DisasterStatusSeed,
} from "@/lib/seed-data";
import { NATIONAL_FIGURES_KOTO_GADANG } from "@/lib/seed-data";
import { SongketDivider, SongketCornerAccent } from "./MinangOrnaments";
import { formatRupiah, formatNumber } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { useHeroMedia } from "@/context/HeroMediaContext";

const PLANNER_CATEGORIES = [
  "Semua",
  "Wisata Alam",
  "Kerajinan & Budaya",
  "Kuliner Legendaris",
  "Homestay & Penginapan",
  "Paket Eduwisata",
] as const;

const IMPACT_CHART_DATA = [
  { bulan: "Feb", umkmJuta: 68, wisatawan: 1850 },
  { bulan: "Mar", umkmJuta: 84, wisatawan: 2340 },
  { bulan: "Apr", umkmJuta: 112, wisatawan: 3120 },
  { bulan: "Mei", umkmJuta: 145, wisatawan: 4050 },
  { bulan: "Jun", umkmJuta: 186, wisatawan: 5280 },
  { bulan: "Jul", umkmJuta: 234, wisatawan: 6490 },
];

interface GeneratedPlan {
  destinations: DestinationSeed[];
  umkmPicks: UmkmProductSeed[];
  homestayCost: number;
  culinaryCost: number;
  transportCost: number;
  ticketCost: number;
  umkmCost: number;
  totalCost: number;
  remaining: number;
  travelers: number;
  days: number;
  budget: number;
}

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let started = false;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          const duration = 1200;
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(Math.round(target * eased));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {formatNumber(val)}
      {suffix}
    </span>
  );
}

export function HomeClient({
  nagaris,
  destinations,
  umkmProducts,
  disasterStatuses,
}: {
  nagaris: NagariSeed[];
  destinations: DestinationSeed[];
  umkmProducts: UmkmProductSeed[];
  disasterStatuses: DisasterStatusSeed[];
}) {
  const { addToCart } = useCart();
  const { isPaused, isMuted } = useHeroMedia();

  // Hero Video & Controls state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoMissing, setVideoMissing] = useState(false);

  // Smart AI Trip Planner state
  const [activeCategory, setActiveCategory] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [days, setDays] = useState(1);
  const [budget, setBudget] = useState(350000);
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlan | null>(null);
  const [copiedPlan, setCopiedPlan] = useState(false);

  // 7 Nagari Explorer state
  const [selectedNagariId, setSelectedNagariId] = useState(nagaris[0]?.id || "nag-koto-gadang");

  const selectedNagari = useMemo(
    () => nagaris.find((n) => n.id === selectedNagariId) || nagaris[0],
    [nagaris, selectedNagariId]
  );

  const selectedDisaster = useMemo(
    () => disasterStatuses.find((d) => d.nagariId === selectedNagari?.id),
    [disasterStatuses, selectedNagari]
  );

  useEffect(() => {
    if (!videoRef.current || videoMissing) return;
    videoRef.current.muted = isMuted;
    if (isPaused) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(() => {});
    }
  }, [isPaused, isMuted, videoMissing]);

  // Smart AI Trip Planner Algorithm
  const handleGeneratePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const safeBudget = Math.max(50000, Number(budget) || 150000);
    const safeTravelers = Math.max(1, Number(travelers) || 1);
    const safeDays = Math.min(3, Math.max(1, Number(days) || 1));

    const q = searchQuery.trim().toLowerCase();
    let pool = destinations.filter((d) => {
      const matchCat = activeCategory === "Semua" || d.category === activeCategory;
      const matchQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.nagariName.toLowerCase().includes(q) ||
        d.shortDesc.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
    if (pool.length < 2) {
      pool = destinations;
    }

    const desiredDestCount = Math.min(pool.length, safeDays * 2 + 1);
    const pickedDests = pool.slice(0, desiredDestCount);

    const ticketCost = pickedDests.reduce(
      (sum, d) => sum + d.ticketPrice * safeTravelers,
      0
    );
    const nights = Math.max(0, safeDays - 1);
    const roomsNeeded = Math.ceil(safeTravelers / 2);
    const homestayCost = nights > 0 ? nights * roomsNeeded * 220000 : 0;
    const culinaryCost = Math.min(
      Math.round(safeBudget * 0.3),
      safeTravelers * safeDays * 40000
    );
    const transportCost = safeDays * 35000;

    let running = ticketCost + homestayCost + culinaryCost + transportCost;
    const umkmBudget = Math.max(0, safeBudget - running);
    const sortedUmkm = [...umkmProducts].sort((a, b) => a.price - b.price);
    const umkmPicks: UmkmProductSeed[] = [];
    let umkmCost = 0;

    for (const item of sortedUmkm) {
      if (umkmPicks.length >= 3) break;
      if (umkmCost + item.price <= umkmBudget) {
        umkmPicks.push(item);
        umkmCost += item.price;
      }
    }
    if (umkmPicks.length === 0 && sortedUmkm[0] && safeBudget >= 100000) {
      umkmPicks.push(sortedUmkm[0]);
      umkmCost = sortedUmkm[0].price;
    }

    running += umkmCost;

    setGeneratedPlan({
      destinations: pickedDests,
      umkmPicks,
      homestayCost,
      culinaryCost,
      transportCost,
      ticketCost,
      umkmCost,
      totalCost: running,
      remaining: safeBudget - running,
      travelers: safeTravelers,
      days: safeDays,
      budget: safeBudget,
    });
  };

  const handleCopyPlan = () => {
    if (!generatedPlan) return;
    const text = [
      `RENCANA WISATA AI TAPAK KOTO (IV KOTO, AGAM)`,
      `Durasi: ${generatedPlan.days} Hari | Wisatawan: ${generatedPlan.travelers} Orang | Budget: ${formatRupiah(generatedPlan.budget)}`,
      ``,
      `DESTINASI REKOMENDASI:`,
      ...generatedPlan.destinations.map(
        (d, i) => `${i + 1}. ${d.name} (${d.nagariName}) — Tiket ${formatRupiah(d.ticketPrice)}/org`
      ),
      ``,
      `REKOMENDASI BELANJA UMKM NAGARI:`,
      ...generatedPlan.umkmPicks.map(
        (p) => `• ${p.name} (${p.nagariName}) — ${formatRupiah(p.price)}`
      ),
      ``,
      `RINCIAN ESTIMASI BIAYA:`,
      `• Tiket Wisata: ${formatRupiah(generatedPlan.ticketCost)}`,
      generatedPlan.homestayCost > 0
        ? `• Homestay Nagari (${generatedPlan.days - 1} malam): ${formatRupiah(generatedPlan.homestayCost)}`
        : null,
      `• Kuliner Khas IV Koto: ${formatRupiah(generatedPlan.culinaryCost)}`,
      `• Transport Lokal/BBM: ${formatRupiah(generatedPlan.transportCost)}`,
      `• Oleh-Oleh UMKM: ${formatRupiah(generatedPlan.umkmCost)}`,
      `TOTAL ESTIMASI: ${formatRupiah(generatedPlan.totalCost)}`,
    ]
      .filter(Boolean)
      .join("\n");

    navigator.clipboard.writeText(text).then(() => {
      setCopiedPlan(true);
      setTimeout(() => setCopiedPlan(false), 2500);
    });
  };

  return (
    <div className="bg-[#FAF9F6]">
      {/* =======================================================
          1. HERO VIDEO BACKGROUND & EDITORIAL HEADLINE
         ======================================================= */}
      <section className="relative min-h-[86vh] flex flex-col justify-between overflow-hidden bg-[#1C1917]">
        {/* Background Media Layer */}
        <div className="absolute inset-0 z-0">
          {/* High-res static fallback poster always underneath */}
          <img
            src="/images/hero-ngarai.jpg"
            alt="Panorama Ngarai Sianok dan Janjang Koto Gadang"
            className="object-cover w-full h-full scale-[1.01]"
          />

          {/* Local HTML5 Video (primary when public/videos/hero-ivkoto.mp4 exists) */}
          {!videoMissing && (
            <video
              ref={videoRef}
              autoPlay
              muted={isMuted}
              loop
              playsInline
              poster="/images/hero-ngarai.jpg"
              onError={() => setVideoMissing(true)}
              className={`absolute inset-0 object-cover w-full h-full transition-opacity duration-700 ${
                isPaused ? "opacity-40" : "opacity-100"
              }`}
            >
              <source src="/videos/hero-ivkoto.mp4" type="video/mp4" />
            </video>
          )}

          {/* Automatic YouTube fallback (ESP8CH4Lfmg) when local mp4 is not yet placed and not in Mode Hemat Kuota */}
          {videoMissing && !isPaused && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-85">
              <iframe
                title="Video Panorama Kecamatan IV Koto Agam"
                src={`https://www.youtube-nocookie.com/embed/ESP8CH4Lfmg?autoplay=1&mute=${
                  isMuted ? 1 : 0
                }&loop=1&playlist=ESP8CH4Lfmg&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1`}
                allow="autoplay; encrypted-media"
                className="w-[140%] h-[140%] -translate-x-[14%] -translate-y-[14%] object-cover border-0"
              />
            </div>
          )}

          {/* Editorial Cinematic Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#1C1917]/75 via-[#1C1917]/45 to-[#1C1917]/90" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#7F1D1D]/55 via-transparent to-[#14532D]/40" />
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-14 pb-10 flex-1 flex flex-col justify-center">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F6]/12 backdrop-blur-md border border-[#F59E0B]/45 text-[#FAF9F6] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
              KKN-PPM Universitas Gadjah Mada · Periode II 2027 · Kecamatan IV Koto, Agam
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold text-[#FAF9F6] leading-[1.1] tracking-tight drop-shadow-sm">
              Menjejak Marwah <span className="text-[#F59E0B]">Tujuh Nagari</span>, Membangun IV Koto Tangguh & Mandiri
            </h1>

            <p className="text-base sm:text-lg text-[#FAF9F6]/85 leading-relaxed max-w-2xl font-normal">
              Optimalisasi Potensi Nagari dan Rehabilitasi Pascabencana Melalui Integrasi Pariwisata Berbasis Digital Serta Pemberdayaan UMKM yang Mandiri dan Berkelanjutan.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/peta-pintar"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm shadow-lg transition-all"
              >
                <MapPin className="w-4 h-4" />
                Buka Peta Pintar & Live Tracker
              </Link>
              <Link
                href="/wisata"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white border border-white/25 font-semibold text-sm transition-all"
              >
                <Compass className="w-4 h-4" />
                Jelajahi 8 Destinasi & E-Ticket
              </Link>
              <Link
                href="/umkm"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#14532D]/85 hover:bg-[#14532D] text-white border border-emerald-400/30 font-semibold text-sm transition-all"
              >
                <Store className="w-4 h-4" />
                Belanja UMKM Nagari
              </Link>
            </div>
          </div>
        </div>

        {/* =======================================================
            SMART AI TRIP PLANNER BAR (DOCKED AT HERO BOTTOM)
           ======================================================= */}
        <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-8">
          <div className="rounded-3xl bg-[#FAF9F6]/97 backdrop-blur-xl border border-[#D97706]/40 shadow-2xl p-4 sm:p-6">
            {/* Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-[#1C1917]/10">
              {PLANNER_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    activeCategory === cat
                      ? "bg-[#7F1D1D] text-white shadow-xs"
                      : "bg-[#F4F0E8] text-[#1C1917]/75 hover:text-[#7F1D1D]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Planner Inputs */}
            <form
              onSubmit={handleGeneratePlan}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-4 items-end"
            >
              <div className="lg:col-span-3">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C1917]/60 block mb-1">
                  Cari Destinasi / Minat
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-[#7F1D1D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Janjang, Perak, Kopi, Sianok..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm focus:outline-none focus:border-[#7F1D1D]"
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C1917]/60 block mb-1">
                  Wisatawan
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-[#7F1D1D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={travelers}
                    onChange={(e) => setTravelers(Number(e.target.value))}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm font-semibold focus:outline-none focus:border-[#7F1D1D]"
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C1917]/60 block mb-1">
                  Durasi Hari
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#7F1D1D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm font-semibold focus:outline-none focus:border-[#7F1D1D]"
                  >
                    <option value={1}>1 Hari (One Day)</option>
                    <option value={2}>2 Hari 1 Malam</option>
                    <option value={3}>3 Hari 2 Malam</option>
                  </select>
                </div>
              </div>

              <div className="lg:col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C1917]/60 block mb-1">
                  Budget Total (Rp)
                </label>
                <div className="relative">
                  <Wallet className="w-4 h-4 text-[#D97706] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={50000}
                    step={25000}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm font-bold text-[#7F1D1D] focus:outline-none focus:border-[#7F1D1D]"
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#7F1D1D] to-[#991B1B] hover:from-[#5C1313] hover:to-[#7F1D1D] text-white font-bold text-sm shadow-md inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                  Buat Rencana AI Otomatis
                </button>
              </div>
            </form>

            {/* AI Generated Budget Plan Result */}
            {generatedPlan && (
              <div className="mt-5 pt-5 border-t border-dashed border-[#D97706]/40 animate-in fade-in duration-300">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14532D] uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                      Rekomendasi Rencana AI Tapak Koto · {generatedPlan.days} Hari ·{" "}
                      {generatedPlan.travelers} Orang
                    </div>
                    <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                      Kombinasi Wisata, Kuliner & UMKM Sesuai Budget{" "}
                      <span className="text-[#7F1D1D]">
                        {formatRupiah(generatedPlan.budget)}
                      </span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyPlan}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
                    >
                      {copiedPlan ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Tersalin!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Salin ke WhatsApp
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGeneratedPlan(null)}
                      className="px-3 py-2 rounded-xl border border-[#1C1917]/15 text-xs font-semibold hover:bg-black/5 cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Destinations */}
                  <div className="rounded-2xl bg-white border border-[#1C1917]/10 p-4 space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#7F1D1D]">
                      1. Destinasi & Aktivitas ({generatedPlan.destinations.length})
                    </p>
                    {generatedPlan.destinations.map((d, idx) => (
                      <Link
                        key={d.id}
                        href={`/wisata/${d.slug}`}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#F4F0E8] transition-colors"
                      >
                        <span className="w-6 h-6 rounded-full bg-[#7F1D1D] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#1C1917] truncate">{d.name}</p>
                          <p className="text-[11px] text-[#1C1917]/60">
                            {d.nagariName} · Tiket {formatRupiah(d.ticketPrice)}/org
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {/* UMKM Picks */}
                  <div className="rounded-2xl bg-white border border-[#1C1917]/10 p-4 space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#14532D]">
                      2. Rekomendasi Oleh-Oleh UMKM
                    </p>
                    {generatedPlan.umkmPicks.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/5"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/umkm/${p.slug}`}
                            className="text-xs font-bold text-[#1C1917] hover:text-[#7F1D1D] line-clamp-1"
                          >
                            {p.name}
                          </Link>
                          <p className="text-[11px] text-[#7F1D1D] font-semibold">
                            {formatRupiah(p.price)} · {p.nagariName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(p, 1)}
                          className="shrink-0 p-1.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white cursor-pointer"
                          title="Masukkan Keranjang"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Budget Breakdown */}
                  <div className="rounded-2xl bg-[#1C1917] text-[#FAF9F6] p-4 flex flex-col justify-between space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#F59E0B]">
                      3. Rincian Estimasi Biaya
                    </p>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-white/70">Tiket Wisata ({generatedPlan.travelers} org)</span>
                        <span className="font-semibold">{formatRupiah(generatedPlan.ticketCost)}</span>
                      </div>
                      {generatedPlan.homestayCost > 0 && (
                        <div className="flex justify-between">
                          <span className="text-white/70">Homestay Nagari</span>
                          <span className="font-semibold">
                            {formatRupiah(generatedPlan.homestayCost)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-white/70">Kuliner Khas IV Koto</span>
                        <span className="font-semibold">{formatRupiah(generatedPlan.culinaryCost)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/70">BBM / Ojek Lokal</span>
                        <span className="font-semibold">{formatRupiah(generatedPlan.transportCost)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/70">Belanja UMKM Nagari</span>
                        <span className="font-semibold">{formatRupiah(generatedPlan.umkmCost)}</span>
                      </div>
                    </div>
                    <div className="pt-2.5 border-t border-white/15">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-white/75">Total Estimasi</span>
                        <span className="font-editorial text-xl font-bold text-[#F59E0B]">
                          {formatRupiah(generatedPlan.totalCost)}
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-300 mt-0.5">
                        {generatedPlan.remaining >= 0
                          ? `Hemat ${formatRupiah(generatedPlan.remaining)} dari budget Anda!`
                          : `Selisih +${formatRupiah(Math.abs(generatedPlan.remaining))} (dapat kurangi jumlah oleh-oleh)`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <SongketDivider />

      {/* =======================================================
          2. SHOWCASE 7 NAGARI INTERACTIVE EXPLORER
         ======================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 songket-bg-subtle rounded-3xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#7F1D1D]">
              Interactive Nagari Explorer
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
              Mengenal 7 Nagari Kecamatan IV Koto
            </h2>
            <p className="text-sm sm:text-base text-[#1C1917]/70 mt-2">
              Klik masing-masing nagari untuk melihat komoditas unggulan, jumlah UMKM aktif, profil wilayah, serta indeks kerawanan bencana & titik evakuasi.
            </p>
          </div>
          <Link
            href="/peta-pintar"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#7F1D1D] hover:text-[#D97706] transition-colors"
          >
            Lihat Sebaran di Peta Pintar <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 7 Nagari Selector Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 mb-8">
          {nagaris.map((nag) => {
            const active = nag.id === selectedNagari?.id;
            const riskDot =
              nag.disasterRisk === "Tinggi"
                ? "bg-[#DC2626]"
                : nag.disasterRisk === "Sedang"
                ? "bg-[#D97706]"
                : "bg-[#14532D]";
            return (
              <button
                key={nag.id}
                type="button"
                onClick={() => setSelectedNagariId(nag.id)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? "bg-[#7F1D1D] text-white border-[#7F1D1D] shadow-lg -translate-y-0.5"
                    : "bg-white hover:bg-[#F4F0E8] text-[#1C1917] border-[#1C1917]/10"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`w-2 h-2 rounded-full ${active ? "bg-[#F59E0B]" : riskDot}`} />
                  <span
                    className={`text-[10px] font-bold ${
                      active ? "text-amber-200" : "text-[#1C1917]/50"
                    }`}
                  >
                    {nag.umkmCount} UMKM
                  </span>
                </div>
                <p className="font-bold text-xs leading-snug">
                  {nag.name.replace("Nagari ", "")}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Nagari Showcase Card */}
        {selectedNagari && (
          <div className="relative rounded-3xl bg-white border border-[#D97706]/30 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <SongketCornerAccent className="absolute top-0 right-0 z-10" />
            <div className="lg:col-span-5 relative min-h-[280px]">
              <img
                src={selectedNagari.imageUrl}
                alt={selectedNagari.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D97706] text-[11px] font-bold mb-1.5">
                  <Mountain className="w-3 h-3" />{" "}
                  {selectedNagari.elevationRange || `${selectedNagari.elevation} mdpl`} ·{" "}
                  {selectedNagari.areaKm2} km²
                </span>
                <h3 className="font-editorial text-2xl font-bold">{selectedNagari.name}</h3>
                <p className="text-xs text-white/85">{selectedNagari.tagline}</p>
              </div>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${
                      selectedNagari.disasterRisk === "Tinggi"
                        ? "bg-red-100 text-[#DC2626]"
                        : selectedNagari.disasterRisk === "Sedang"
                        ? "bg-amber-100 text-[#92400E]"
                        : "bg-emerald-100 text-[#14532D]"
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Kerawanan Bencana: {selectedNagari.disasterRisk}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F4F0E8] text-[#1C1917]">
                    Jalur: {selectedDisaster?.roadStatus.replace("_", " ") || selectedNagari.roadStatus}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-[#1C1917]/80 leading-relaxed">
                  {selectedNagari.description}
                </p>

                {/* Metrics Grid */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#1C1917]/10">
                    <p className="text-[11px] text-[#1C1917]/60 font-medium">Penduduk</p>
                    <p className="font-editorial text-xl font-bold text-[#7F1D1D]">
                      {formatNumber(selectedNagari.population)}
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#1C1917]/10">
                    <p className="text-[11px] text-[#1C1917]/60 font-medium">UMKM Terdata</p>
                    <p className="font-editorial text-xl font-bold text-[#14532D]">
                      {selectedNagari.umkmCount} Unit
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#1C1917]/10">
                    <p className="text-[11px] text-[#1C1917]/60 font-medium">Curah Hujan</p>
                    <p className="font-editorial text-xl font-bold text-[#D97706]">
                      {selectedDisaster?.rainfallMm ?? 12.5} mm
                    </p>
                  </div>
                </div>

                {/* Commodities */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1C1917]/55 mb-2">
                    Komoditas & Potensi Unggulan
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedNagari.commodities.map((c) => (
                      <span
                        key={c}
                        className="px-3 py-1 rounded-full bg-[#7F1D1D]/8 border border-[#7F1D1D]/20 text-xs font-semibold text-[#7F1D1D]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#14532D]/8 border border-[#14532D]/20 text-xs space-y-1">
                  <p className="font-bold text-[#14532D]">
                    Titik Kumpul Evakuasi: {selectedNagari.evacuationPoint}
                  </p>
                  <p className="text-[#1C1917]/75">
                    Wali Nagari / Pemerintahan: <strong>{selectedNagari.waliNagari}</strong> ·{" "}
                    {selectedNagari.contactPhone}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {selectedNagari.slug === "koto-gadang" ? (
                  <a
                    href="https://www.kotogadang.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D97706] to-[#B45309] hover:from-[#B45309] hover:to-[#92400E] text-white text-xs font-bold shadow-md transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Jelajahi Nagari
                  </a>
                ) : selectedNagari.slug === "guguak-tabek-sarojo" ? (
                  <a
                    href={
                      process.env.NEXT_PUBLIC_GUGUAK_URL ||
                      "https://web-guguak-tabek-sarojo.vercel.app"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D97706] to-[#B45309] hover:from-[#B45309] hover:to-[#92400E] text-white text-xs font-bold shadow-md transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Jelajahi Nagari
                  </a>
                ) : (
                  <Link
                    href={`/wisata?nagari=${selectedNagari.slug}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D97706] to-[#B45309] hover:from-[#B45309] hover:to-[#92400E] text-white text-xs font-bold shadow-md transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Jelajahi Nagari
                  </Link>
                )}
                <Link
                  href="/peta-pintar"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1313] text-white text-xs font-bold transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" /> Rute ke {selectedNagari.name.replace("Nagari ", "")}
                </Link>
                <Link
                  href="/umkm"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold transition-colors"
                >
                  <Store className="w-3.5 h-3.5" /> Produk UMKM Nagari
                </Link>
                <Link
                  href="/siaga-bencana"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DC2626]/30 text-[#DC2626] hover:bg-red-50 text-xs font-bold transition-colors"
                >
                  <ShieldAlert className="w-3.5 h-3.5" /> Detail Kesiapsiagaan
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* =======================================================
          3. FEATURED DESTINATIONS & UMKM PREVIEW STRIP
         ======================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#14532D]">
              Kurasi Destinasi Unggulan
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
              Pesona Alam, Sejarah & Kuliner IV Koto
            </h2>
          </div>
          <Link
            href="/wisata"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#7F1D1D] hover:text-[#D97706]"
          >
            Lihat Semua {destinations.length} Destinasi <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {destinations.slice(0, 4).map((dest) => (
            <Link
              key={dest.id}
              href={`/wisata/${dest.slug}`}
              className="group rounded-3xl bg-white border border-[#1C1917]/10 overflow-hidden shadow-xs hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={dest.imageUrl}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#1C1917]/75 backdrop-blur-xs text-white text-[10px] font-bold">
                  {dest.category}
                </span>
                <span
                  className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    dest.roadAccessStatus === "Aman"
                      ? "bg-[#14532D] text-white"
                      : "bg-[#D97706] text-white"
                  }`}
                >
                  Akses {dest.roadAccessStatus}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#7F1D1D]">{dest.nagariName}</p>
                  <h3 className="font-editorial text-lg font-bold text-[#1C1917] group-hover:text-[#7F1D1D] transition-colors line-clamp-2 mt-0.5">
                    {dest.name}
                  </h3>
                  <p className="text-xs text-[#1C1917]/65 line-clamp-2 mt-1.5">{dest.shortDesc}</p>
                </div>
                <div className="pt-3 border-t border-[#1C1917]/10 flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1C1917]">
                    {dest.ticketPrice === 0 ? "Gratis Masuk" : formatRupiah(dest.ticketPrice)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#D97706]">
                    <Star className="w-3.5 h-3.5 fill-[#D97706]" /> {dest.rating}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <SongketDivider variant="marawa" />

      {/* =======================================================
          4. SOROTAN SEJARAH & TOKOH NASIONAL KOTO GADANG
         ======================================================= */}
      <section className="bg-[#7F1D1D] text-[#FAF9F6] songket-bg-dark py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-10">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D97706]/25 border border-[#F59E0B]/40 text-[#F59E0B] text-xs font-bold uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" /> Warisan Intelektual & Kriya Nusantara
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold leading-tight">
                Koto Gadang: Nagari Seribu Cendekiawan, Perak Filigree & Sulaman Suji Caia
              </h2>
            </div>
            <div className="lg:col-span-5 text-sm text-[#FAF9F6]/80 leading-relaxed">
              Dari nagari kecil di tepian Ngarai Sianok lahir para diplomat, jurnalis perempuan pertama Indonesia, perdana menteri pertama, hingga ulama besar Masjidil Haram — beriringan dengan keanggunan kriya perak dan sulaman emas yang mendunia.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {NATIONAL_FIGURES_KOTO_GADANG.map((fig) => (
              <div
                key={fig.name}
                className="relative rounded-3xl bg-[#FAF9F6] text-[#1C1917] p-6 flex flex-col justify-between shadow-xl border border-[#D97706]/40 overflow-hidden"
              >
                <SongketCornerAccent className="absolute top-0 right-0" />
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center font-editorial text-lg font-bold text-white shadow-md shrink-0"
                      style={{ backgroundColor: fig.accent }}
                    >
                      {fig.name
                        .split(" ")
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join("")}
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#D97706]">{fig.years}</p>
                      <h3 className="font-editorial text-lg font-bold leading-tight text-[#1C1917]">
                        {fig.name}
                      </h3>
                    </div>
                  </div>
                  <p className="text-xs font-bold text-[#7F1D1D]">{fig.title}</p>
                  <blockquote className="text-xs italic text-[#1C1917]/75 border-l-2 border-[#D97706] pl-3 py-0.5">
                    &ldquo;{fig.quote}&rdquo;
                  </blockquote>
                  <p className="text-xs text-[#1C1917]/75 leading-relaxed">{fig.legacy}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Craft Heritage Highlight Banner */}
          <div className="mt-8 rounded-3xl bg-[#1C1917]/65 backdrop-blur-md border border-[#F59E0B]/35 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5">
              <img
                src="/images/koto-gadang-silver.jpg"
                alt="Kerajinan Perak dan Sulaman Koto Gadang"
                className="w-full h-56 object-cover rounded-2xl border border-[#F59E0B]/40"
              />
            </div>
            <div className="lg:col-span-7 space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#F59E0B]">
                Living Heritage Tourism
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl font-bold">
                Kriya Perak 925 & Sulaman Kerajinan Amai Setia (1911)
              </h3>
              <p className="text-sm text-[#FAF9F6]/80 leading-relaxed">
                Saksikan langsung maestro Koto Gadang memilin benang perak filigree motif Pucuak Rabuang dan ibu-ibu penyulam menghidupkan gradasi sutra Suji Caia. Anda dapat memesan workshop langsung maupun membeli produk bersertifikat keaslian pengrajin.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/wisata/sentra-perak-sulaman-koto-gadang"
                  className="px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold transition-colors"
                >
                  Pesan Workshop & Tur Sejarah
                </Link>
                <Link
                  href="/umkm"
                  className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors"
                >
                  Lihat Katalog Perak & Sulaman
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =======================================================
          5. STATISTIK DAMPAK KKN TAPAK KOTO (COUNTERS + RECHARTS)
         ======================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#14532D]">
              <TrendingUp className="w-4 h-4" /> Transparansi Dampak Ekosistem
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917]">
              Dampak Nyata Pemulihan Ekonomi & Ketangguhan IV Koto
            </h2>
            <p className="text-sm text-[#1C1917]/75 leading-relaxed">
              Sinergi 7 Nagari bersama tim multidisiplin KKN-PPM UGM Periode II 2027 mendorong akselerasi digitalisasi UMKM, transparansi retribusi wisata, dan pemetaan jalur aman kebencanaan.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white border border-[#D97706]/30 shadow-2xs">
                <p className="font-editorial text-3xl font-bold text-[#7F1D1D]">
                  <AnimatedCounter target={298} suffix="+" />
                </p>
                <p className="text-xs font-semibold text-[#1C1917]/70 mt-1">
                  UMKM Terdata di 7 Nagari
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#14532D]/30 shadow-2xs">
                <p className="font-editorial text-3xl font-bold text-[#14532D]">
                  <AnimatedCounter target={234} suffix=" Jt" />
                </p>
                <p className="text-xs font-semibold text-[#1C1917]/70 mt-1">
                  Est. Perputaran Ekonomi/Bulan
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#1C1917]/15 shadow-2xs">
                <p className="font-editorial text-3xl font-bold text-[#D97706]">
                  <AnimatedCounter target={7} suffix=" Nagari" />
                </p>
                <p className="text-xs font-semibold text-[#1C1917]/70 mt-1">
                  Titik Evakuasi & EWS Terpetakan
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#1C1917]/15 shadow-2xs">
                <p className="font-editorial text-3xl font-bold text-[#1C1917]">
                  <AnimatedCounter target={98} suffix="%" />
                </p>
                <p className="text-xs font-semibold text-[#1C1917]/70 mt-1">
                  Kepuasan Wisatawan & Pokdarwis
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-white border border-[#1C1917]/10 shadow-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-editorial text-xl font-bold text-[#1C1917]">
                  Tren Pertumbuhan Perputaran UMKM Digital (Juta Rp)
                </h3>
                <p className="text-xs text-[#1C1917]/60">
                  Integrasi Katalog Tapak Koto & Kunjungan Geowisata 2027
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#14532D] bg-emerald-50 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> +244% Pascabencana
              </span>
            </div>

            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={IMPACT_CHART_DATA} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorMarawa" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7F1D1D" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#7F1D1D" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="colorSongket" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D97706" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#D97706" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="bulan" tick={{ fontSize: 12, fill: "#57534E" }} />
                  <YAxis tick={{ fontSize: 12, fill: "#57534E" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FAF9F6",
                      borderColor: "#D97706",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="umkmJuta"
                    name="Omzet UMKM (Juta Rp)"
                    stroke="#7F1D1D"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorMarawa)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
