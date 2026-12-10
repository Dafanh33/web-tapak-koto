"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingBag,
  MessageCircle,
  CheckCircle2,
  MapPin,
  HeartHandshake,
  UserCheck,
  ShieldCheck,
} from "lucide-react";
import type { UmkmProductSeed } from "@/lib/seed-data";
import { formatRupiah } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { SongketCornerAccent } from "./MinangOrnaments";

export function UmkmDetailClient({ product }: { product: UmkmProductSeed }) {
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);

  const directWa = `https://wa.me/${product.artisanPhone}?text=${encodeURIComponent(
    `Assalamu'alaikum ${product.artisanName},\nSaya tertarik memesan ${product.name} sebanyak ${qty} ${product.unit} (${formatRupiah(
      product.price * qty
    )}) dari Portal Tapak Koto IV Koto. Apakah stok tersedia?`
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        href="/umkm"
        className="inline-flex items-center gap-2 text-xs font-bold text-[#7F1D1D] hover:text-[#D97706]"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali ke Katalog UMKM
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Product Image */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-3xl overflow-hidden border border-[#1C1917]/10 shadow-xl bg-white">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-[360px] sm:h-[440px] object-cover"
            />
          </div>

          {/* Post-Disaster Resilience Story */}
          <div className="relative rounded-3xl bg-[#7F1D1D] text-[#FAF9F6] songket-bg-dark p-6 sm:p-7 shadow-xl overflow-hidden">
            <SongketCornerAccent className="absolute top-0 right-0" />
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D97706]/30 border border-[#F59E0B]/40 text-[#F59E0B] text-xs font-bold mb-3">
              <HeartHandshake className="w-4 h-4" /> Cerita Bangkit Pascabencana
            </div>
            <h2 className="font-editorial text-2xl font-bold mb-2">
              Ketangguhan Ekonomi Warga {product.nagariName.replace("Nagari ", "")}
            </h2>
            <p className="text-sm text-[#FAF9F6]/85 leading-relaxed">
              {product.resilienceStory}
            </p>
          </div>
        </div>

        {/* Details & Ordering */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#7F1D1D]/10 text-[#7F1D1D] text-xs font-bold">
                {product.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#14532D]/10 text-[#14532D] text-xs font-bold inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {product.nagariName}
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-100 text-[#92400E] text-xs font-bold inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Terverifikasi Nagari
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1917]">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-2 pt-1">
              <span className="font-editorial text-3xl font-bold text-[#7F1D1D]">
                {formatRupiah(product.price)}
              </span>
              <span className="text-sm text-[#1C1917]/60">/ {product.unit}</span>
              <span className="ml-auto text-xs font-bold text-[#14532D] bg-emerald-50 px-2.5 py-1 rounded-full">
                Stok: {product.stock} · Terjual {product.salesCount}+
              </span>
            </div>

            <p className="text-sm sm:text-base text-[#1C1917]/80 leading-relaxed pt-2">
              {product.description}
            </p>
          </div>

          {/* Specs */}
          <div className="p-5 rounded-2xl bg-white border border-[#1C1917]/10 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]/60">
              Spesifikasi Bahan & Keaslian
            </h3>
            <ul className="space-y-2">
              {product.specs.map((spec) => (
                <li key={spec} className="text-sm text-[#1C1917]/85 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Artisan Profile */}
          <div className="p-5 rounded-2xl bg-[#F4F0E8] border border-[#D97706]/30 space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#7F1D1D] text-white flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-[#1C1917]">{product.artisanName}</p>
                <p className="text-xs text-[#7F1D1D] font-semibold">{product.artisanRole}</p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#1C1917]/80 leading-relaxed pt-1">
              {product.artisanStory}
            </p>
          </div>

          {/* Add to Cart / Pre-Order Controls */}
          <div className="p-5 rounded-3xl bg-white border border-[#D97706]/35 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917]/60">
                Jumlah Pesanan
              </span>
              <div className="inline-flex items-center rounded-xl border border-[#1C1917]/15 bg-[#FAF9F6]">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="px-3.5 py-2 font-bold hover:bg-black/5 cursor-pointer"
                >
                  −
                </button>
                <span className="px-4 py-2 text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="px-3.5 py-2 font-bold hover:bg-black/5 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => addToCart(product, qty)}
                className="flex-1 py-3.5 px-5 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1313] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" /> Tambah ke Keranjang (
                {formatRupiah(product.price * qty)})
              </button>
              <a
                href={directWa}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 px-5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> Chat Pengrajin
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
