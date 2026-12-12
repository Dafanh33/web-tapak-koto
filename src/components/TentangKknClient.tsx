"use client";

import React, { useState, useMemo } from "react";
import {
  Sprout,
  Cpu,
  Users,
  Stethoscope,
  Calendar,
  CheckCircle2,
  MapPin,
  Camera,
  GraduationCap,
  Layers,
  Target,
  Mail,
} from "lucide-react";
import { SongketDivider, SongketCornerAccent } from "./MinangOrnaments";

type ClusterKey = "Semua" | "Saintek" | "Soshum" | "Agro" | "Medika";

interface MainProgram {
  id: number;
  title: string;
  clusters: Exclude<ClusterKey, "Semua">[];
  sdgs: string[];
  nagariScope: string;
  summary: string;
  deliverables: string[];
  progress: number;
}

const CLUSTER_META: Record<
  Exclude<ClusterKey, "Semua">,
  { color: string; bgClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Saintek: { color: "#7F1D1D", bgClass: "bg-[#7F1D1D]/10 text-[#7F1D1D] border-[#7F1D1D]/25", icon: Cpu },
  Soshum: { color: "#D97706", bgClass: "bg-amber-100 text-[#92400E] border-amber-300", icon: Users },
  Agro: { color: "#14532D", bgClass: "bg-emerald-100 text-[#14532D] border-emerald-300", icon: Sprout },
  Medika: { color: "#DC2626", bgClass: "bg-red-100 text-[#DC2626] border-red-200", icon: Stethoscope },
};

