"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Truck,
  Store,
  CheckCircle2,
  MessageCircle,
  FileText,
} from "lucide-react";
import { useCart, type CartItem } from "@/context/CartContext";
import { formatRupiah } from "@/lib/format";

export function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQty, removeFromCart, clearCart, totalPrice } =
    useCart();
  const [deliveryMethod, setDeliveryMethod] = useState<"pickup" | "shipping">("shipping");
  const [buyerName, setBuyerName] = useState("");
  const [buyerAddress, setBuyerAddress] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [invoiceId, setInvoiceId] = useState<string | null>(null);

  const shippingFee = deliveryMethod === "shipping" && items.length > 0 ? 28000 : 0;
  const grandTotal = totalPrice + shippingFee;

  // Group cart items by Artisan / UMKM
  const groupedByArtisan = useMemo(() => {
    const map = new Map<
      string,
      {
        artisanName: string;
        artisanPhone: string;
        nagariName: string;
        items: CartItem[];
        subtotal: number;
      }
    >();
    for (const item of items) {
      const key = item.product.artisanPhone + "|" + item.product.artisanName;
      const existing = map.get(key);
      const lineTotal = item.product.price * item.quantity;
      if (existing) {
        existing.items.push(item);
        existing.subtotal += lineTotal;
      } else {
        map.set(key, {
          artisanName: item.product.artisanName,
          artisanPhone: item.product.artisanPhone,
          nagariName: item.product.nagariName,
          items: [item],
          subtotal: lineTotal,
        });
      }
    }
    return Array.from(map.values());
  }, [items]);

  if (!isOpen) return null;

  const handleGenerateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim()) return;
    setInvoiceId(`INV-TPK-${Date.now().toString().slice(-6)}`);
  };

  const buildWhatsAppLink = (group: (typeof groupedByArtisan)[number]) => {
    const lines = group.items
      .map(
        (i) =>
          `- ${i.product.name} (${i.quantity}x ${i.product.unit}) = ${formatRupiah(
            i.product.price * i.quantity
          )}`
      )
      .join("\n");
    const methodLabel =
      deliveryMethod === "pickup"
        ? "Ambil Langsung di Nagari"
        : `Kirim Ekspedisi Luar Kota (${buyerAddress || "Alamat menyusul"})`;
    const msg = `Assalamu'alaikum ${group.artisanName},\nSaya ingin memesan produk UMKM melalui Portal Tapak Koto IV Koto:\n\nKode Invoice: ${
      invoiceId || "PRE-ORDER"
    }\nNama Pemesan: ${buyerName || "Pembeli Portal"}\nNo. WA: ${buyerPhone || "-"}\nMetode: ${methodLabel}\n\nDaftar Pesanan:\n${lines}\n\nSubtotal: ${formatRupiah(
      group.subtotal
    )}\n\nMohon konfirmasi ketersediaan & nomor rekening ya, terima kasih!`;
    return `https://wa.me/${group.artisanPhone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-[#1C1917]/55 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-[#FAF9F6] h-full flex flex-col shadow-2xl border-l border-[#D97706]/30">
        {/* Header */}
        <div className="px-6 py-4 bg-[#7F1D1D] text-[#FAF9F6] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F59E0B]" />
            <div>
              <h2 className="font-editorial text-lg font-bold">
                Keranjang Multi-UMKM IV Koto
              </h2>
              <p className="text-xs text-[#FAF9F6]/75">
                Dukung langsung pengrajin dari 7 Nagari
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              setInvoiceId(null);
            }}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            aria-label="Tutup Keranjang"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#7F1D1D]/10 flex items-center justify-center text-[#7F1D1D]">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="font-editorial text-xl font-bold text-[#1C1917]">
                Keranjang Masih Kosong
              </p>
              <p className="text-sm text-[#1C1917]/65 max-w-xs mx-auto">
                Jelajahi perak filigree Koto Gadang, sulaman Suji Caia, kopi Singgalang, hingga Itiak Lado Hijau vakum.
              </p>
            </div>
          ) : invoiceId ? (
            /* Generated Invoice View */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#14532D]/10 border border-[#14532D]/25 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#14532D] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-editorial text-lg font-bold text-[#14532D]">
                    Invoice Pre-Order Siap Dikirim!
                  </h3>
                  <p className="text-xs text-[#1C1917]/75 mt-0.5">
                    Kode Invoice: <strong className="font-mono">{invoiceId}</strong> · Total{" "}
                    <strong>{formatRupiah(grandTotal)}</strong>
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#1C1917]/10 space-y-2 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-[#7F1D1D]">
                  <FileText className="w-4 h-4" /> Ringkasan Pembeli
                </div>
                <p>
                  <span className="text-[#1C1917]/60">Nama:</span> <strong>{buyerName}</strong>
                </p>
                <p>
                  <span className="text-[#1C1917]/60">No. HP/WA:</span>{" "}
                  <strong>{buyerPhone}</strong>
                </p>
                <p>
                  <span className="text-[#1C1917]/60">Pengiriman:</span>{" "}
                  <strong>
                    {deliveryMethod === "pickup"
                      ? "Ambil Langsung di Nagari"
                      : `Ekspedisi Luar Kota (${buyerAddress})`}
                  </strong>
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1C1917]/60">
                  Kirim Pesanan Langsung ke WhatsApp Pengrajin ({groupedByArtisan.length} UMKM)
                </p>
                {groupedByArtisan.map((group) => (
                  <div
                    key={group.artisanName}
                    className="p-4 rounded-2xl bg-white border border-[#D97706]/30 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-[#1C1917]">{group.artisanName}</p>
                        <p className="text-xs text-[#1C1917]/60">{group.nagariName}</p>
                      </div>
                      <span className="text-sm font-bold text-[#7F1D1D]">
                        {formatRupiah(group.subtotal)}
                      </span>
                    </div>
                    <ul className="text-xs text-[#1C1917]/80 space-y-1 border-t border-dashed border-[#1C1917]/10 pt-2">
                      {group.items.map((i) => (
                        <li key={i.product.id} className="flex justify-between">
                          <span>
                            {i.product.name} × {i.quantity}
                          </span>
                          <span>{formatRupiah(i.product.price * i.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={buildWhatsAppLink(group)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Kirim Pesanan via WhatsApp ke Pengrajin
                    </a>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInvoiceId(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#1C1917]/15 text-xs font-semibold hover:bg-black/5 cursor-pointer"
                >
                  Ubah Pesanan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    setInvoiceId(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#7F1D1D]/10 text-[#7F1D1D] text-xs font-semibold hover:bg-[#7F1D1D]/20 cursor-pointer"
                >
                  Selesai & Kosongkan
                </button>
              </div>
            </div>
          ) : (
            /* Editable Cart View */
            <>
              {groupedByArtisan.map((group) => (
                <div
                  key={group.artisanName}
                  className="rounded-2xl bg-white border border-[#1C1917]/10 overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-[#F4F0E8] border-b border-[#1C1917]/10 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#7F1D1D] truncate">
                      {group.artisanName}
                    </span>
                    <span className="text-[11px] text-[#1C1917]/65 shrink-0">
                      {group.nagariName}
                    </span>
                  </div>
                  <div className="divide-y divide-[#1C1917]/10">
                    {group.items.map(({ product, quantity }) => (
                      <div key={product.id} className="p-3.5 flex gap-3">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#1C1917]/10"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#1C1917] line-clamp-1">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#7F1D1D] font-bold mt-0.5">
                            {formatRupiah(product.price)} / {product.unit}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <div className="inline-flex items-center rounded-lg border border-[#1C1917]/15 bg-[#FAF9F6]">
                              <button
                                type="button"
                                onClick={() => updateQty(product.id, quantity - 1)}
                                className="p-1.5 hover:bg-black/5 cursor-pointer"
                                aria-label="Kurangi"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2.5 text-xs font-bold">{quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateQty(product.id, quantity + 1)}
                                className="p-1.5 hover:bg-black/5 cursor-pointer"
                                aria-label="Tambah"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              className="text-xs text-red-600 hover:text-red-800 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Delivery Method */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1C1917]/60">
                  Metode Pengiriman
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("pickup")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      deliveryMethod === "pickup"
                        ? "border-[#7F1D1D] bg-[#7F1D1D]/5 ring-1 ring-[#7F1D1D]"
                        : "border-[#1C1917]/15 bg-white"
                    }`}
                  >
                    <Store className="w-4 h-4 text-[#7F1D1D] mb-1" />
                    <p className="text-xs font-bold">Ambil di Nagari</p>
                    <p className="text-[11px] text-[#1C1917]/60">Gratis · Langsung ke galeri</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("shipping")}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      deliveryMethod === "shipping"
                        ? "border-[#7F1D1D] bg-[#7F1D1D]/5 ring-1 ring-[#7F1D1D]"
                        : "border-[#1C1917]/15 bg-white"
                    }`}
                  >
                    <Truck className="w-4 h-4 text-[#7F1D1D] mb-1" />
                    <p className="text-xs font-bold">Ekspedisi Luar Kota</p>
                    <p className="text-[11px] text-[#1C1917]/60">Est. Rp 28.000 (JNE/J&T)</p>
                  </button>
                </div>
              </div>

              {/* Buyer Form */}
              <form id="cart-checkout-form" onSubmit={handleGenerateInvoice} className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1C1917]/60">
                  Data Pemesan Pre-Order
                </p>
                <input
                  type="text"
                  required
                  placeholder="Nama Lengkap Anda"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#1C1917]/15 bg-white text-sm focus:outline-none focus:border-[#7F1D1D]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Nomor WhatsApp Aktif (cth: 0812...)"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#1C1917]/15 bg-white text-sm focus:outline-none focus:border-[#7F1D1D]"
                />
                {deliveryMethod === "shipping" && (
                  <textarea
                    rows={2}
                    required
                    placeholder="Alamat Lengkap Pengiriman (Kota, Kecamatan, Kode Pos)"
                    value={buyerAddress}
                    onChange={(e) => setBuyerAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#1C1917]/15 bg-white text-sm focus:outline-none focus:border-[#7F1D1D]"
                  />
                )}
              </form>
            </>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && !invoiceId && (
          <div className="p-5 bg-white border-t border-[#1C1917]/10 space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[#1C1917]/70">
                <span>Subtotal Produk</span>
                <span>{formatRupiah(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-[#1C1917]/70">
                <span>Estimasi Pengiriman</span>
                <span>{shippingFee === 0 ? "Gratis" : formatRupiah(shippingFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-[#1C1917] pt-1.5 border-t border-[#1C1917]/10">
                <span>Total Estimasi</span>
                <span className="text-[#7F1D1D]">{formatRupiah(grandTotal)}</span>
              </div>
            </div>
            <button
              type="submit"
              form="cart-checkout-form"
              className="w-full py-3 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1313] text-white font-bold text-sm transition-colors cursor-pointer shadow-sm"
            >
              Buat Invoice & Pesan ke WhatsApp Pengrajin
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
