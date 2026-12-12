"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  ShoppingBag,
  Store,
  PlusCircle,
  X,
  CheckCircle2,
  MapPin,
  Sparkles,
  Loader2,
  HeartHandshake,
  Upload,
  ImagePlus,
} from "lucide-react";
import type { UmkmProductSeed, NagariSeed } from "@/lib/seed-data";
import { formatRupiah } from "@/lib/format";
import { useCart } from "@/context/CartContext";

const UMKM_CATEGORIES = [
  "Semua",
  "Kerajinan Perak",
  "Sulaman & Tenun",
  "Kuliner & Oleh-oleh",
  "Kopi & Agrikultur",
  "Madu & Herbal",
];

export function UmkmCatalogClient({
  products,
  nagaris,
}: {
  products: UmkmProductSeed[];
  nagaris: NagariSeed[];
}) {
  const { addToCart, setIsOpen, totalItems } = useCart();
  const [category, setCategory] = useState("Semua");
  const [nagariFilter, setNagariFilter] = useState("Semua");
  const [search, setSearch] = useState("");

  // Citizen UMKM registration modal
  const [regOpen, setRegOpen] = useState(false);
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);
  const [regError, setRegError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    category: "Kuliner & Oleh-oleh",
    nagariId: nagaris[0]?.id || "nag-koto-gadang",
    artisanName: "",
    artisanPhone: "",
    price: 65000,
    unit: "pcs",
    description: "",
    resilienceStory: "",
    imageUrl: "",
  });

  const compressImageForUpload = async (file: File): Promise<File> => {
    if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
    return new Promise((resolve) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        const maxDim = 1024;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const base = file.name.replace(/\.[^.]+$/, "") || "produk-umkm";
            resolve(new File([blob], `${base}.jpg`, { type: "image/jpeg" }));
          },
          "image/jpeg",
          0.78
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(file);
      };
      img.src = objUrl;
    });
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setRegError(null);
    setUploadingImg(true);
    try {
      const file = await compressImageForUpload(rawFile);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, imageUrl: data.url }));
        return;
      }
      throw new Error(data.error || "Upload gagal");
    } catch {
      // Fallback to compressed base64 Data URL preview if server upload fails
      const file = await compressImageForUpload(rawFile);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setForm((prev) => ({ ...prev, imageUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingImg(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = category === "Semua" || p.category === category;
      const nagOk = nagariFilter === "Semua" || p.nagariId === nagariFilter;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.artisanName.toLowerCase().includes(q) ||
        p.nagariName.toLowerCase().includes(q);
      return catOk && nagOk && qOk;
    });
  }, [products, category, nagariFilter, search]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegSubmitting(true);
    setRegError(null);
    try {
      const nag = nagaris.find((n) => n.id === form.nagariId);
      const res = await fetch("/api/umkm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          nagariName: nag?.name || "Nagari Koto Gadang",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim pendaftaran.");
      setRegSuccess(
        data.message ||
          "Pendaftaran UMKM berhasil dikirim dan menunggu verifikasi Admin Nagari!"
      );
      setForm({
        name: "",
        category: "Kuliner & Oleh-oleh",
        nagariId: nagaris[0]?.id || "nag-koto-gadang",
        artisanName: "",
        artisanPhone: "",
        price: 65000,
        unit: "pcs",
        description: "",
        resilienceStory: "",
        imageUrl: "",
      });
    } catch (err) {
      setRegError((err as Error).message);
    } finally {
      setRegSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Banner Header */}
      <div className="rounded-3xl bg-gradient-to-br from-[#14532D] via-[#14532D] to-[#7F1D1D] text-[#FAF9F6] songket-bg-dark p-8 sm:p-10 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#F59E0B]">
              <Store className="w-4 h-4" /> Katalog Digital & Pre-Order Multi-UMKM
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-tight">
              Karya Pengrajin & Kuliner Unggulan 7 Nagari
            </h1>
            <p className="text-sm sm:text-base text-[#FAF9F6]/85 leading-relaxed">
              Belanja langsung dari maestro perak filigree Koto Gadang, kelompok penyulam Amai Setia, petani kopi lereng Singgalang, hingga kuliner khas Guguak Tabek Sarojo. Pesan multi-pengrajin dalam satu keranjang!
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setRegSuccess(null);
                setRegError(null);
                setRegOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" /> Daftarkan UMKM Baru
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" /> Keranjang ({totalItems})
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#7F1D1D] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari perak, sulaman, kopi, itiak, keripik, madu..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#FAF9F6] text-[#1C1917] text-sm focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={nagariFilter}
              onChange={(e) => setNagariFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] text-[#1C1917] text-sm font-semibold focus:outline-none"
            >
              <option value="Semua">Semua 7 Nagari IV Koto</option>
              {nagaris.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-4 flex items-center gap-1.5 overflow-x-auto pb-1">
            {UMKM_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  category === cat
                    ? "bg-[#D97706] text-white"
                    : "bg-white/12 text-white/85 hover:bg-white/20"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((product) => (
          <div
            key={product.id}
            className="rounded-3xl bg-white border border-[#1C1917]/10 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col"
          >
            <div className="relative h-52 overflow-hidden">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#1C1917]/80 text-white text-[10px] font-bold">
                {product.category}
              </span>
              <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[#FAF9F6]/95 text-[#7F1D1D] text-[10px] font-bold inline-flex items-center gap-1 shadow-xs">
                <MapPin className="w-3 h-3" /> {product.nagariName}
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-[#14532D] line-clamp-1">
                  {product.artisanName}
                </p>
                <Link href={`/umkm/${product.slug}`}>
                  <h2 className="font-editorial text-xl font-bold text-[#1C1917] hover:text-[#7F1D1D] transition-colors line-clamp-2">
                    {product.name}
                  </h2>
                </Link>
                <p className="text-xs text-[#1C1917]/65 line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
                <div className="pt-1 flex items-center gap-1.5 text-[11px] text-[#92400E] bg-amber-50 px-2.5 py-1.5 rounded-lg border border-amber-200/70">
                  <HeartHandshake className="w-3.5 h-3.5 shrink-0 text-[#D97706]" />
                  <span className="line-clamp-1">Kisah Bangkit Pascabencana tersedia</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1C1917]/10 space-y-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="font-editorial text-xl font-bold text-[#7F1D1D]">
                      {formatRupiah(product.price)}
                    </span>
                    <span className="text-[11px] text-[#1C1917]/55 ml-1">/ {product.unit}</span>
                  </div>
                  <span className="text-[11px] text-[#1C1917]/55 font-semibold">
                    Terjual {product.salesCount}+
                  </span>
                </div>

                <div className="flex gap-2">
                  <Link
                    href={`/umkm/${product.slug}`}
                    className="flex-1 py-2.5 px-3 rounded-xl border border-[#7F1D1D]/25 hover:bg-[#7F1D1D]/5 text-[#7F1D1D] text-xs font-bold text-center transition-colors"
                  >
                    Kisah & Detail
                  </Link>
                  <button
                    type="button"
                    onClick={() => addToCart(product, 1)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> + Keranjang
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Citizen Self-Registration Modal */}
      {regOpen && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FAF9F6] border border-[#D97706]/40 shadow-2xl">
            <div className="px-6 py-4 bg-[#7F1D1D] text-white flex items-center justify-between sticky top-0 z-10">
              <div>
                <h2 className="font-editorial text-xl font-bold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#F59E0B]" /> Daftarkan UMKM Baru (Mandiri Warga)
                </h2>
                <p className="text-xs text-white/75">
                  Khusus pelaku usaha & pengrajin 7 Nagari Kecamatan IV Koto
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRegOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {regSuccess ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-[#14532D] flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="font-editorial text-2xl font-bold text-[#14532D]">
                    Pengajuan UMKM Diterima!
                  </h3>
                  <p className="text-sm text-[#1C1917]/75 max-w-md mx-auto">{regSuccess}</p>
                  <button
                    type="button"
                    onClick={() => setRegOpen(false)}
                    className="px-6 py-2.5 rounded-xl bg-[#7F1D1D] text-white text-xs font-bold cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  {regError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                      {regError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold block mb-1">Nama Produk Unggulan</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="cth: Kue Sapik Koto Tuo"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold block mb-1">Kategori Usaha</label>
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                      >
                        {UMKM_CATEGORIES.filter((c) => c !== "Semua").map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold block mb-1">Asal Nagari</label>
                      <select
                        value={form.nagariId}
                        onChange={(e) => setForm({ ...form, nagariId: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                      >
                        {nagaris.map((n) => (
                          <option key={n.id} value={n.id}>
                            {n.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold block mb-1">Nama Pemilik / Kelompok</label>
                      <input
                        type="text"
                        required
                        value={form.artisanName}
                        onChange={(e) => setForm({ ...form, artisanName: e.target.value })}
                        placeholder="cth: Ibu Asni (Dapur Koto)"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold block mb-1">No. WhatsApp Usaha</label>
                      <input
                        type="tel"
                        required
                        value={form.artisanPhone}
                        onChange={(e) => setForm({ ...form, artisanPhone: e.target.value })}
                        placeholder="0812..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold block mb-1">Harga (Rp)</label>
                      <input
                        type="number"
                        required
                        min={5000}
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold block mb-1">Satuan</label>
                      <input
                        type="text"
                        required
                        value={form.unit}
                        onChange={(e) => setForm({ ...form, unit: e.target.value })}
                        placeholder="pack / pcs / botol"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">Deskripsi Singkat Produk</label>
                    <textarea
                      rows={2}
                      required
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Jelaskan bahan baku, keunikan, dan daya tahan produk..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1.5">
                      Upload Foto Produk (Untuk Ditinjau Admin Nagari)
                    </label>
                    <div className="rounded-2xl border-2 border-dashed border-[#D97706]/45 bg-white p-4">
                      {form.imageUrl ? (
                        <div className="flex items-center gap-4">
                          <img
                            src={form.imageUrl}
                            alt="Preview Foto Produk UMKM"
                            className="w-24 h-24 rounded-xl object-cover border border-[#1C1917]/15 shrink-0"
                          />
                          <div className="flex-1 space-y-2">
                            <p className="text-xs font-semibold text-[#14532D] flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" /> Foto produk siap dikirim!
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <label className="px-3 py-1.5 rounded-lg bg-[#F4F0E8] hover:bg-[#D97706] hover:text-white text-xs font-bold cursor-pointer transition-colors">
                                Ganti Foto
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handlePhotoSelect}
                                  className="hidden"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => setForm((prev) => ({ ...prev, imageUrl: "" }))}
                                className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 text-xs font-bold cursor-pointer"
                              >
                                Hapus
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center gap-2 py-3 text-center cursor-pointer hover:bg-[#FAF9F6] rounded-xl transition-colors">
                          {uploadingImg ? (
                            <Loader2 className="w-7 h-7 text-[#D97706] animate-spin" />
                          ) : (
                            <ImagePlus className="w-7 h-7 text-[#7F1D1D]" />
                          )}
                          <div>
                            <p className="text-xs font-bold text-[#1C1917] inline-flex items-center gap-1.5">
                              <Upload className="w-3.5 h-3.5 text-[#D97706]" />
                              {uploadingImg
                                ? "Mengunggah foto produk..."
                                : "Pilih Foto Produk (JPG, PNG, WEBP · Maks 5MB)"}
                            </p>
                            <p className="text-[11px] text-[#1C1917]/55 mt-0.5">
                              Preview foto langsung tampil dan ditinjau Admin saat verifikasi.
                            </p>
                          </div>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoSelect}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">
                      Kisah Usaha / Semangat Bangkit Pascabencana (Opsional)
                    </label>
                    <textarea
                      rows={2}
                      value={form.resilienceStory}
                      onChange={(e) => setForm({ ...form, resilienceStory: e.target.value })}
                      placeholder="Ceritakan perjalanan usaha keluarga Anda..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#1C1917]/15 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={regSubmitting || uploadingImg}
                    className="w-full py-3 rounded-xl bg-[#14532D] hover:bg-[#166534] disabled:opacity-50 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {regSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Kirim Pendaftaran untuk Verifikasi Admin Nagari
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