const MAIN_PROGRAMS: MainProgram[] = [
  {
    id: 1,
    title:
      "Nagari Terintegrasi: Akselerasi Pariwisata, Ekonomi Kreatif, dan Promosi Digital Berbasis Potensi Lokal",
    clusters: ["Saintek", "Soshum", "Agro"],
    sdgs: ["SDG 8 · Pekerjaan Layak & Ekonomi", "SDG 12 · Konsumsi Berkelanjutan", "SDG 17 · Kemitraan"],
    nagariScope: "7 Nagari Kecamatan IV Koto",
    summary:
      "Integrasi ekosistem pariwisata berbasis digital melalui portal Smart Nagari Tapak Koto, Peta Pintar GIS, E-Ticket QR Pokdarwis, serta kurasi jalur heritage Koto Gadang dan Ngarai Sianok.",
    deliverables: [
      "Super-Portal Smart Nagari & Live Route Tracer GIS",
      "Sistem E-Retribusi QR Code & Pemandu Lokal Pokdarwis",
      "Katalog Digital Destinasi & Paket Eduwisata Lintas Nagari",
    ],
    progress: 96,
  },
  {
    id: 2,
    title:
      "UMKM Naik Kelas: Penguatan Legalitas, Keuangan, Branding, dan Kemitraan Usaha Berbasis Potensi Lokal",
    clusters: ["Saintek", "Soshum", "Medika", "Agro"],
    sdgs: ["SDG 1 · Tanpa Kemiskinan", "SDG 12 · Produksi Bertanggung Jawab", "SDG 17 · Kemitraan"],
    nagariScope: "Koto Gadang, Guguak Tabek Sarojo, Koto Tuo, Balingka, Sungai Landia",
    summary:
      "Pendampingan menyeluruh bagi pengrajin perak filigree, sulaman Suji Caia, bordir kerancang, kuliner Itiak Lado Hijau vakum, dan kopi Singgalang agar berdaya saing nasional.",
    deliverables: [
      "Pendampingan NIB, P-IRT, Sertifikasi Halal & Higienitas Pangan",
      "Katalog Digital Multi-UMKM, Foto Editorial & Pre-Order WhatsApp",
      "Pelatihan Pembukuan Keuangan & Pengemasan Tahan Simpan",
    ],
    progress: 94,
  },
  {
    id: 3,
    title:
      "Nagari Siaga: Penguatan Ketangguhan Bencana melalui Pemetaan Partisipatif, Jalur Evakuasi, dan Literasi Kesiapsiagaan Komunitas",
    clusters: ["Saintek", "Soshum", "Medika", "Agro"],
    sdgs: ["SDG 11 · Komunitas Tangguh", "SDG 13 · Penanganan Iklim", "SDG 15 · Ekosistem Daratan"],
    nagariScope: "Sianok Anam Suku, Balingka, Sungai Landia & 7 Nagari IV Koto",
    summary:
      "Penguatan rehabilitasi pascabencana galodo dan longsor melalui pemetaan partisipatif titik kumpul multi-ancaman berstandar BNPB, pemasangan rambu evakuasi, serta pelatihan PPGD KSB.",
    deliverables: [
      "Peta & Direktori Titik Evakuasi Multi-Ancaman (Gempa, Galodo, Longsor)",
      "Pemasangan Rambu Evakuasi Standar Nasional BNPB (SNI 7743)",
      "Dashboard Pemantauan Jalur, Cuaca Open-Meteo & Laporan Lapangan",
    ],
    progress: 95,
  },
  {
    id: 4,
    title:
      "Sekolah sebagai Ruang Tumbuh Generasi Unggul: Penguatan Kesadaran Bencana, Kesehatan, dan Karakter",
    clusters: ["Saintek", "Soshum", "Medika"],
    sdgs: ["SDG 3 · Kesehatan", "SDG 4 · Pendidikan Berkualitas", "SDG 11 · Sekolah Siaga"],
    nagariScope: "SD & SMP di 7 Nagari IV Koto",
    summary:
      "Edukasi interaktif Sekolah Siaga Bencana, simulasi penyelamatan gempa & galodo, literasi kesehatan remaja (PHBS & gizi seimbang), serta penguatan karakter berbasis sejarah tokoh Koto Gadang.",
    deliverables: [
      "Modul & Kuis Interaktif Kesiapsiagaan Bencana untuk Pelajar",
      "Simulasi Evakuasi Sekolah & Pelatihan P3K Dasar",
      "Edukasi PHBS, Kesehatan Gigi, Gizi & Literasi Digital",
    ],
    progress: 92,
  },
  {
    id: 5,
    title: "Nagari Mandiri Pangan Melalui Potensi Pertanian Lokal",
    clusters: ["Soshum", "Medika", "Agro"],
    sdgs: ["SDG 2 · Tanpa Kelaparan", "SDG 3 · Gizi Seimbang", "SDG 12 · Pangan Lokal"],
    nagariScope: "Koto Panjang, Balingka, Sungai Landia & Guguak Tabek Sarojo",
    summary:
      "Optimalisasi diversifikasi pangan keluarga berbasis komoditas lokal (pisang, beras, sayuran dataran tinggi, perikanan air tawar nila/mas) untuk ketahanan gizi dan pencegahan stunting.",
    deliverables: [
      "Pemanfaatan Pekarangan Pangan Lestari & Budidaya Nila/Mas",
      "Edukasi Olahan Pangan Lokal Bergizi bagi Ibu & Balita (Posyandu)",
      "Penguatan Rantai Pasok Hasil Tani Antar-Nagari",
    ],
    progress: 89,
  },
  {
    id: 6,
    title: "Nagari Bersih dan Lestari: Rehabilitasi Lingkungan dan Pengelolaan Sampah",
    clusters: ["Saintek", "Medika", "Agro"],
    sdgs: ["SDG 6 · Air Bersih & Sanitasi", "SDG 11 · Permukiman Lestari", "SDG 15 · Konservasi"],
    nagariScope: "Balingka, Sianok Anam Suku, Koto Gadang & Koto Tuo",
    summary:
      "Program rehabilitasi lingkungan pascabencana melalui konservasi vegetatif lereng rawan erosi, normalisasi drainase warga, sanitasi air bersih, dan pengelolaan sampah organik–anorganik terpadu.",
    deliverables: [
      "Penanaman Bibit Vetiver & Tanaman Konservasi Hulu Lereng Singgalang",
      "Sistem Pemilahan Sampah Rumah Tangga & Pengomposan Organik",
      "Edukasi Sanitasi Air Bersih di Kawasan Wisata & Pemukiman",
    ],
    progress: 88,
  },
  {
    id: 7,
    title: "Tani Lestari: Pertanian Berkelanjutan dan Pemetaan Komoditas",
    clusters: ["Saintek", "Medika", "Soshum", "Agro"],
    sdgs: ["SDG 2 · Pertanian Berkelanjutan", "SDG 8 · Ekonomi Tani", "SDG 15 · Ekosistem"],
    nagariScope: "Sungai Landia, Balingka, Koto Panjang & Koto Tuo",
    summary:
      "Pemetaan spasial komoditas unggulan tiap nagari (kopi Arabika, stroberi, kayu manis, pisang, hortikultura) disertai penerapan budidaya ramah lingkungan, pupuk organik, dan K3 petani.",
    deliverables: [
      "Peta Sebaran Komoditas Unggulan 7 Nagari Berbasis GIS",
      "SOP Petik Merah Kopi Arabika & Pengolahan Pupuk Hayati Organik",
      "Sosialisasi Keselamatan Kerja (K3) & Ergonomi Petani Dataran Tinggi",
    ],
    progress: 91,
  },
];

