"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  ShieldAlert,
  CloudRain,
  Waves,
  Mountain,
  PhoneCall,
  MessageCircle,
  AlertTriangle,
  CheckCircle2,
  Send,
  MapPin,
  BookOpen,
  Award,
  Loader2,
  Radio,
  RefreshCw,
} from "lucide-react";
import type {
  DisasterStatusSeed,
  CitizenReportSeed,
  NagariSeed,
} from "@/lib/seed-data";
import { EMERGENCY_CONTACTS } from "@/lib/seed-data";
import { SongketDivider } from "./MinangOrnaments";

interface WeatherInfo {
  temperatureC: number;
  humidityPct: number;
  windKmh: number;
  precipitationMm: number;
  conditionLabel: string;
  alertSummary: string;
  source: string;
  fetchedAt: string;
}

const MiniLocationMap = dynamic(() => import("./MiniLocationMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-80 rounded-2xl bg-[#F4F0E8] flex items-center justify-center text-xs text-[#7F1D1D]">
      Memuat peta titik evakuasi 7 Nagari...
    </div>
  ),
});

const QUIZ_QUESTIONS = [
  {
    q: "Jika Anda berada di sekitar aliran sungai kaki Gunung Singgalang/Marapi dan mendengar suara gemuruh dari hulu disertai air tiba-tiba keruh kecokelatan, langkah paling tepat adalah...",
    options: [
      "Merekam video dari pinggir jembatan terlebih dahulu",
      "Segera menjauh tegak lurus ke dataran tinggi & menuju Titik Kumpul Evakuasi Nagari",
      "Menunggu air surut di dalam kendaraan dekat sungai",
    ],
    answer: 1,
    explanation:
      "Gemuruh hulu & air keruh adalah tanda awal galodo/banjir bandang lahar dingin. Evakuasi segera ke tempat tinggi menjauhi alur sungai menyelamatkan nyawa.",
  },
  {
    q: "Saat terjadi gempa bumi kuat di kawasan Ngarai Sianok, tindakan penyelamatan pertama di dalam ruangan adalah...",
    options: [
      "Berlindung di bawah meja kokoh (Drop, Cover, Hold On) jauh dari kaca, lalu keluar ke lapangan terbuka setelah guncangan reda",
      "Langsung berlari ke tepi tebing Ngarai Sianok",
      "Tetap berdiri di dekat lemari tinggi dan jendela",
    ],
    answer: 0,
    explanation:
      "Prinsip Drop-Cover-Hold On melindungi kepala dari reruntuhan saat guncangan, dan menjauhi tebing curam mencegah risiko longsor susulan.",
  },
  {
    q: "Manakah isi wajib dalam Tas Siaga Bencana (72 Jam) bagi setiap rumah tangga di Kecamatan IV Koto?",
    options: [
      "Air minum, makanan siap santap, senter + baterai, kotak P3K, salinan dokumen penting dalam plastik kedap air, peluit, dan obat pribadi",
      "Hanya uang tunai dan perangkat elektronik besar",
      "Pakaian pesta dan peralatan masak berat",
    ],
    answer: 0,
    explanation:
      "Tas Siaga 72 Jam dirancang ringan, siap angkut dalam 30 detik, dan mencukupi kebutuhan dasar bertahan hidup selama masa tanggap darurat awal.",
  },
  {
    q: "Nomor Pusdalops BPBD Kabupaten Agam dan layanan darurat yang terintegrasi di Portal Tapak Koto adalah...",
    options: [
      "Cukup menunggu berita media sosial tanpa melapor",
      "BPBD Agam (0752-76395), Puskesmas IV Koto (0752-625119), serta fitur Lapor Kondisi Lapangan Tapak Koto",
      "Hanya menghubungi teman di luar provinsi",
    ],
    answer: 1,
    explanation:
      "Pelaporan cepat ke BPBD Agam, Puskesmas, atau fitur Lapor Lapangan membantu tim KSB dan relawan nagari bertindak dalam hitungan menit.",
  },
];

