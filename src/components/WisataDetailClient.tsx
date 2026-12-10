"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  Star,
  Clock,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Printer,
  Ticket,
  Users,
  Sparkles,
  BookOpen,
  Loader2,
} from "lucide-react";
import type { DestinationSeed, BookingTicketSeed } from "@/lib/seed-data";
import { formatRupiah } from "@/lib/format";
import { SongketCornerAccent } from "./MinangOrnaments";

const MiniLocationMap = dynamic(() => import("./MiniLocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-64 rounded-2xl bg-[#F4F0E8] flex items-center justify-center text-xs text-[#7F1D1D]">
      Memuat peta lokasi...
    </div>
  ),
});

export function WisataDetailClient({ destination }: { destination: DestinationSeed }) {
  const [activePhoto, setActivePhoto] = useState(destination.imageUrl);
  const [visitorName, setVisitorName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [visitDate, setVisitDate] = useState("2027-07-15");
  const [quantity, setQuantity] = useState(2);
  const [includeGuide, setIncludeGuide] = useState(true);
  const [includeWorkshop, setIncludeWorkshop] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookedTicket, setBookedTicket] = useState<BookingTicketSeed | null>(null);

  const totalPrice =
    destination.ticketPrice * quantity +
    (includeGuide ? destination.guidePrice : 0) +
    (includeWorkshop ? destination.workshopPrice * quantity : 0);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationId: destination.id,
          destinationName: destination.name,
          visitorName,
          visitorEmail,
          visitorPhone,
          visitDate,
          quantity,
          includeGuide,
          includeWorkshop,
          totalPrice,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat E-Ticket.");
      setBookedTicket(data.ticket);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        href="/wisata"
        className="no-print inline-flex items-center gap-2 text-xs font-bold text-[#7F1D1D] hover:text-[#D97706]"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog Destinasi
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Editorial Content */}
        <div className="lg:col-span-7 space-y-6 no-print">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="relative h-[340px] sm:h-[420px] rounded-3xl overflow-hidden border border-[#1C1917]/10 shadow-lg">
              <img
                src={activePhoto}
                alt={destination.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#7F1D1D] text-white text-xs font-bold">
                {destination.category}
              </span>
            </div>
            {destination.gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {destination.gallery.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActivePhoto(img)}
                    className={`w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                      activePhoto === img ? "border-[#D97706]" : "border-transparent opacity-70"
                    }`}
                  >
                    <img src={img} alt="Galeri" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Metadata */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <span className="text-[#7F1D1D] inline-flex items-center gap-1">
                <MapPin className="w-4 h-4" /> {destination.nagariName}
              </span>
              <span className="text-[#D97706] inline-flex items-center gap-1">
                <Star className="w-4 h-4 fill-[#D97706]" /> {destination.rating} ({destination.reviewCount} ulasan)
              </span>
              <span className="text-[#14532D] inline-flex items-center gap-1">
                <Clock className="w-4 h-4" /> {destination.openHours}
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917]">
              {destination.name}
            </h1>
            <p className="text-sm sm:text-base text-[#1C1917]/80 leading-relaxed">
              {destination.description}
            </p>
          </div>

          {/* Road Access Status */}
          <div
            className={`p-4 rounded-2xl border flex items-start gap-3 ${
              destination.roadAccessStatus === "Aman"
                ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                : "bg-amber-50 border-amber-200 text-amber-950"
            }`}
          >
            {destination.roadAccessStatus === "Aman" ? (
              <ShieldCheck className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
            )}
            <div className="text-xs sm:text-sm">
              <p className="font-bold">
                Status Akses Jalan Terkini: {destination.roadAccessStatus.toUpperCase()}
              </p>
              <p className="opacity-85 mt-0.5">{destination.roadNote}</p>
            </div>
          </div>

          {/* Historical Narrative */}
          <div className="p-6 rounded-3xl bg-[#F4F0E8] border border-[#D97706]/25 space-y-2">
            <h2 className="font-editorial text-xl font-bold text-[#7F1D1D] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#D97706]" /> Sejarah & Nilai Budaya Nagari
            </h2>
            <p className="text-sm text-[#1C1917]/80 leading-relaxed">{destination.history}</p>
          </div>

          {/* Facilities */}
          <div className="space-y-3">
            <h2 className="font-editorial text-xl font-bold text-[#1C1917]">
              Fasilitas Tersedia
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {destination.facilities.map((fac) => (
                <div
                  key={fac}
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/10 text-xs font-semibold flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#14532D] shrink-0" />
                  <span>{fac}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mini Location Map */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-xl font-bold text-[#1C1917]">
                Peta Lokasi Destinasi
              </h2>
              <Link
                href="/peta-pintar"
                className="text-xs font-bold text-[#7F1D1D] hover:underline"
              >
                Buka Rute Live Tracker →
              </Link>
            </div>
            <MiniLocationMap
              pins={[
                {
                  lat: destination.latitude,
                  lng: destination.longitude,
                  title: destination.name,
                  subtitle: destination.nagariName,
                  color: "#7F1D1D",
                },
              ]}
            />
          </div>

          {/* Reviews */}
          <div className="space-y-3">
            <h2 className="font-editorial text-xl font-bold text-[#1C1917]">
              Ulasan Pengunjung ({destination.reviews.length})
            </h2>
            <div className="space-y-3">
              {destination.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-white border border-[#1C1917]/10 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-[#1C1917]">
                      {rev.author}{" "}
                      <span className="text-xs font-normal text-[#1C1917]/55">
                        · {rev.origin}
                      </span>
                    </p>
                    <span className="text-xs font-bold text-[#D97706]">★ {rev.rating}.0</span>
                  </div>
                  <p className="text-xs text-[#1C1917]/75 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sticky Booking & E-Ticket QR Card */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          {bookedTicket ? (
            /* Printable E-Ticket Digital with Unique QR Code */
            <div className="relative rounded-3xl bg-white border-2 border-[#D97706] shadow-2xl overflow-hidden">
              <SongketCornerAccent className="absolute top-0 right-0" />
              <div className="bg-[#7F1D1D] text-white p-6 text-center space-y-1">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#F59E0B] font-bold">
                  E-Ticket Resmi Pokdarwis · Tapak Koto IV Koto
                </p>
                <h2 className="font-editorial text-2xl font-bold">
                  {bookedTicket.destinationName}
                </h2>
                <p className="font-mono text-sm font-bold text-amber-200">
                  {bookedTicket.ticketCode}
                </p>
              </div>

              <div className="p-6 space-y-5">
                {/* Unique QR Code */}
                <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#FAF9F6] border border-dashed border-[#D97706]">
                  <QRCodeSVG
                    value={JSON.stringify({
                      code: bookedTicket.ticketCode,
                      dest: bookedTicket.destinationName,
                      visitor: bookedTicket.visitorName,
                      date: bookedTicket.visitDate,
                      qty: bookedTicket.quantity,
                      total: bookedTicket.totalPrice,
                    })}
                    size={168}
                    fgColor="#1C1917"
                    bgColor="#FAF9F6"
                  />
                  <p className="text-[11px] text-[#1C1917]/65 mt-2 text-center">
                    Tunjukkan QR Code ini di Pos E-Retribusi / Pemandu Pokdarwis Nagari
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-[#FAF9F6] p-4 rounded-2xl border border-[#1C1917]/10">
                  <div>
                    <span className="text-[#1C1917]/55 block">Nama Pemesan</span>
                    <strong>{bookedTicket.visitorName}</strong>
                  </div>
                  <div>
                    <span className="text-[#1C1917]/55 block">Tanggal Kunjungan</span>
                    <strong>{bookedTicket.visitDate}</strong>
                  </div>
                  <div>
                    <span className="text-[#1C1917]/55 block">Jumlah Wisatawan</span>
                    <strong>{bookedTicket.quantity} Orang</strong>
                  </div>
                  <div>
                    <span className="text-[#1C1917]/55 block">Status Pembayaran</span>
                    <strong className="text-[#14532D]">{bookedTicket.paymentStatus}</strong>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-[#1C1917]/10">
                    <span className="text-[#1C1917]/55 block">Layanan Tambahan</span>
                    <strong>
                      {[
                        bookedTicket.includeGuide ? "Pemandu Lokal Pokdarwis" : null,
                        bookedTicket.includeWorkshop
                          ? destination.workshopName || "Paket Workshop"
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" + ") || "Tiket Masuk Reguler"}
                    </strong>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-[#1C1917]/10 flex justify-between items-center text-sm">
                    <span className="font-bold">Total E-Retribusi</span>
                    <span className="font-editorial text-lg font-bold text-[#7F1D1D]">
                      {formatRupiah(bookedTicket.totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="no-print flex gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex-1 py-3 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" /> Cetak / Simpan PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookedTicket(null)}
                    className="px-4 py-3 rounded-xl border border-[#1C1917]/15 text-xs font-bold hover:bg-black/5 cursor-pointer"
                  >
                    Pesan Lagi
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Booking Form */
            <form
              onSubmit={handleBooking}
              className="rounded-3xl bg-white border border-[#D97706]/35 shadow-xl p-6 space-y-4"
            >
              <div className="border-b border-[#1C1917]/10 pb-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7F1D1D] uppercase tracking-wider">
                  <Ticket className="w-4 h-4 text-[#D97706]" /> E-Retribusi & Pemandu Lokal
                </div>
                <h2 className="font-editorial text-2xl font-bold text-[#1C1917] mt-1">
                  Pesan E-Ticket QR Digital
                </h2>
                <p className="text-xs text-[#1C1917]/65 mt-0.5">
                  100% transparan untuk kas Nagari & pemberdayaan pemuda Pokdarwis.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-[#1C1917]/75 block mb-1">
                    Nama Lengkap Pengunjung
                  </label>
                  <input
                    type="text"
                    required
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="cth: Nadira Azzahra"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm focus:outline-none focus:border-[#7F1D1D]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#1C1917]/75 block mb-1">
                      Nomor WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={visitorPhone}
                      onChange={(e) => setVisitorPhone(e.target.value)}
                      placeholder="0812..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm focus:outline-none focus:border-[#7F1D1D]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1C1917]/75 block mb-1">
                      Email (Opsional)
                    </label>
                    <input
                      type="email"
                      value={visitorEmail}
                      onChange={(e) => setVisitorEmail(e.target.value)}
                      placeholder="email@domain.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm focus:outline-none focus:border-[#7F1D1D]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#1C1917]/75 block mb-1">
                      Tanggal Kunjungan
                    </label>
                    <input
                      type="date"
                      required
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm focus:outline-none focus:border-[#7F1D1D]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#1C1917]/75 block mb-1">
                      Jumlah Orang
                    </label>
                    <div className="relative">
                      <Users className="w-4 h-4 text-[#7F1D1D] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Add-ons */}
                <div className="space-y-2 pt-1">
                  <label className="flex items-start gap-3 p-3 rounded-2xl bg-[#FAF9F6] border border-[#1C1917]/10 cursor-pointer hover:border-[#7F1D1D]/40">
                    <input
                      type="checkbox"
                      checked={includeGuide}
                      onChange={(e) => setIncludeGuide(e.target.checked)}
                      className="mt-1 accent-[#7F1D1D]"
                    />
                    <div className="flex-1 text-xs">
                      <div className="flex justify-between font-bold text-[#1C1917]">
                        <span>Sewa Pemandu Lokal Pokdarwis</span>
                        <span className="text-[#14532D]">
                          +{formatRupiah(destination.guidePrice)}
                        </span>
                      </div>
                      <p className="text-[#1C1917]/60 mt-0.5">
                        Pendampingan rute aman, cerita sejarah adat & spot foto terbaik (per grup).
                      </p>
                    </div>
                  </label>

                  {destination.workshopPrice > 0 && destination.workshopName && (
                    <label className="flex items-start gap-3 p-3 rounded-2xl bg-amber-50/70 border border-[#D97706]/30 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeWorkshop}
                        onChange={(e) => setIncludeWorkshop(e.target.checked)}
                        className="mt-1 accent-[#D97706]"
                      />
                      <div className="flex-1 text-xs">
                        <div className="flex justify-between font-bold text-[#1C1917]">
                          <span className="inline-flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-[#D97706]" /> Paket Workshop
                          </span>
                          <span className="text-[#7F1D1D]">
                            +{formatRupiah(destination.workshopPrice)}/org
                          </span>
                        </div>
                        <p className="text-[#1C1917]/70 mt-0.5">{destination.workshopName}</p>
                      </div>
                    </label>
                  )}
                </div>

                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan khusus (cth: jam kedatangan, rombongan keluarga)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-xs focus:outline-none focus:border-[#7F1D1D]"
                />
              </div>

              {/* Total Summary */}
              <div className="p-4 rounded-2xl bg-[#1C1917] text-[#FAF9F6] flex items-center justify-between">
                <div>
                  <p className="text-[11px] text-white/65">Total E-Retribusi & Layanan</p>
                  <p className="font-editorial text-2xl font-bold text-[#F59E0B]">
                    {formatRupiah(totalPrice)}
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Terbitkan E-Ticket
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