const TIMELINE = [
  {
    phase: "Tahap 1 · Mei – Juni 2027",
    title: "Survei Lapangan, Pemetaan Partisipatif & Koordinasi 7 Wali Nagari",
    desc: "Identifikasi langsung potensi geowisata, pendataan 298 UMKM warga, dan sinkronisasi data kebencanaan bersama Camat IV Koto (Balingka) & BPBD Agam.",
  },
  {
    phase: "Tahap 2 · Juli 2027 (Minggu 1–3)",
    title: "Penerjunan Tim Multidisiplin & Produksi Aset Digital",
    desc: "Pembangunan ekosistem digital Tapak Koto, sesi foto katalog pengrajin perak/sulaman, pemetaan GPS titik evakuasi multi-ancaman, dan pelatihan Pokdarwis.",
  },
  {
    phase: "Tahap 3 · Juli – Agustus 2027 (Minggu 4–6)",
    title: "Implementasi 7 Program Utama, Simulasi Siaga & Launching Portal",
    desc: "Peluncuran E-Ticket QR wisata, uji coba simulasi evakuasi bersama sekolah & KSB, bazar UMKM 7 Nagari, serta pelatihan Admin Nagari.",
  },
  {
    phase: "Tahap 4 · Akhir Agustus 2027",
    title: "Serah Terima Sistem & Keberlanjutan Mandiri Nagari",
    desc: "Penyerahan penuh kendali Dashboard Admin Tapak Koto kepada Pemerintah Kecamatan IV Koto, Pokdarwis, dan koperasi UMKM agar berkelanjutan.",
  },
];

const GALLERY = [
  {
    img: "/images/janjang-koto-gadang.jpg",
    title: "Pemetaan Jalur Geowisata Janjang Koto Gadang",
    tag: "Saintek & Pokdarwis",
  },
  {
    img: "/images/bros-perak-filigree.jpg",
    title: "Dokumentasi & Digitalisasi Maestro Perak Filigree",
    tag: "Klaster Soshum",
  },
  {
    img: "/images/agrowisata-sungai-landia.jpg",
    title: "Pendampingan Petik Merah Kopi Lereng Singgalang",
    tag: "Klaster Agro",
  },
  {
    img: "/images/itiak-lado-hijau.jpg",
    title: "Uji Higienitas & Pengemasan Vakum Kuliner Nagari",
    tag: "Agro & Medika",
  },
  {
    img: "/images/waterfall-balingka.jpg",
    title: "Pemasangan Rambu Pantau Hulu Sarasah Balingka",
    tag: "Siaga Bencana",
  },
  {
    img: "/images/koto-gadang-heritage.jpg",
    title: "Kurasi Arsip Sejarah & Heritage Walk Koto Gadang",
    tag: "Budaya & Sejarah",
  },
];

const CLUSTER_FILTERS: ClusterKey[] = ["Semua", "Saintek", "Soshum", "Agro", "Medika"];

