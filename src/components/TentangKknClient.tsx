"use client";

import React, { useState } from "react";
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
} from "lucide-react";
import { SongketDivider, SongketCornerAccent } from "./MinangOrnaments";

const CLUSTERS = [
  {
    id: "agro",
    name: "Klaster Agro",
    icon: Sprout,
    color: "#14532D",
    lead: "Pertanian, Kehutanan, Peternakan & Teknologi Pertanian",
    programs: [
      {
        title: "Hilirisasi Kopi Arabika & Kawa Daun Sungai Landia",
        nagari: "Nagari Sungai Landia & Balingka",
        progress: 92,
        output: "SOP petik merah, roasting standar spesialti, kemasan valve modern.",
      },
      {
        title: "Rehabilitasi Lahan & Konservasi Hulu Lereng Singgalang",
        nagari: "Nagari Balingka & Koto Panjang",
        progress: 85,
        output: "Penanaman 1.500 bibit vetiver & kayu manis penahan erosi pascabencana.",
      },
      {
        title: "Teknologi Kemasan Vakum Steril Itiak Lado Hijau",
        nagari: "Nagari Koto Gadang & Guguak Tabek Sarojo",
        progress: 96,
        output: "Perpanjangan daya simpan 30 hari & pendampingan P-IRT/Halal.",
      },
    ],
  },
  {
    id: "saintek",
    name: "Klaster Saintek",
    icon: Cpu,
    color: "#7F1D1D",
    lead: "Teknik, MIPA, Geografi & Sistem Informasi",
    programs: [
      {
        title: "Pengembangan Super-Portal & GIS Peta Pintar Tapak Koto",
        nagari: "Seluruh 7 Nagari IV Koto",
        progress: 100,
        output: "Web App Fullstack, Live Route Tracer, E-Ticket QR & Dashboard Admin.",
      },
      {
        title: "Pemetaan Zona Rawan Longsor & Jalur Evakuasi Digital",
        nagari: "Sianok Anam Suku, Balingka & Koto Gadang",
        progress: 94,
        output: "Peta kontur 3D & pemasangan 28 papan rambu titik kumpul evakuasi.",
      },
      {
        title: "Sensor Telemetri Curah Hujan & Alarm Debit Sungai Hulu",
        nagari: "Nagari Balingka & Sianok",
        progress: 88,
        output: "Integrasi pembacaan curah hujan ke dashboard Siaga Bencana.",
      },
    ],
  },
  {
    id: "soshum",
    name: "Klaster Soshum",
    icon: Users,
    color: "#D97706",
    lead: "Ekonomika & Bisnis, Ilmu Budaya, Fisipol, Hukum & Psikologi",
    programs: [
      {
        title: "Digital Branding & Katalog Ekspor Perak Filigree & Suji Caia",
        nagari: "Nagari Koto Gadang & Koto Tuo",
        progress: 95,
        output: "Foto katalog editorial, narasi sejarah Amai Setia, integrasi pre-order WA.",
      },
      {
        title: "Kurasi Jalur Heritage Walk Tokoh Bangsa Koto Gadang",
        nagari: "Nagari Koto Gadang",
        progress: 90,
        output: "Buku saku pemandu Pokdarwis & modul tur edukasi pelajar.",
      },
      {
        title: "Pendampingan Psikososial & Tata Kelola Koperasi UMKM",
        nagari: "Nagari Balingka & Guguak Tabek Sarojo",
        progress: 91,
        output: "Pelatihan pembukuan digital untuk 60+ pelaku UMKM perempuan.",
      },
    ],
  },
  {
    id: "medika",
    name: "Klaster Medika",
    icon: Stethoscope,
    color: "#DC2626",
    lead: "Kedokteran, Kesehatan Masyarakat, Keperawatan, Farmasi & Gizi",
    programs: [
      {
        title: "Pelatihan Pertolongan Pertama Gawat Darurat (PPGD) KSB Nagari",
        nagari: "Nagari Balingka, Sianok & Koto Tuo",
        progress: 93,
        output: "Simulasi evakuasi cedera & integrasi alur rujukan Puskesmas IV Koto.",
      },
      {
        title: "Edukasi Sekolah Siaga Bencana & Sanitasi Air Bersih",
        nagari: "SD & SMP di 7 Nagari IV Koto",
        progress: 97,
        output: "420 siswa terlatih simulasi gempa/galodo & pengolahan air layak minum.",
      },
      {
        title: "Posyandu Terpadu & Uji Higienitas Pangan UMKM",
        nagari: "Guguak Tabek Sarojo & Koto Panjang",
        progress: 89,
        output: "Pemeriksaan kesehatan lansia & sertifikasi higienitas dapur UMKM.",
      },
    ],
  },
];

