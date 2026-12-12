import React from "react";
import Link from "next/link";
import { MapPin, Phone, ShieldAlert, Mail, Bug } from "lucide-react";
import { MarawaStripe, SongketDivider } from "./MinangOrnaments";

export function Footer() {
  return (
    <footer className="no-print bg-[#1C1917] text-[#FAF9F6] songket-bg-dark mt-16">
      <MarawaStripe className="h-1.5" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo-agam.png"
                alt="Logo Kabupaten Agam"
                className="w-11 h-11 object-contain shrink-0"
              />
              <div>
                <h3 className="font-editorial text-xl font-bold text-[#FAF9F6]">
                  IV Koto · Tapak Koto
                </h3>
                <p className="text-xs text-[#F59E0B] font-semibold">
                  Enterprise Smart Nagari Ecosystem
                </p>
              </div>
            </div>
            <p className="text-sm text-[#FAF9F6]/70 leading-relaxed">
              Optimalisasi Potensi Nagari dan Rehabilitasi Pascabencana Melalui Integrasi Pariwisata Berbasis Digital Serta Pemberdayaan UMKM yang Mandiri dan Berkelanjutan.
            </p>
            <div className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-[#7F1D1D]/50 border border-[#D97706]/40 text-amber-200">
              KKN-PPM UGM Periode II 2027 · Kec. IV Koto, Agam
            </div>
          </div>

          {/* Portal Links */}
          <div>
            <h4 className="font-editorial text-base font-bold text-[#F59E0B] mb-4">
              Modul Ekosistem
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF9F6]/75">
              <li>
                <Link href="/peta-pintar" className="hover:text-[#F59E0B] transition-colors">
                  Peta Pintar & Live Route Tracer
                </Link>
              </li>
              <li>
                <Link href="/wisata" className="hover:text-[#F59E0B] transition-colors">
                  Pariwisata, E-Ticket & Pokdarwis
                </Link>
              </li>
              <li>
                <Link href="/umkm" className="hover:text-[#F59E0B] transition-colors">
                  Katalog UMKM & Pre-Order Nagari
                </Link>
              </li>
              <li>
                <Link href="/siaga-bencana" className="hover:text-[#F59E0B] transition-colors">
                  Pusat Siaga & Rehabilitasi Pascabencana
                </Link>
              </li>
              <li>
                <Link href="/tentang-kkn" className="hover:text-[#F59E0B] transition-colors">
                  Portal Transparansi & Jurnal KKN
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#F59E0B] transition-colors">
                  Dashboard Admin Nagari & KKN
                </Link>
              </li>
            </ul>
          </div>

          {/* 7 Nagari */}
          <div>
            <h4 className="font-editorial text-base font-bold text-[#F59E0B] mb-4">
              7 Nagari Kecamatan IV Koto
            </h4>
            <ul className="grid grid-cols-1 gap-2 text-sm text-[#FAF9F6]/75">
              {[
                "Nagari Koto Gadang",
                "Nagari Guguak Tabek Sarojo",
                "Nagari Sianok Anam Suku",
                "Nagari Koto Tuo",
                "Nagari Koto Panjang",
                "Nagari Balingka",
                "Nagari Sungai Landia",
              ].map((nag) => (
                <li key={nag} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                  {nag}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact, Emergency & Bug Reporting */}
          <div className="space-y-4">
            <h4 className="font-editorial text-base font-bold text-[#F59E0B]">
              Posko, Darurat & Dukungan Teknis
            </h4>
            <div className="space-y-2.5 text-sm text-[#FAF9F6]/80">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>
                  Kecamatan IV Koto (Kantor Camat di Balingka), Kabupaten Agam, Sumatera Barat 26161
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span>BPBD Agam 24 Jam: 0752-76395 · Puskesmas IV Koto: 0752-625119</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <a
                  href="mailto:tapakkoto@gmail.com"
                  className="hover:text-[#F59E0B] transition-colors"
                >
                  tapakkoto@gmail.com
                </a>
              </p>
              <p className="flex items-start gap-2.5">
                <Bug className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <a
                  href="https://wa.me/6282283125239?text=Halo%20Dafa%20NH%2C%20saya%20ingin%20melaporkan%20bug%20pada%20website%20Tapak%20Koto%20IV%20Koto%3A%20"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F59E0B] underline decoration-[#F59E0B]/50 underline-offset-4 transition-colors"
                >
                  Pelaporan Bug Website: 082283125239 (Dafa NH)
                </a>
              </p>
            </div>
            <Link
              href="/siaga-bencana"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold transition-colors"
            >
              <ShieldAlert className="w-4 h-4" />
              Lapor Kondisi Lapangan / Darurat
            </Link>
          </div>
        </div>

        <SongketDivider variant="light" className="my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FAF9F6]/65 text-center sm:text-left">
          <p>©Portal Smart Nagari Tapak Koto · KKN-PPM Universitas Gadjah Mada Periode II 2027.</p>
          <p>
            Dikembangkan oleh Dafa Novran Hasjrullah bersama Pemerintah Kecamatan IV Koto &amp; 7 Wali Nagari, Kabupaten Agam.
          </p>
        </div>
      </div>
    </footer>
  );
}
