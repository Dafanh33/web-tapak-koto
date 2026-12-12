"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Star,
  Clock,
  MapPin,
  Plus,
  Trash2,
  Copy,
  Check,
  CalendarDays,
  MessageCircle,
  Ticket,
  Sparkles,
} from "lucide-react";
import type { DestinationSeed, NagariSeed } from "@/lib/seed-data";
import { formatRupiah } from "@/lib/format";
import { SongketDivider } from "./MinangOrnaments";

const CATEGORIES = [
  "Semua",
  "Wisata Alam",
  "Kerajinan & Budaya",
  "Kuliner Legendaris",
  "Homestay & Penginapan",
  "Paket Eduwisata",
];

interface ItinerarySlot {
  id: string;
  day: number;
  time: string;
  destination: DestinationSeed;
}

export function WisataCatalogClient({
  destinations,
  nagaris = [],
  initialNagariSlug = "all",
}: {
  destinations: DestinationSeed[];
  nagaris?: NagariSeed[];
  initialNagariSlug?: string;
}) {
  const [category, setCategory] = useState("Semua");
  const [nagariSlug, setNagariSlug] = useState(initialNagariSlug);
  const [search, setSearch] = useState("");
  const [activeDay, setActiveDay] = useState(1);
  const [itinerary, setItinerary] = useState<ItinerarySlot[]>(() => {
    const initial: ItinerarySlot[] = [];
    if (destinations[0]) {
      initial.push({
        id: "init-1",
        day: 1,
        time: "07:30",
        destination: destinations[0],
      });
    }
    if (destinations[1]) {
      initial.push({
        id: "init-2",
        day: 1,
        time: "10:30",
        destination: destinations[1],
      });
    }
    if (destinations[4]) {
      initial.push({
        id: "init-3",
        day: 1,
        time: "12:30",
        destination: destinations[4],
      });
    }
    return initial;
  });
  const [copied, setCopied] = useState(false);

  const activeNagari = useMemo(
    () => nagaris.find((n) => n.slug === nagariSlug) || null,
    [nagaris, nagariSlug]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return destinations.filter((d) => {
      const normalizedCat =
        d.category === ("Wisata Alam & Ngarai" as string) ? "Wisata Alam" : d.category;
      const catOk = category === "Semua" || normalizedCat === category;
      const nagOk =
        nagariSlug === "all" ||
        !activeNagari ||
        d.nagariId === activeNagari.id ||
        d.nagariName.toLowerCase() === activeNagari.name.toLowerCase();
      const qOk =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.nagariName.toLowerCase().includes(q) ||
        d.shortDesc.toLowerCase().includes(q);
      return catOk && nagOk && qOk;
    });
  }, [destinations, category, nagariSlug, activeNagari, search]);

  const addToItinerary = (dest: DestinationSeed) => {
    const daySlots = itinerary.filter((s) => s.day === activeDay);
    const defaultHours = ["07:30", "10:00", "12:30", "15:00", "17:00"];
    const nextTime = defaultHours[daySlots.length] || "16:30";
    setItinerary((prev) => [
      ...prev,
      { id: `slot-${Date.now()}-${Math.random()}`, day: activeDay, time: nextTime, destination: dest },
    ]);
  };

  const updateSlotTime = (id: string, time: string) => {
    setItinerary((prev) => prev.map((s) => (s.id === id ? { ...s, time } : s)));
  };

  const removeSlot = (id: string) => {
    setItinerary((prev) => prev.filter((s) => s.id !== id));
  };

  const buildItineraryText = () => {
    const grouped = [1, 2, 3]
      .map((day) => {
        const slots = itinerary
          .filter((s) => s.day === day)
          .sort((a, b) => a.time.localeCompare(b.time));
        if (slots.length === 0) return null;
        return [
          `*HARI ${day} — Jelajah Kecamatan IV Koto*`,
          ...slots.map(
            (s) =>
              `• ${s.time} WIB: ${s.destination.name} (${s.destination.nagariName}) — Tiket ${formatRupiah(
                s.destination.ticketPrice
              )}`
          ),
        ].join("\n");
      })
      .filter(Boolean);

    const estTicket = itinerary.reduce((sum, s) => sum + s.destination.ticketPrice, 0);
    return [
      `🗺️ *ITINERARY WISATA TAPAK KOTO (IV KOTO, AGAM)*`,
      ``,
      ...grouped,
      ``,
      `💰 Estimasi Total Tiket Masuk: ${formatRupiah(estTicket)} / orang`,
      `📲 Pesan E-Ticket QR & Pemandu Pokdarwis di Portal Tapak Koto.`,
    ].join("\n");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(buildItineraryText()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(buildItineraryText())}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="rounded-3xl bg-[#7F1D1D] text-[#FAF9F6] songket-bg-dark p-8 sm:p-10 shadow-xl">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#F59E0B]">
            <Ticket className="w-4 h-4" /> Ekosistem Pariwisata & E-Retribusi Terpadu
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
            Jelajahi Destinasi Autentik Kecamatan IV Koto
          </h1>
          <p className="text-sm sm:text-base text-[#FAF9F6]/80 leading-relaxed">
            Pesan E-Ticket QR Code resmi Nagari, sewa pemandu wisata lokal Pokdarwis, ikuti workshop menempa perak atau menyulam Suji Caia, dan rancang itinerary perjalanan Anda secara interaktif.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="mt-6 flex flex-col gap-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#7F1D1D] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari destinasi, nagari, atau kuliner..."
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#FAF9F6] text-[#1C1917] text-sm focus:outline-none"
              />
            </div>
            {nagaris.length > 0 && (
              <div className="md:col-span-3">
                <select
                  value={nagariSlug}
                  onChange={(e) => setNagariSlug(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl bg-[#FAF9F6] text-[#1C1917] text-sm font-semibold focus:outline-none"
                  aria-label="Filter Berdasarkan Nagari"
                >
                  <option value="all">Semua 7 Nagari IV Koto</option>
                  {nagaris.map((n) => (
                    <option key={n.id} value={n.slug}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className={`${nagaris.length > 0 ? "md:col-span-4" : "md:col-span-7"} flex items-center gap-1.5 overflow-x-auto pb-1`}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    category === cat
                      ? "bg-[#D97706] text-white shadow-sm"
                      : "bg-white/12 text-white/85 hover:bg-white/20"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          {activeNagari && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-amber-200">
              <span>
                Menampilkan destinasi untuk <strong>{activeNagari.name}</strong> ({filtered.length}{" "}
                destinasi)
              </span>
              <button
                type="button"
                onClick={() => setNagariSlug("all")}
                className="underline hover:text-white font-bold cursor-pointer"
              >
                Tampilkan Semua 7 Nagari
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Catalog Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#D97706]/30 p-10 text-center space-y-3">
          <p className="font-editorial text-2xl font-bold text-[#1C1917]">
            {activeNagari
              ? `Destinasi Terkurasi di ${activeNagari.name} Sedang Diperbarui`
              : "Tidak Ada Destinasi yang Cocok"}
          </p>
          <p className="text-sm text-[#1C1917]/70 max-w-lg mx-auto">
            {activeNagari
              ? `${activeNagari.name} (${activeNagari.tagline}) sedang dalam tahap kurasi destinasi baru oleh Tim KKN Tapak Koto. Anda dapat menjelajahi seluruh destinasi IV Koto atau produk UMKM dari nagari ini.`
              : "Coba ubah kata kunci pencarian atau pilih kategori lain."}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setNagariSlug("all");
                setCategory("Semua");
                setSearch("");
              }}
              className="px-4 py-2.5 rounded-xl bg-[#7F1D1D] text-white text-xs font-bold cursor-pointer"
            >
              Lihat Semua Destinasi IV Koto
            </button>
            <Link
              href="/umkm"
              className="px-4 py-2.5 rounded-xl bg-[#14532D] text-white text-xs font-bold"
            >
              Lihat Produk UMKM Nagari
            </Link>
          </div>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((dest) => (
          <div
            key={dest.id}
            className="rounded-3xl bg-white border border-[#1C1917]/10 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col"
          >
            <div className="relative h-52 overflow-hidden">
              <img
                src={dest.imageUrl}
                alt={dest.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#1C1917]/80 text-white text-[11px] font-bold">
                {dest.category}
              </span>
              <span
                className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                  dest.roadAccessStatus === "Aman"
                    ? "bg-[#14532D] text-white"
                    : "bg-[#D97706] text-white"
                }`}
              >
                Jalan {dest.roadAccessStatus}
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#7F1D1D] inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {dest.nagariName}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#D97706]">
                    <Star className="w-3.5 h-3.5 fill-[#D97706]" /> {dest.rating} ({dest.reviewCount})
                  </span>
                </div>
                <Link href={`/wisata/${dest.slug}`}>
                  <h2 className="font-editorial text-xl font-bold text-[#1C1917] hover:text-[#7F1D1D] transition-colors">
                    {dest.name}
                  </h2>
                </Link>
                <p className="text-xs text-[#1C1917]/70 line-clamp-2 leading-relaxed">
                  {dest.shortDesc}
                </p>
                <p className="text-[11px] text-[#1C1917]/60 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#14532D]" /> {dest.openHours}
                </p>
              </div>

              <div className="pt-3 border-t border-[#1C1917]/10 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[#1C1917]/55 block text-[10px]">E-Retribusi Masuk</span>
                    <span className="font-bold text-sm text-[#7F1D1D]">
                      {dest.ticketPrice === 0 ? "Gratis" : formatRupiah(dest.ticketPrice)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#1C1917]/55 block text-[10px]">Pemandu Pokdarwis</span>
                    <span className="font-semibold text-[#14532D]">
                      {formatRupiah(dest.guidePrice)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/wisata/${dest.slug}`}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1313] text-white text-xs font-bold text-center transition-colors"
                  >
                    Detail & Pesan E-Ticket
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToItinerary(dest)}
                    className="px-3 py-2.5 rounded-xl bg-[#F4F0E8] hover:bg-[#D97706] hover:text-white text-[#1C1917] text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                    title="Tambahkan ke Itinerary Builder"
                  >
                    <Plus className="w-3.5 h-3.5" /> Jadwal
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}

      <SongketDivider />

      {/* Interactive Multi-Day Itinerary Builder */}
      <section className="rounded-3xl bg-white border border-[#D97706]/35 shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#14532D]">
              <Sparkles className="w-4 h-4 text-[#D97706]" /> Interactive Multi-Day Itinerary Builder
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
              Susun Jadwal Perjalanan Jam per Jam
            </h2>
            <p className="text-xs sm:text-sm text-[#1C1917]/65 mt-1">
              Klik tombol <strong>+ Jadwal</strong> pada kartu destinasi di atas untuk menambahkan ke hari aktif, atur jam kunjungan, lalu ekspor ke WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1C1917] hover:bg-[#7F1D1D] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? "Ringkasan Tersalin!" : "Salin Ringkasan"}
            </button>
            <a
              href={waShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Bagikan ke WhatsApp
            </a>
          </div>
        </div>

        {/* Day Selector Tabs */}
        <div className="flex items-center gap-2 border-b border-[#1C1917]/10 pb-3">
          {[1, 2, 3].map((d) => {
            const count = itinerary.filter((s) => s.day === d).length;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setActiveDay(d)}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
                  activeDay === d
                    ? "bg-[#7F1D1D] text-white shadow-sm"
                    : "bg-[#F4F0E8] text-[#1C1917]/75 hover:bg-[#E7DFD3]"
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                Hari {d}
                <span className="px-1.5 py-0.5 rounded-full bg-black/15 text-[10px]">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Active Day Slots */}
        <div className="space-y-3">
          {itinerary
            .filter((s) => s.day === activeDay)
            .sort((a, b) => a.time.localeCompare(b.time))
            .map((slot) => (
              <div
                key={slot.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-2xl bg-[#FAF9F6] border border-[#1C1917]/10"
              >
                <input
                  type="time"
                  value={slot.time}
                  onChange={(e) => updateSlotTime(slot.id, e.target.value)}
                  className="px-3 py-2 rounded-xl bg-white border border-[#D97706]/40 text-sm font-bold text-[#7F1D1D] w-32"
                />
                <img
                  src={slot.destination.imageUrl}
                  alt={slot.destination.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 hidden sm:block"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-[#1C1917]">{slot.destination.name}</p>
                  <p className="text-xs text-[#1C1917]/65">
                    {slot.destination.nagariName} · Tiket{" "}
                    {formatRupiah(slot.destination.ticketPrice)} · Jalan{" "}
                    {slot.destination.roadAccessStatus}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeSlot(slot.id)}
                  className="self-end sm:self-center p-2 rounded-xl text-red-600 hover:bg-red-50 cursor-pointer"
                  aria-label="Hapus dari jadwal"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          {itinerary.filter((s) => s.day === activeDay).length === 0 && (
            <div className="text-center py-8 rounded-2xl border border-dashed border-[#1C1917]/20 text-sm text-[#1C1917]/60">
              Belum ada destinasi di Hari {activeDay}. Klik tombol <strong>+ Jadwal</strong> pada daftar destinasi di atas.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