export function TentangKknClient() {
  const [selectedCluster, setSelectedCluster] = useState<ClusterKey>("Semua");

  const filteredPrograms = useMemo(() => {
    if (selectedCluster === "Semua") return MAIN_PROGRAMS;
    return MAIN_PROGRAMS.filter((p) => p.clusters.includes(selectedCluster));
  }, [selectedCluster]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Header */}
      <div className="relative rounded-3xl bg-[#7F1D1D] text-[#FAF9F6] songket-bg-dark p-8 sm:p-12 shadow-xl overflow-hidden">
        <SongketCornerAccent className="absolute top-0 right-0" />
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D97706]/30 border border-[#F59E0B]/40 text-[#F59E0B] text-xs font-bold uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" /> Portal Transparansi &amp; Jurnal Pengabdian
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
            KKN-PPM UGM Periode II 2027 — Unit &ldquo;Tapak Koto&rdquo;
          </h1>
          <p className="text-sm sm:text-base text-[#FAF9F6]/85 leading-relaxed">
            <strong>Tema Besar:</strong> &ldquo;Optimalisasi Potensi Nagari dan Rehabilitasi Pascabencana Melalui Integrasi Pariwisata Berbasis Digital Serta Pemberdayaan UMKM yang Mandiri dan Berkelanjutan.&rdquo;
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/20">
              <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" /> Kecamatan IV Koto, Kabupaten Agam, Sumbar
            </span>
            <a
              href="mailto:tapakkoto@gmail.com"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#F59E0B]" /> tapakkoto@gmail.com
            </a>
          </div>
        </div>
      </div>

      {/* 7 PROGRAM KERJA UTAMA & KLASTER SDGs */}
      <section className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#14532D]">
              <Target className="w-4 h-4" /> Matriks 7 Program Kerja Utama &amp; SDGs
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917] mt-1">
              Sinergi Lintas Klaster KKN-PPM UGM Tapak Koto 2027
            </h2>
            <p className="text-xs sm:text-sm text-[#1C1917]/70 mt-1.5">
              Telusuri 7 program kerja utama yang dirancang secara kolaboratif oleh 4 klaster keilmuan (Saintek, Soshum, Agro, Medika) selaras dengan target Tujuan Pembangunan Berkelanjutan (SDGs).
            </p>
          </div>

          {/* Cluster Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#1C1917]/60 inline-flex items-center gap-1 mr-1">
              <Layers className="w-3.5 h-3.5" /> Filter Klaster:
            </span>
            {CLUSTER_FILTERS.map((cl) => {
              const active = selectedCluster === cl;
              const count =
                cl === "Semua"
                  ? MAIN_PROGRAMS.length
                  : MAIN_PROGRAMS.filter((p) => p.clusters.includes(cl)).length;
              return (
                <button
                  key={cl}
                  type="button"
                  onClick={() => setSelectedCluster(cl)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? "bg-[#7F1D1D] text-white border-[#7F1D1D] shadow-md"
                      : "bg-white hover:bg-[#F4F0E8] text-[#1C1917] border-[#1C1917]/15"
                  }`}
                >
                  <span>{cl}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active ? "bg-white/20 text-white" : "bg-[#1C1917]/8 text-[#1C1917]/70"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Program Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredPrograms.map((prog) => (
            <div
              key={prog.id}
              className="relative rounded-3xl bg-white border border-[#D97706]/30 shadow-sm hover:shadow-xl transition-all p-6 sm:p-7 flex flex-col justify-between gap-5 overflow-hidden"
            >
              <span className="font-editorial text-6xl font-bold text-[#D97706]/10 absolute top-3 right-5 pointer-events-none select-none">
                0{prog.id}
              </span>

              <div className="space-y-4 relative z-10">
                {/* Cluster Badges */}
                <div className="flex flex-wrap items-center gap-1.5 pr-12">
                  {prog.clusters.map((cl) => {
                    const meta = CLUSTER_META[cl];
                    const Icon = meta.icon;
                    return (
                      <span
                        key={cl}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold ${meta.bgClass}`}
                      >
                        <Icon className="w-3 h-3" /> {cl}
                      </span>
                    );
                  })}
                </div>

                {/* Title & Scope */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[#7F1D1D] inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {prog.nagariScope}
                  </p>
                  <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#1C1917] leading-snug">
                    {prog.id}. {prog.title}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-[#1C1917]/75 leading-relaxed">
                  {prog.summary}
                </p>

                {/* SDGs Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {prog.sdgs.map((sdg) => (
                    <span
                      key={sdg}
                      className="px-2.5 py-1 rounded-lg bg-[#14532D]/8 border border-[#14532D]/20 text-[11px] font-semibold text-[#14532D]"
                    >
                      {sdg}
                    </span>
                  ))}
                </div>

                {/* Deliverables */}
                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#1C1917]/10 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C1917]/55">
                    Luaran &amp; Aksi Lapangan
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#1C1917]/80">
                    {prog.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#D97706] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-1.5 pt-2 border-t border-[#1C1917]/10">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-[#14532D] inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Progres Implementasi
                  </span>
                  <span className="text-[#7F1D1D]">{prog.progress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#1C1917]/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7F1D1D] to-[#D97706]"
                    style={{ width: `${prog.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <SongketDivider />

      {/* Linimasa Kegiatan */}
      <section className="space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#7F1D1D]">
            <Calendar className="w-4 h-4" /> Roadmap Pengabdian
          </span>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            Linimasa Pelaksanaan KKN Tapak Koto 2027
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {TIMELINE.map((t, idx) => (
            <div
              key={t.phase}
              className="rounded-3xl bg-white border border-[#1C1917]/10 p-6 shadow-xs relative overflow-hidden"
            >
              <span className="font-editorial text-5xl font-bold text-[#D97706]/15 absolute top-3 right-4">
                0{idx + 1}
              </span>
              <span className="inline-block px-2.5 py-1 rounded-full bg-[#7F1D1D]/10 text-[#7F1D1D] text-[11px] font-bold mb-3">
                {t.phase}
              </span>
              <h3 className="font-editorial text-lg font-bold text-[#1C1917] mb-2">{t.title}</h3>
              <p className="text-xs text-[#1C1917]/75 leading-relaxed">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Galeri Dokumentasi */}
      <section className="space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#14532D]">
            <Camera className="w-4 h-4" /> Dokumentasi Lapangan
          </span>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            Galeri Pengabdian Masyarakat IV Koto
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {GALLERY.map((item) => (
            <div
              key={item.title}
              className="group rounded-3xl overflow-hidden bg-white border border-[#1C1917]/10 shadow-xs"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={item.img}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#1C1917]/80 text-[#F59E0B] text-[10px] font-bold">
                  {item.tag}
                </span>
              </div>
              <div className="p-4">
                <p className="font-editorial text-base font-bold text-[#1C1917]">{item.title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