const EDU_MODULES = [
  {
    title: "Antisipasi Galodo & Lahar Dingin",
    tag: "Marapi & Singgalang",
    tips: [
      "Pantau curah hujan di hulu gunung (>30 mm/jam waspada aliran sungai).",
      "Kenali bunyi gemuruh dan bau lumpur menyengat sebagai alarm alami.",
      "Jangan menyeberangi jembatan yang debit airnya mulai menyentuh gelagar.",
    ],
  },
  {
    title: "Kewaspadaan Tebing Ngarai Sianok",
    tag: "Longsor & Retakan",
    tips: [
      "Perhatikan retakan tanah baru atau pohon miring di bahu jalan tebing.",
      "Hindari berhenti di bawah lereng terjal saat hujan deras berlangsung >1 jam.",
      "Laporkan material batu/tanah guguran melalui menu Lapor Lapangan.",
    ],
  },
  {
    title: "Tas Siaga Keluarga 72 Jam",
    tag: "Kesiapan Rumah Tangga",
    tips: [
      "Simpan KK, KTP, surat tanah dalam map kedap air di satu tas mudah dijangkau.",
      "Sediakan 3 liter air minum, makanan kering, senter, peluit, masker abu vulkanik.",
      "Sepakati titik kumpul keluarga di Lapangan / Masjid Nagari terdekat.",
    ],
  },
];

