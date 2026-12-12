"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  Menu,
  X,
  MapPin,
  ShieldAlert,
  LayoutDashboard,
  Compass,
  Store,
  BookOpen,
  Home,
  Play,
  Pause,
  Volume2,
  VolumeX,
} from "lucide-react";
import { MarawaStripe } from "./MinangOrnaments";
import { useCart } from "@/context/CartContext";
import { useHeroMedia } from "@/context/HeroMediaContext";

const NAV_LINKS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/peta-pintar", label: "Peta Pintar", icon: MapPin },
  { href: "/wisata", label: "Wisata", icon: Compass },
  { href: "/umkm", label: "UMKM", icon: Store },
  { href: "/siaga-bencana", label: "Siaga Bencana", icon: ShieldAlert },
  { href: "/tentang-kkn", label: "Jurnal KKN", icon: BookOpen },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalItems, setIsOpen } = useCart();
  const { isPaused, isMuted, togglePlayPause, toggleMute } = useHeroMedia();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#1C1917]/10 shadow-xs">
      <MarawaStripe className="h-[3px]" />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0 min-w-0">
          <img
            src="/images/logo-agam.png"
            alt="Logo Kabupaten Agam"
            className="w-8 h-8 object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
          />
          <div className="leading-tight min-w-0">
            <div className="font-editorial text-base sm:text-xl font-bold tracking-tight text-[#7F1D1D] flex items-center gap-1.5 whitespace-nowrap">
              <span>IV Koto</span>
              <span className="text-[9px] sm:text-[10px] font-sans font-bold uppercase tracking-wider sm:tracking-widest bg-[#D97706]/15 text-[#92400E] px-1.5 py-0.5 rounded shrink-0">
                Agam, Sumbar
              </span>
            </div>
            <p className="text-[11px] text-[#1C1917]/65 font-medium hidden sm:block truncate">
              Smart Nagari Ecosystem · KKN-PPM UGM 2027
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  active
                    ? "bg-[#7F1D1D] text-[#FAF9F6] shadow-xs"
                    : "text-[#1C1917]/80 hover:text-[#7F1D1D] hover:bg-[#7F1D1D]/5"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions + Hero Video Controls */}
        <div className="flex items-center gap-1.5 xl:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl border border-[#D97706]/35 bg-white hover:bg-amber-50 text-[#1C1917] text-xs xl:text-sm font-semibold transition-colors cursor-pointer"
            aria-label="Buka Keranjang Belanja UMKM"
          >
            <ShoppingBag className="w-4 h-4 text-[#7F1D1D]" />
            <span className="hidden sm:inline">Keranjang</span>
            {totalItems > 0 && (
              <span className="min-w-5 h-5 px-1 rounded-full bg-[#7F1D1D] text-white text-[11px] font-bold flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </button>

          <Link
            href="/admin"
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold transition-colors ${
              pathname.startsWith("/admin")
                ? "bg-[#14532D] text-white"
                : "bg-[#1C1917]/5 hover:bg-[#1C1917] hover:text-white text-[#1C1917]"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Admin</span>
          </Link>

          {/* Hero Video Controls (Desktop) */}
          <div className="hidden md:flex items-center gap-1.5 pl-1 border-l border-[#1C1917]/10">
            <button
              type="button"
              onClick={togglePlayPause}
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                isPaused
                  ? "bg-amber-50 border-[#D97706]/50 text-[#92400E]"
                  : "bg-white hover:bg-[#F4F0E8] border-[#1C1917]/15 text-[#1C1917]"
              }`}
              title={
                isPaused
                  ? "Putar Video Latar Beranda"
                  : "Mode Hemat Kuota (Jeda Video Latar)"
              }
              aria-label={isPaused ? "Putar Video" : "Mode Hemat Kuota"}
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <span className="hidden xl:inline whitespace-nowrap">Putar Video</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#7F1D1D] shrink-0" />
                  <span className="hidden xl:inline whitespace-nowrap">Mode Hemat Kuota</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                isMuted
                  ? "bg-white hover:bg-[#F4F0E8] border-[#1C1917]/15 text-[#1C1917]"
                  : "bg-emerald-50 border-[#14532D]/40 text-[#14532D]"
              }`}
              title={isMuted ? "Aktifkan Suara Alam Video" : "Matikan Suara Alam Video"}
              aria-label={isMuted ? "Suara Alam: Off" : "Suara Alam: On"}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <span className="hidden xl:inline whitespace-nowrap">Suara Alam: Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
                  <span className="hidden xl:inline whitespace-nowrap">Suara Alam: On</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl border border-[#1C1917]/15 text-[#1C1917] hover:bg-[#7F1D1D]/5 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#1C1917]/10 bg-[#FAF9F6] px-4 py-4 space-y-2 shadow-lg">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                  active
                    ? "bg-[#7F1D1D] text-white"
                    : "text-[#1C1917]/85 hover:bg-[#7F1D1D]/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D]/10 text-[#14532D]"
          >
            <LayoutDashboard className="w-4 h-4" />
            Dashboard Admin Nagari & KKN
          </Link>

          {/* Hero Video Controls inside Mobile Drawer */}
          <div className="pt-2 border-t border-[#1C1917]/10 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={togglePlayPause}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#1C1917]/15 bg-white text-xs font-semibold text-[#1C1917] cursor-pointer"
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Putar Video</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#7F1D1D]" />
                  <span>Mode Hemat Kuota</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#1C1917]/15 bg-white text-xs font-semibold text-[#1C1917] cursor-pointer"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Suara Alam: Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#14532D]" />
                  <span>Suara Alam: On</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