const TIMELINE = [
  {
    phase: "Tahap 1 · Mei – Juni 2027",
    title: "Survei Lapangan, Pemetaan Partisipatif & Koordinasi 7 Wali Nagari",
    desc: "Identifikasi langsung potensi geowisata, pendataan 298 UMKM warga, dan sinkronisasi data kebencanaan bersama Camat IV Koto & BPBD Agam.",
  },
  {
    phase: "Tahap 2 · Juli 2027 (Minggu 1–3)",
    title: "Penerjunan Tim Multidisiplin & Produksi Aset Digital",
    desc: "Pembangunan ekosistem digital Tapak Koto, sesi foto katalog pengrajin perak/sulaman, pemetaan GPS titik evakuasi, dan pelatihan Pokdarwis.",
  },
  {
    phase: "Tahap 3 · Juli – Agustus 2027 (Minggu 4–6)",
    title: "Implementasi Lapangan, Simulasi Siaga Bencana & Launching Portal",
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
    img: "/images/hero-ngarai.jpg",
    title: "Pemetaan Jalur Geowisata Janjang Koto Gadang",
    tag: "Saintek & Pokdarwis",
  },
  {
    img: "/images/koto-gadang-silver.jpg",
    title: "Dokumentasi & Digitalisasi Maestro Perak Filigree",
    tag: "Klaster Soshum",
  },
  {
    img: "/images/agrowisata-singgalang.jpg",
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

export function TentangKknClient() {
  const [activeCluster, setActiveCluster] = useState(CLUSTERS[0].id);
  const current = CLUSTERS.find((c) => c.id === activeCluster) || CLUSTERS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Header */}
      <div className="relative rounded-3xl bg-[#7F1D1D] text-[#FAF9F6] songket-bg-dark p-8 sm:p-12 shadow-xl overflow-hidden">
        <SongketCornerAccent className="absolute top-0 right-0" />
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D97706]/30 border border-[#F59E0B]/40 text-[#F59E0B] text-xs font-bold uppercase tracking-wider">
            <GraduationCap className="w-4 h-4" /> Portal Transparansi & Jurnal Pengabdian
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
            KKN-PPM UGM Periode II 2027 — Unit &ldquo;Tapak Koto&rdquo;
          </h1>
          <p className="text-sm sm:text-base text-[#FAF9F6]/85 leading-relaxed">
            <strong>Tema Besar:</strong> &ldquo;Optimalisasi Potensi Nagari dan Rehabilitasi Pascabencana Melalui Integrasi Pariwisata Berbasis Digital Serta Pemberdayaan UMKM yang Mandiri dan Berkelanjutan&rdquo; di Kecamatan IV Koto, Kabupaten Agam, Sumatera Barat.
          </p>
        </div>
      </div>

      {/* Program Kerja per Klaster */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#14532D]">
            Sinergi 4 Klaster Multidisiplin
          </span>
          <h2 className="font-editorial text-3xl font-bold text-[#1C1917] mt-1">
            Program Kerja Unggulan per Klaster
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {CLUSTERS.map((cl) => {
            const Icon = cl.icon;
            const active = cl.id === activeCluster;
            return (
              <button
                key={cl.id}
                type="button"
                onClick={() => setActiveCluster(cl.id)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? "bg-[#1C1917] text-white border-[#1C1917] shadow-lg"
                    : "bg-white hover:bg-[#F4F0E8] text-[#1C1917] border-[#1C1917]/10"
                }`}
              >
                <Icon
                  className="w-6 h-6 mb-2"
                  style={{ color: active ? "#F59E0B" : cl.color }}
                />
                <p className="font-editorial text-lg font-bold">{cl.name}</p>
                <p className={`text-[11px] mt-0.5 ${active ? "text-white/70" : "text-[#1C1917]/60"}`}>
                  {cl.programs.length} Program Prioritas
                </p>
              </button>
            );
          })}
        </div>

        <div className="rounded-3xl bg-white border border-[#D97706]/30 shadow-lg p-6 sm:p-8 space-y-5">
          <div className="border-b border-[#1C1917]/10 pb-4">
            <h3 className="font-editorial text-2xl font-bold" style={{ color: current.color }}>
              {current.name}
            </h3>
            <p className="text-xs sm:text-sm text-[#1C1917]/65">{current.lead}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {current.programs.map((prog) => (
              <div
                key={prog.title}
                className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#1C1917]/10 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-[#7F1D1D] inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {prog.nagari}
                  </span>
                  <h4 className="font-editorial text-lg font-bold text-[#1C1917]">
                    {prog.title}
                  </h4>
                  <p className="text-xs text-[#1C1917]/75 leading-relaxed">{prog.output}</p>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-[#14532D] inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Capaian
                    </span>
                    <span>{prog.progress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#1C1917]/10 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${prog.progress}%`, backgroundColor: current.color }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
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