export function SiagaBencanaClient({
  initialStatuses,
  initialReports,
  nagaris,
}: {
  initialStatuses: DisasterStatusSeed[];
  initialReports: CitizenReportSeed[];
  nagaris: NagariSeed[];
}) {
  const [statuses, setStatuses] = useState<DisasterStatusSeed[]>(initialStatuses);
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [reports, setReports] = useState<CitizenReportSeed[]>(initialReports);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [reportForm, setReportForm] = useState({
    reporterName: "",
    reporterPhone: "",
    nagariId: nagaris[0]?.id || "nag-koto-gadang",
    category: "Longsor",
    severity: "Sedang" as "Rendah" | "Sedang" | "Darurat",
    locationDetail: "",
    description: "",
  });

  // Quiz state
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const syncRealtime = useCallback(async () => {
    setRefreshing(true);
    try {
      const [disRes, wxRes] = await Promise.all([
        fetch("/api/disaster", { cache: "no-store" }),
        fetch("/api/weather", { cache: "no-store" }),
      ]);
      if (disRes.ok) {
        const d = await disRes.json();
        if (Array.isArray(d.statuses)) setStatuses(d.statuses);
      }
      if (wxRes.ok) {
        const w = (await wxRes.json()) as WeatherInfo;
        setWeather(w);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    syncRealtime();
  }, [syncRealtime]);

  const avgRainfall = useMemo(() => {
    if (statuses.length === 0) return 0;
    const sum = statuses.reduce((s, d) => s + d.rainfallMm, 0);
    return Number((sum / statuses.length).toFixed(1));
  }, [statuses]);

  const waspadaCount = statuses.filter((s) => s.alertLevel !== "AMAN").length;

  const evacPins = useMemo(
    () =>
      statuses.map((s) => ({
        lat: s.evacuationLat,
        lng: s.evacuationLng,
        title: `Titik Evakuasi ${s.nagariName}`,
        subtitle: `${s.evacuationPoint} (Kapasitas ${s.evacuationCapacity} jiwa)`,
        color: s.alertLevel === "AMAN" ? "#14532D" : "#D97706",
      })),
    [statuses]
  );

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedOk(false);
    try {
      const nag = nagaris.find((n) => n.id === reportForm.nagariId);
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...reportForm,
          nagariName: nag?.name || "Nagari Koto Gadang",
          latitude: nag?.latitude,
          longitude: nag?.longitude,
        }),
      });
      const data = await res.json();
      if (res.ok && data.report) {
        setReports((prev) => [data.report, ...prev]);
        setSubmittedOk(true);
        setReportForm({
          reporterName: "",
          reporterPhone: "",
          nagariId: nagaris[0]?.id || "nag-koto-gadang",
          category: "Longsor",
          severity: "Sedang",
          locationDetail: "",
          description: "",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const quizScore = QUIZ_QUESTIONS.reduce(
    (score, q, idx) => (answers[idx] === q.answer ? score + 1 : score),
    0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Hero Emergency Command Header */}
      <div className="rounded-3xl bg-[#1C1917] text-[#FAF9F6] songket-bg-dark p-8 sm:p-10 shadow-2xl border border-[#DC2626]/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DC2626] text-white text-xs font-bold uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5 animate-pulse" /> Pusat Rehabilitasi Pascabencana & Ketangguhan Nagari
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
              Siaga Bencana Kecamatan IV Koto
            </h1>
            <p className="text-sm sm:text-base text-[#FAF9F6]/80 leading-relaxed">
              Pemantauan real-time curah hujan, aliran sungai hulu Gunung Marapi & Singgalang, status buka-tutup jalur antar-nagari, titik evakuasi, dan pelaporan cepat warga.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={syncRealtime}
                disabled={refreshing}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] disabled:opacity-60 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
                {refreshing
                  ? "Menyinkronkan Data Cuaca..."
                  : "Perbarui Cuaca & Peringatan Dini (BMKG / Admin Nagari)"}
              </button>
              {weather && (
                <span className="text-[11px] text-amber-200 font-medium">
                  {weather.conditionLabel} {weather.temperatureC}°C · {weather.source}
                </span>
              )}
            </div>
          </div>

          {/* Real-time Telemetry Summary Cards */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 text-center">
              <CloudRain className="w-5 h-5 text-sky-300 mx-auto mb-1" />
              <p className="font-editorial text-2xl font-bold">
                {weather ? `${weather.temperatureC}°C` : `${avgRainfall} mm`}
              </p>
              <p className="text-[11px] text-white/70">
                {weather ? `${weather.conditionLabel} (${weather.precipitationMm} mm)` : "Rata2 Curah Hujan"}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 border border-white/15 text-center">
              <Waves className="w-5 h-5 text-emerald-300 mx-auto mb-1" />
              <p className="font-editorial text-2xl font-bold">Normal</p>
              <p className="text-[11px] text-white/70">Debit Hulu Sungai</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#D97706]/25 border border-[#F59E0B]/40 text-center">
              <Mountain className="w-5 h-5 text-[#F59E0B] mx-auto mb-1" />
              <p className="font-editorial text-2xl font-bold">{waspadaCount}/7</p>
              <p className="text-[11px] text-amber-200">Koridor Waspada</p>
            </div>
          </div>
        </div>
      </div>

      {/* 1. ONE-CLICK EMERGENCY CONTACTS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#DC2626]">
              Tanggap Cepat 24 Jam
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1917]">
              Panel Kontak Darurat Satu Klik
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {EMERGENCY_CONTACTS.map((c) => (
            <div
              key={c.name}
              className="rounded-2xl bg-white border border-[#DC2626]/20 p-4 shadow-xs flex flex-col justify-between space-y-3"
            >
              <div>
                <span className="inline-block px-2 py-0.5 rounded-full bg-red-100 text-[#DC2626] text-[10px] font-bold mb-2">
                  {c.priority}
                </span>
                <h3 className="font-bold text-sm text-[#1C1917] leading-snug">{c.name}</h3>
                <p className="text-xs text-[#1C1917]/60 mt-0.5">{c.role}</p>
                <p className="font-mono text-sm font-bold text-[#7F1D1D] mt-2">{c.phone}</p>
              </div>
              <div className="flex gap-2">
                <a
                  href={`tel:${c.phone.replace(/[^0-9+]/g, "")}`}
                  className="flex-1 py-2 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5" /> Telepon
                </a>
                {c.wa && (
                  <a
                    href={`https://wa.me/${c.wa}?text=${encodeURIComponent(
                      "DARURAT IV KOTO: Mohon bantuan informasi/evakuasi di lokasi saya."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center justify-center gap-1"
                    title="WhatsApp Posko Darurat Agam"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span className="text-[11px]">WA</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. REAL-TIME ROAD & VOLCANO MONITORING TABLE */}
      <section className="rounded-3xl bg-white border border-[#1C1917]/10 shadow-lg overflow-hidden">
        <div className="px-6 py-5 bg-[#F4F0E8] border-b border-[#1C1917]/10 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#1C1917]">
              Status Buka-Tutup Jalur & Pemantauan 7 Nagari
            </h2>
            <p className="text-xs text-[#1C1917]/65">
              Diperbarui langsung oleh Admin Nagari, KSB, dan Tim KKN Tapak Koto
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-[#92400E]">
            Gunung Marapi Level II (Waspada) · Singgalang Normal
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FAF9F6] text-[#1C1917]/60 text-[11px] uppercase tracking-wider border-b border-[#1C1917]/10">
              <tr>
                <th className="px-5 py-3.5">Nagari & Koridor</th>
                <th className="px-5 py-3.5">Level</th>
                <th className="px-5 py-3.5">Curah Hujan & Sungai</th>
                <th className="px-5 py-3.5">Status Jalan</th>
                <th className="px-5 py-3.5">Titik Evakuasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1917]/10">
              {statuses.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAF9F6]/70">
                  <td className="px-5 py-4">
                    <p className="font-bold text-[#1C1917]">{s.nagariName}</p>
                    <p className="text-xs text-[#1C1917]/60">{s.corridorName}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        s.alertLevel === "AMAN"
                          ? "bg-emerald-100 text-[#14532D]"
                          : s.alertLevel === "WASPADA"
                          ? "bg-amber-100 text-[#92400E]"
                          : "bg-red-100 text-[#DC2626]"
                      }`}
                    >
                      {s.alertLevel}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    <p className="font-semibold">{s.rainfallMm} mm/hari</p>
                    <p className="text-[#1C1917]/65">{s.riverDischarge}</p>
                  </td>
                  <td className="px-5 py-4 max-w-xs">
                    <span className="font-bold text-xs text-[#7F1D1D] block">
                      {s.roadStatus.replace(/_/g, " ")}
                    </span>
                    <span className="text-xs text-[#1C1917]/70">{s.roadNote}</span>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    <p className="font-semibold text-[#14532D]">{s.evacuationPoint}</p>
                    <p className="text-[#1C1917]/55">Kapasitas {s.evacuationCapacity} jiwa</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. EVACUATION MAP + CROWDSOURCED CITIZEN REPORT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Evacuation Map */}
        <div className="lg:col-span-6 space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#14532D]">
              Peta & Direktori Titik Kumpul
            </span>
            <h2 className="font-editorial text-2xl font-bold text-[#1C1917]">
              Sebaran Titik Evakuasi Aman 7 Nagari
            </h2>
          </div>
          <MiniLocationMap pins={evacPins} zoom={12} heightClass="h-[360px]" />

          {/* Recent Citizen Reports Feed */}
          <div className="space-y-3 pt-2">
            <h3 className="font-editorial text-xl font-bold text-[#1C1917] flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#D97706]" /> Laporan Lapangan Warga Terkini (
              {reports.length})
            </h3>
            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-2xl bg-white border border-[#1C1917]/10 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#7F1D1D] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {rep.nagariName} · {rep.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          rep.severity === "Darurat"
                            ? "bg-red-100 text-[#DC2626]"
                            : rep.severity === "Sedang"
                            ? "bg-amber-100 text-[#92400E]"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {rep.severity}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          rep.status === "SELESAI"
                            ? "bg-emerald-100 text-[#14532D]"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {rep.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs font-bold text-[#1C1917]">{rep.locationDetail}</p>
                  <p className="text-xs text-[#1C1917]/75 leading-relaxed">{rep.description}</p>
                  <p className="text-[11px] text-[#1C1917]/55">Pelapor: {rep.reporterName}</p>
                  {rep.adminNote && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-[#14532D]">
                      <strong>Tindak Lanjut Petugas:</strong> {rep.adminNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Crowdsourced Field Report Form */}
        <div className="lg:col-span-6 rounded-3xl bg-white border border-[#DC2626]/25 shadow-xl p-6 sm:p-8 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#DC2626]">
              <ShieldAlert className="w-4 h-4" /> Crowdsourced Field Report
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
              Lapor Kondisi Lapangan
            </h2>
            <p className="text-xs sm:text-sm text-[#1C1917]/65 mt-1">
              Temukan jalan tertutup longsor, pohon tumbang, atau genangan air di IV Koto? Kirim laporan cepat agar langsung muncul di dashboard Admin Nagari & BPBD.
            </p>
          </div>

          {submittedOk && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-[#14532D] font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              Laporan lapangan Anda berhasil tercatat dan diteruskan ke Posko Siaga IV Koto!
            </div>
          )}

          <form onSubmit={handleReportSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold block mb-1">Nama Pelapor</label>
                <input
                  type="text"
                  required
                  value={reportForm.reporterName}
                  onChange={(e) =>
                    setReportForm({ ...reportForm, reporterName: e.target.value })
                  }
                  placeholder="Nama warga / wisatawan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Nomor HP / WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={reportForm.reporterPhone}
                  onChange={(e) =>
                    setReportForm({ ...reportForm, reporterPhone: e.target.value })
                  }
                  placeholder="0812..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold block mb-1">Lokasi Nagari</label>
                <select
                  value={reportForm.nagariId}
                  onChange={(e) => setReportForm({ ...reportForm, nagariId: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                >
                  {nagaris.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Jenis Kejadian</label>
                <select
                  value={reportForm.category}
                  onChange={(e) => setReportForm({ ...reportForm, category: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                >
                  <option>Longsor</option>
                  <option>Pohon Tumbang</option>
                  <option>Genangan / Banjir</option>
                  <option>Jalan Rusak</option>
                  <option>Aliran Lahar</option>
                  <option>Lainnya</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Tingkat Urgensi</label>
                <select
                  value={reportForm.severity}
                  onChange={(e) =>
                    setReportForm({
                      ...reportForm,
                      severity: e.target.value as "Rendah" | "Sedang" | "Darurat",
                    })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm font-bold"
                >
                  <option value="Rendah">Rendah</option>
                  <option value="Sedang">Sedang</option>
                  <option value="Darurat">Darurat</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">Patokan Lokasi / Jorong</label>
              <input
                type="text"
                required
                value={reportForm.locationDetail}
                onChange={(e) =>
                  setReportForm({ ...reportForm, locationDetail: e.target.value })
                }
                placeholder="cth: Kelok 3 jalan turun Ngarai Sianok dekat warung"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">Deskripsi Kondisi Lapangan</label>
              <textarea
                rows={3}
                required
                value={reportForm.description}
                onChange={(e) =>
                  setReportForm({ ...reportForm, description: e.target.value })
                }
                placeholder="Jelaskan apakah jalur masih bisa dilalui motor/mobil dan kebutuhan bantuan..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Kirim Laporan Kondisi Lapangan
            </button>
          </form>
        </div>
      </section>

      <SongketDivider />

      {/* 4. INTERACTIVE DISASTER PREPAREDNESS EDUCATION & QUIZ */}
      <section className="space-y-6">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#14532D]">
            <BookOpen className="w-4 h-4" /> Edukasi Warga & Pelajar IV Koto
          </span>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            Modul & Kuis Interaktif Kesiapsiagaan Bencana
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {EDU_MODULES.map((mod) => (
            <div
              key={mod.title}
              className="rounded-3xl bg-white border border-[#1C1917]/10 p-6 shadow-xs space-y-3"
            >
              <span className="inline-block px-3 py-1 rounded-full bg-[#14532D]/10 text-[#14532D] text-[11px] font-bold">
                {mod.tag}
              </span>
              <h3 className="font-editorial text-xl font-bold text-[#1C1917]">{mod.title}</h3>
              <ul className="space-y-2 text-xs text-[#1C1917]/80">
                {mod.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Interactive Quiz */}
        <div className="rounded-3xl bg-[#F4F0E8] border border-[#D97706]/35 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-editorial text-2xl font-bold text-[#7F1D1D] flex items-center gap-2">
                <Award className="w-6 h-6 text-[#D97706]" /> Kuis Uji Kesiapsiagaan Nagari Tangguh
              </h3>
              <p className="text-xs sm:text-sm text-[#1C1917]/70">
                Jawab 4 studi kasus mitigasi bencana khas IV Koto untuk meraih Lencana Warga Tangguh.
              </p>
            </div>
            {quizSubmitted && (
              <div className="px-4 py-2 rounded-2xl bg-[#14532D] text-white text-xs font-bold">
                Skor Anda: {quizScore} / {QUIZ_QUESTIONS.length} (
                {Math.round((quizScore / QUIZ_QUESTIONS.length) * 100)}%)
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {QUIZ_QUESTIONS.map((item, qIdx) => (
              <div
                key={qIdx}
                className="rounded-2xl bg-white border border-[#1C1917]/10 p-5 space-y-3"
              >
                <p className="text-sm font-bold text-[#1C1917]">
                  {qIdx + 1}. {item.q}
                </p>
                <div className="space-y-2">
                  {item.options.map((opt, optIdx) => {
                    const selected = answers[qIdx] === optIdx;
                    const isCorrect = optIdx === item.answer;
                    let tone = "bg-[#FAF9F6] border-[#1C1917]/15 text-[#1C1917]";
                    if (quizSubmitted) {
                      if (isCorrect) tone = "bg-emerald-50 border-[#14532D] text-[#14532D] font-semibold";
                      else if (selected) tone = "bg-red-50 border-[#DC2626] text-[#DC2626]";
                    } else if (selected) {
                      tone = "bg-[#7F1D1D] border-[#7F1D1D] text-white font-semibold";
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          !quizSubmitted && setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                        }
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all cursor-pointer ${tone}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="text-[11px] text-[#14532D] bg-emerald-50/70 p-2.5 rounded-xl">
                    <strong>Penjelasan:</strong> {item.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!quizSubmitted ? (
              <button
                type="button"
                onClick={() => setQuizSubmitted(true)}
                disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
                className="px-6 py-3 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1313] disabled:opacity-45 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                Periksa Jawaban & Lihat Skor ({Object.keys(answers).length}/{QUIZ_QUESTIONS.length})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setQuizSubmitted(false);
                }}
                className="px-6 py-3 rounded-xl bg-[#1C1917] text-white text-xs font-bold cursor-pointer"
              >
                Ulangi Kuis Kesiapsiagaan
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
