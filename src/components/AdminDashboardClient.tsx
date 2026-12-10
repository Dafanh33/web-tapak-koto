"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  LayoutDashboard,
  Compass,
  Store,
  ShieldAlert,
  FileWarning,
  Ticket,
  LogOut,
  Lock,
  Plus,
  Trash2,
  CheckCircle2,
  RefreshCw,
  Loader2,
  TrendingUp,
  Users,
  Save,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type {
  NagariSeed,
  DestinationSeed,
  UmkmProductSeed,
  DisasterStatusSeed,
  CitizenReportSeed,
  BookingTicketSeed,
} from "@/lib/seed-data";
import { formatRupiah, formatNumber } from "@/lib/format";
import { GonjongEmblem } from "./MinangOrnaments";

interface AdminUserInfo {
  email: string;
  name: string;
  role: string;
  nagariScope: string;
}

interface OverviewPayload {
  user: AdminUserInfo;
  stats: {
    totalUmkmTurnover: number;
    totalVisitors: number;
    pendingUmkm: number;
    activeReports: number;
    totalBookings: number;
    bookingRevenue: number;
  };
  nagaris: NagariSeed[];
  destinations: DestinationSeed[];
  umkmProducts: UmkmProductSeed[];
  disasterStatuses: DisasterStatusSeed[];
  citizenReports: CitizenReportSeed[];
  bookings: BookingTicketSeed[];
}

type AdminTab = "analytics" | "wisata" | "umkm" | "bencana" | "laporan" | "tiket";

const PIE_COLORS = ["#14532D", "#D97706", "#DC2626", "#7F1D1D"];

export function AdminDashboardClient({
  initialSession,
}: {
  initialSession: AdminUserInfo | null;
}) {
  const [user, setUser] = useState<AdminUserInfo | null>(initialSession);
  const [email, setEmail] = useState("admin@tapakkoto.id");
  const [password, setPassword] = useState("tapakkoto2027");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>("analytics");
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Add Destination form
  const [newDest, setNewDest] = useState({
    name: "",
    category: "Wisata Alam & Ngarai",
    nagariId: "nag-koto-gadang",
    shortDesc: "",
    ticketPrice: 15000,
    latitude: -0.315,
    longitude: 100.355,
  });

  // Add UMKM form
  const [newUmkm, setNewUmkm] = useState({
    name: "",
    category: "Kuliner & Oleh-oleh",
    nagariId: "nag-koto-gadang",
    artisanName: "",
    artisanPhone: "6281267402999",
    price: 75000,
    unit: "pcs",
    description: "",
  });

  // Disaster local edits map
  const [disasterDrafts, setDisasterDrafts] = useState<
    Record<
      string,
      {
        alertLevel: DisasterStatusSeed["alertLevel"];
        roadStatus: DisasterStatusSeed["roadStatus"];
        rainfallMm: number;
        roadNote: string;
      }
    >
  >({});

  // Citizen report note drafts
  const [reportDrafts, setReportDrafts] = useState<
    Record<string, { status: CitizenReportSeed["status"]; adminNote: string }>
  >({});

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const fetchOverview = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        setUser(null);
        setData(null);
        return;
      }
      const payload = (await res.json()) as OverviewPayload;
      setData(payload);
      setUser(payload.user);

      // Hydrate drafts
      const dDrafts: typeof disasterDrafts = {};
      payload.disasterStatuses.forEach((d) => {
        dDrafts[d.id] = {
          alertLevel: d.alertLevel,
          roadStatus: d.roadStatus,
          rainfallMm: d.rainfallMm,
          roadNote: d.roadNote,
        };
      });
      setDisasterDrafts(dDrafts);

      const rDrafts: typeof reportDrafts = {};
      payload.citizenReports.forEach((r) => {
        rDrafts[r.id] = {
          status: r.status,
          adminNote: r.adminNote || "",
        };
      });
      setReportDrafts(rDrafts);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchOverview();
  }, [user, fetchOverview]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const resData = await res.json();
      if (!res.ok) throw new Error(resData.error || "Login gagal");
      setUser(resData.user);
    } catch (err) {
      setLoginError((err as Error).message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setData(null);
  };

  // CRUD Actions
  const handleAddDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    const nag = data?.nagaris.find((n) => n.id === newDest.nagariId);
    const res = await fetch("/api/destinations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newDest,
        nagariName: nag?.name || "Nagari Koto Gadang",
        description: newDest.shortDesc,
      }),
    });
    if (res.ok) {
      showToast("Destinasi wisata baru berhasil ditambahkan!");
      setNewDest({
        name: "",
        category: "Wisata Alam & Ngarai",
        nagariId: "nag-koto-gadang",
        shortDesc: "",
        ticketPrice: 15000,
        latitude: -0.315,
        longitude: 100.355,
      });
      fetchOverview();
    }
  };

  const handleDeleteDestination = async (id: string) => {
    const res = await fetch(`/api/destinations/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Destinasi berhasil dihapus.");
      fetchOverview();
    }
  };

  const handleToggleDestRoad = async (dest: DestinationSeed) => {
    const next = dest.roadAccessStatus === "Aman" ? "Waspada" : "Aman";
    const res = await fetch(`/api/destinations/${dest.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roadAccessStatus: next }),
    });
    if (res.ok) {
      showToast(`Status akses ${dest.name} diubah ke ${next}.`);
      fetchOverview();
    }
  };

  const handleAddUmkm = async (e: React.FormEvent) => {
    e.preventDefault();
    const nag = data?.nagaris.find((n) => n.id === newUmkm.nagariId);
    const res = await fetch("/api/umkm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newUmkm,
        nagariName: nag?.name || "Nagari Koto Gadang",
        isVerified: true,
      }),
    });
    if (res.ok) {
      showToast("Produk UMKM baru berhasil ditambahkan & diverifikasi!");
      setNewUmkm({
        name: "",
        category: "Kuliner & Oleh-oleh",
        nagariId: "nag-koto-gadang",
        artisanName: "",
        artisanPhone: "6281267402999",
        price: 75000,
        unit: "pcs",
        description: "",
      });
      fetchOverview();
    }
  };

  const handleVerifyUmkm = async (id: string, isVerified: boolean) => {
    const res = await fetch(`/api/umkm/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVerified }),
    });
    if (res.ok) {
      showToast(isVerified ? "UMKM berhasil diverifikasi & tayang!" : "UMKM disembunyikan.");
      fetchOverview();
    }
  };

  const handleDeleteUmkm = async (id: string) => {
    const res = await fetch(`/api/umkm/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Produk UMKM berhasil dihapus.");
      fetchOverview();
    }
  };

  const handleSaveDisaster = async (id: string) => {
    const draft = disasterDrafts[id];
    if (!draft) return;
    const res = await fetch("/api/disaster", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...draft }),
    });
    if (res.ok) {
      showToast("Status jalur & peringatan bencana berhasil diperbarui real-time!");
      fetchOverview();
    }
  };

  const handleSaveReport = async (id: string) => {
    const draft = reportDrafts[id];
    if (!draft) return;
    const res = await fetch("/api/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...draft }),
    });
    if (res.ok) {
      showToast("Status tindak lanjut laporan lapangan diperbarui!");
      fetchOverview();
    }
  };

  // =============================================
  // LOGIN VIEW
  // =============================================
  if (!user) {
    return (
      <div className="min-h-[78vh] flex items-center justify-center px-4 py-12 songket-bg-subtle">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#D97706]/35 shadow-2xl overflow-hidden">
          <div className="bg-[#7F1D1D] text-[#FAF9F6] p-7 text-center space-y-2">
            <GonjongEmblem className="w-12 h-12 mx-auto" />
            <h1 className="font-editorial text-2xl font-bold">
              Admin Nagari & Tim KKN Tapak Koto
            </h1>
            <p className="text-xs text-[#FAF9F6]/75">
              Enterprise Smart Nagari Ecosystem · Kecamatan IV Koto, Agam
            </p>
          </div>

          <form onSubmit={handleLogin} className="p-7 space-y-4">
            {loginError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">
                {loginError}
              </div>
            )}

            <div>
              <label className="text-xs font-bold block mb-1">Email Administrator</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm focus:outline-none focus:border-[#7F1D1D]"
              />
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">Kata Sandi</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm focus:outline-none focus:border-[#7F1D1D]"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1313] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {loginLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              Masuk Dashboard Enterprise
            </button>

            <div className="p-3.5 rounded-2xl bg-[#F4F0E8] border border-[#D97706]/30 text-xs space-y-1 text-[#1C1917]/80">
              <p className="font-bold text-[#7F1D1D]">Kredensial Akses Demo:</p>
              <p>
                • Tim KKN: <code className="font-mono font-bold">admin@tapakkoto.id</code>
              </p>
              <p>
                • Wali Nagari:{" "}
                <code className="font-mono font-bold">nagari@ivkoto.agamkab.go.id</code>
              </p>
              <p>
                • Sandi: <code className="font-mono font-bold">tapakkoto2027</code>
              </p>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Prepare Recharts datasets
  const umkmByCategory = Object.values(
    (data?.umkmProducts || []).reduce<Record<string, { kategori: string; omzetJuta: number }>>(
      (acc, p) => {
        const key = p.category.split(" ")[0];
        if (!acc[key]) acc[key] = { kategori: key, omzetJuta: 0 };
        acc[key].omzetJuta += Number(((p.price * p.salesCount) / 1_000_000).toFixed(1));
        return acc;
      },
      {}
    )
  );

  const visitorByDest = (data?.destinations || []).slice(0, 6).map((d) => ({
    nama: d.name.split(" ").slice(0, 2).join(" "),
    pengunjung: d.visitorCount,
  }));

  const disasterPieData = [
    {
      name: "Koridor AMAN",
      value: (data?.disasterStatuses || []).filter((d) => d.alertLevel === "AMAN").length,
    },
    {
      name: "Koridor WASPADA",
      value: (data?.disasterStatuses || []).filter((d) => d.alertLevel === "WASPADA").length,
    },
    {
      name: "SIAGA / AWAS",
      value: (data?.disasterStatuses || []).filter(
        (d) => d.alertLevel === "SIAGA" || d.alertLevel === "AWAS"
      ).length,
    },
  ].filter((d) => d.value > 0);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-24 right-5 z-50 px-5 py-3 rounded-2xl bg-[#14532D] text-white text-xs sm:text-sm font-bold shadow-2xl border border-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          {toast}
        </div>
      )}

      {/* Top Admin Header */}
      <div className="rounded-3xl bg-[#1C1917] text-[#FAF9F6] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F59E0B]">
            Enterprise Smart Nagari Command Center
          </span>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold mt-0.5">
            Dashboard Admin & Analitik IV Koto
          </h1>
          <p className="text-xs text-white/70 mt-1">
            Masuk sebagai <strong>{user.name}</strong> ({user.role} · {user.nagariScope})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchOverview}
            disabled={loadingData}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? "animate-spin" : ""}`} />
            Segarkan Data
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: "analytics", label: "Analitik & Grafik", icon: LayoutDashboard },
            { id: "wisata", label: `Destinasi (${data?.destinations.length ?? 0})`, icon: Compass },
            {
              id: "umkm",
              label: `UMKM & Verifikasi (${data?.stats.pendingUmkm ?? 0} baru)`,
              icon: Store,
            },
            { id: "bencana", label: "Status Jalur Bencana", icon: ShieldAlert },
            {
              id: "laporan",
              label: `Laporan Warga (${data?.stats.activeReports ?? 0})`,
              icon: FileWarning,
            },
            { id: "tiket", label: `E-Ticket (${data?.bookings.length ?? 0})`, icon: Ticket },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
                active
                  ? "bg-[#7F1D1D] text-white shadow-md"
                  : "bg-white border border-[#1C1917]/10 text-[#1C1917]/75 hover:bg-[#F4F0E8]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {!data ? (
        <div className="py-20 text-center text-sm text-[#1C1917]/60 flex flex-col items-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-[#7F1D1D]" />
          Memuat data ekosistem Smart Nagari IV Koto...
        </div>
      ) : (
        <>
          {/* ===========================================
              TAB 1: ANALYTICS (RECHARTS)
             =========================================== */}
          {tab === "analytics" && (
            <div className="space-y-6">
              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-3xl bg-white border border-[#D97706]/30 shadow-xs">
                  <p className="text-xs font-semibold text-[#1C1917]/60 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 text-[#7F1D1D]" /> Est. Perputaran UMKM
                  </p>
                  <p className="font-editorial text-2xl sm:text-3xl font-bold text-[#7F1D1D] mt-1">
                    {formatRupiah(data.stats.totalUmkmTurnover)}
                  </p>
                  <p className="text-[11px] text-[#14532D] font-semibold mt-1">
                    {data.umkmProducts.length} produk dari 7 Nagari
                  </p>
                </div>

                <div className="p-5 rounded-3xl bg-white border border-[#14532D]/30 shadow-xs">
                  <p className="text-xs font-semibold text-[#1C1917]/60 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#14532D]" /> Total Kunjungan Wisata
                  </p>
                  <p className="font-editorial text-2xl sm:text-3xl font-bold text-[#14532D] mt-1">
                    {formatNumber(data.stats.totalVisitors)}
                  </p>
                  <p className="text-[11px] text-[#1C1917]/60 mt-1">
                    Tersebar di {data.destinations.length} destinasi aktif
                  </p>
                </div>

                <div className="p-5 rounded-3xl bg-white border border-[#1C1917]/15 shadow-xs">
                  <p className="text-xs font-semibold text-[#1C1917]/60 flex items-center gap-1.5">
                    <Ticket className="w-4 h-4 text-[#D97706]" /> E-Retribusi & Pokdarwis
                  </p>
                  <p className="font-editorial text-2xl sm:text-3xl font-bold text-[#D97706] mt-1">
                    {formatRupiah(data.stats.bookingRevenue)}
                  </p>
                  <p className="text-[11px] text-[#1C1917]/60 mt-1">
                    {data.stats.totalBookings} E-Ticket QR terbit
                  </p>
                </div>

                <div className="p-5 rounded-3xl bg-white border border-[#DC2626]/25 shadow-xs">
                  <p className="text-xs font-semibold text-[#1C1917]/60 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-[#DC2626]" /> Antrean Verifikasi & Laporan
                  </p>
                  <p className="font-editorial text-2xl sm:text-3xl font-bold text-[#DC2626] mt-1">
                    {data.stats.activeReports} Laporan · {data.stats.pendingUmkm} UMKM
                  </p>
                  <p className="text-[11px] text-[#1C1917]/60 mt-1">
                    Perlu tindak lanjut / verifikasi admin
                  </p>
                </div>
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Bar Chart: UMKM Economic Turnover */}
                <div className="lg:col-span-6 rounded-3xl bg-white border border-[#1C1917]/10 shadow-sm p-6">
                  <h2 className="font-editorial text-xl font-bold text-[#1C1917] mb-1">
                    Estimasi Perputaran Ekonomi UMKM per Kategori (Juta Rp)
                  </h2>
                  <p className="text-xs text-[#1C1917]/60 mb-4">
                    Berdasarkan akumulasi penjualan katalog Tapak Koto
                  </p>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={umkmByCategory}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                        <XAxis dataKey="kategori" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="omzetJuta" name="Omzet (Juta Rp)" fill="#7F1D1D" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Bar Chart: Tourist Visits per Destination */}
                <div className="lg:col-span-6 rounded-3xl bg-white border border-[#1C1917]/10 shadow-sm p-6">
                  <h2 className="font-editorial text-xl font-bold text-[#1C1917] mb-1">
                    Tren Kunjungan Wisatawan per Destinasi
                  </h2>
                  <p className="text-xs text-[#1C1917]/60 mb-4">
                    6 destinasi dengan trafik tertinggi di Kecamatan IV Koto
                  </p>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={visitorByDest}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                        <XAxis dataKey="nama" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="pengunjung" name="Kunjungan" fill="#D97706" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Pie Chart: Disaster Corridor Readiness */}
                <div className="lg:col-span-5 rounded-3xl bg-white border border-[#1C1917]/10 shadow-sm p-6">
                  <h2 className="font-editorial text-xl font-bold text-[#1C1917] mb-1">
                    Status Kesiapsiagaan 7 Koridor Nagari
                  </h2>
                  <p className="text-xs text-[#1C1917]/60 mb-4">
                    Distribusi level peringatan dini kebencanaan saat ini
                  </p>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={disasterPieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={82}
                          label
                        >
                          {disasterPieData.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Quick Summary Table */}
                <div className="lg:col-span-7 rounded-3xl bg-white border border-[#1C1917]/10 shadow-sm p-6 space-y-3">
                  <h2 className="font-editorial text-xl font-bold text-[#1C1917]">
                    Ringkasan Aktivitas Terbaru
                  </h2>
                  <div className="space-y-2.5 text-xs">
                    {data.citizenReports.slice(0, 4).map((r) => (
                      <div
                        key={r.id}
                        className="p-3 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/10 flex items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-bold text-[#1C1917]">
                            [{r.category}] {r.nagariName} — {r.locationDetail}
                          </p>
                          <p className="text-[#1C1917]/60">Pelapor: {r.reporterName}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-amber-100 text-[#92400E] font-bold shrink-0">
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===========================================
              TAB 2: DESTINATIONS CRUD
             =========================================== */}
          {tab === "wisata" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleAddDestination}
                className="lg:col-span-4 rounded-3xl bg-white border border-[#D97706]/30 p-6 shadow-sm space-y-3"
              >
                <h2 className="font-editorial text-xl font-bold text-[#7F1D1D] flex items-center gap-2">
                  <Plus className="w-5 h-5" /> Tambah Destinasi Baru
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Nama Destinasi"
                  value={newDest.name}
                  onChange={(e) => setNewDest({ ...newDest, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                />
                <select
                  value={newDest.category}
                  onChange={(e) => setNewDest({ ...newDest, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                >
                  <option>Wisata Alam & Ngarai</option>
                  <option>Kerajinan & Budaya</option>
                  <option>Kuliner Legendaris</option>
                  <option>Homestay & Penginapan</option>
                  <option>Paket Eduwisata</option>
                </select>
                <select
                  value={newDest.nagariId}
                  onChange={(e) => setNewDest({ ...newDest, nagariId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                >
                  {data.nagaris.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Harga Tiket (Rp)"
                  value={newDest.ticketPrice}
                  onChange={(e) => setNewDest({ ...newDest, ticketPrice: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="0.0001"
                    value={newDest.latitude}
                    onChange={(e) => setNewDest({ ...newDest, latitude: Number(e.target.value) })}
                    placeholder="Latitude"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-xs"
                  />
                  <input
                    type="number"
                    step="0.0001"
                    value={newDest.longitude}
                    onChange={(e) => setNewDest({ ...newDest, longitude: Number(e.target.value) })}
                    placeholder="Longitude"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Deskripsi singkat destinasi..."
                  value={newDest.shortDesc}
                  onChange={(e) => setNewDest({ ...newDest, shortDesc: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1313] text-white text-xs font-bold cursor-pointer"
                >
                  Simpan Destinasi
                </button>
              </form>

              <div className="lg:col-span-8 rounded-3xl bg-white border border-[#1C1917]/10 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F4F0E8] text-[#1C1917]/70 uppercase">
                      <tr>
                        <th className="px-4 py-3">Destinasi</th>
                        <th className="px-4 py-3">Nagari</th>
                        <th className="px-4 py-3">Tiket</th>
                        <th className="px-4 py-3">Akses Jalan</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1C1917]/10">
                      {data.destinations.map((d) => (
                        <tr key={d.id}>
                          <td className="px-4 py-3 font-bold text-[#1C1917]">{d.name}</td>
                          <td className="px-4 py-3">{d.nagariName}</td>
                          <td className="px-4 py-3 font-semibold">{formatRupiah(d.ticketPrice)}</td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleToggleDestRoad(d)}
                              className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                                d.roadAccessStatus === "Aman"
                                  ? "bg-emerald-100 text-[#14532D]"
                                  : "bg-amber-100 text-[#92400E]"
                              }`}
                            >
                              {d.roadAccessStatus} (Ubah)
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteDestination(d.id)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Hapus Destinasi"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===========================================
              TAB 3: UMKM CRUD & CITIZEN VERIFICATION
             =========================================== */}
          {tab === "umkm" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleAddUmkm}
                className="lg:col-span-4 rounded-3xl bg-white border border-[#14532D]/30 p-6 shadow-sm space-y-3"
              >
                <h2 className="font-editorial text-xl font-bold text-[#14532D] flex items-center gap-2">
                  <Plus className="w-5 h-5" /> Tambah Produk UMKM
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Nama Produk"
                  value={newUmkm.name}
                  onChange={(e) => setNewUmkm({ ...newUmkm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                />
                <select
                  value={newUmkm.category}
                  onChange={(e) => setNewUmkm({ ...newUmkm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                >
                  <option>Kerajinan Perak</option>
                  <option>Sulaman & Tenun</option>
                  <option>Kuliner & Oleh-oleh</option>
                  <option>Kopi & Agrikultur</option>
                  <option>Madu & Herbal</option>
                </select>
                <select
                  value={newUmkm.nagariId}
                  onChange={(e) => setNewUmkm({ ...newUmkm, nagariId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                >
                  {data.nagaris.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Nama Pengrajin / Kelompok"
                  value={newUmkm.artisanName}
                  onChange={(e) => setNewUmkm({ ...newUmkm, artisanName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    value={newUmkm.price}
                    onChange={(e) => setNewUmkm({ ...newUmkm, price: Number(e.target.value) })}
                    placeholder="Harga"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newUmkm.unit}
                    onChange={(e) => setNewUmkm({ ...newUmkm, unit: e.target.value })}
                    placeholder="Satuan"
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Deskripsi produk..."
                  value={newUmkm.description}
                  onChange={(e) => setNewUmkm({ ...newUmkm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
                >
                  Simpan & Tayangkan Produk
                </button>
              </form>

              <div className="lg:col-span-8 rounded-3xl bg-white border border-[#1C1917]/10 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F4F0E8] text-[#1C1917]/70 uppercase">
                      <tr>
                        <th className="px-4 py-3">Produk & Pengrajin</th>
                        <th className="px-4 py-3">Nagari</th>
                        <th className="px-4 py-3">Harga</th>
                        <th className="px-4 py-3">Status Verifikasi</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1C1917]/10">
                      {data.umkmProducts.map((p) => (
                        <tr key={p.id} className={!p.isVerified ? "bg-amber-50/70" : ""}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                className="w-12 h-12 rounded-xl object-cover border border-[#1C1917]/10 shrink-0 bg-[#FAF9F6]"
                              />
                              <div>
                                <p className="font-bold text-[#1C1917]">{p.name}</p>
                                <p className="text-[11px] text-[#1C1917]/60">{p.artisanName}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">{p.nagariName}</td>
                          <td className="px-4 py-3 font-bold text-[#7F1D1D]">
                            {formatRupiah(p.price)}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleVerifyUmkm(p.id, !p.isVerified)}
                              className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                                p.isVerified
                                  ? "bg-emerald-100 text-[#14532D]"
                                  : "bg-amber-500 text-white animate-pulse"
                              }`}
                            >
                              {p.isVerified ? "Terverifikasi" : "Klik Verifikasi!"}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteUmkm(p.id)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===========================================
              TAB 4: REAL-TIME DISASTER CORRIDOR MANAGER
             =========================================== */}
          {tab === "bencana" && (
            <div className="space-y-4">
              {data.disasterStatuses.map((s) => {
                const draft = disasterDrafts[s.id] || {
                  alertLevel: s.alertLevel,
                  roadStatus: s.roadStatus,
                  rainfallMm: s.rainfallMm,
                  roadNote: s.roadNote,
                };
                return (
                  <div
                    key={s.id}
                    className="rounded-2xl bg-white border border-[#1C1917]/10 p-5 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-3 items-end"
                  >
                    <div className="lg:col-span-3">
                      <p className="font-editorial text-lg font-bold text-[#7F1D1D]">
                        {s.nagariName}
                      </p>
                      <p className="text-xs text-[#1C1917]/60">{s.corridorName}</p>
                    </div>
                    <div className="lg:col-span-2">
                      <label className="text-[10px] font-bold uppercase text-[#1C1917]/60 block mb-1">
                        Level Peringatan
                      </label>
                      <select
                        value={draft.alertLevel}
                        onChange={(e) =>
                          setDisasterDrafts((prev) => ({
                            ...prev,
                            [s.id]: {
                              ...draft,
                              alertLevel: e.target.value as DisasterStatusSeed["alertLevel"],
                            },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-xs font-bold"
                      >
                        <option value="AMAN">AMAN</option>
                        <option value="WASPADA">WASPADA</option>
                        <option value="SIAGA">SIAGA</option>
                        <option value="AWAS">AWAS</option>
                      </select>
                    </div>
                    <div className="lg:col-span-2">
                      <label className="text-[10px] font-bold uppercase text-[#1C1917]/60 block mb-1">
                        Status Jalan
                      </label>
                      <select
                        value={draft.roadStatus}
                        onChange={(e) =>
                          setDisasterDrafts((prev) => ({
                            ...prev,
                            [s.id]: {
                              ...draft,
                              roadStatus: e.target.value as DisasterStatusSeed["roadStatus"],
                            },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-xs font-bold"
                      >
                        <option value="BUKA_LANCAR">BUKA LANCAR</option>
                        <option value="BUKA_WASPADA">BUKA WASPADA</option>
                        <option value="BUKA_TUTUP">BUKA TUTUP</option>
                        <option value="TUTUP_TOTAL">TUTUP TOTAL</option>
                      </select>
                    </div>
                    <div className="lg:col-span-3">
                      <label className="text-[10px] font-bold uppercase text-[#1C1917]/60 block mb-1">
                        Catatan Kondisi Jalur
                      </label>
                      <input
                        type="text"
                        value={draft.roadNote}
                        onChange={(e) =>
                          setDisasterDrafts((prev) => ({
                            ...prev,
                            [s.id]: { ...draft, roadNote: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-xs"
                      />
                    </div>
                    <div className="lg:col-span-2">
                      <button
                        type="button"
                        onClick={() => handleSaveDisaster(s.id)}
                        className="w-full py-2 px-3 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" /> Update Live
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ===========================================
              TAB 5: CITIZEN REPORTS TRIAGE
             =========================================== */}
          {tab === "laporan" && (
            <div className="space-y-4">
              {data.citizenReports.map((rep) => {
                const draft = reportDrafts[rep.id] || {
                  status: rep.status,
                  adminNote: rep.adminNote || "",
                };
                return (
                  <div
                    key={rep.id}
                    className="rounded-2xl bg-white border border-[#1C1917]/10 p-5 shadow-xs space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#7F1D1D]">
                          {rep.nagariName} · {rep.category} ({rep.severity})
                        </span>
                        <h3 className="font-bold text-sm text-[#1C1917]">{rep.locationDetail}</h3>
                        <p className="text-xs text-[#1C1917]/70 mt-0.5">{rep.description}</p>
                        <p className="text-[11px] text-[#1C1917]/55 mt-1">
                          Pelapor: {rep.reporterName} ({rep.reporterPhone})
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-[#1C1917]/10 items-center">
                      <select
                        value={draft.status}
                        onChange={(e) =>
                          setReportDrafts((prev) => ({
                            ...prev,
                            [rep.id]: {
                              ...draft,
                              status: e.target.value as CitizenReportSeed["status"],
                            },
                          }))
                        }
                        className="md:col-span-3 px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-xs font-bold"
                      >
                        <option value="DILAPORKAN">DILAPORKAN</option>
                        <option value="DIVERIFIKASI">DIVERIFIKASI</option>
                        <option value="DITANGANI">DITANGANI</option>
                        <option value="SELESAI">SELESAI</option>
                      </select>
                      <input
                        type="text"
                        value={draft.adminNote}
                        onChange={(e) =>
                          setReportDrafts((prev) => ({
                            ...prev,
                            [rep.id]: { ...draft, adminNote: e.target.value },
                          }))
                        }
                        placeholder="Catatan tindak lanjut petugas KSB / BPBD / KKN..."
                        className="md:col-span-7 px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveReport(rep.id)}
                        className="md:col-span-2 py-2 px-3 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1313] text-white text-xs font-bold cursor-pointer"
                      >
                        Simpan Tindak Lanjut
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ===========================================
              TAB 6: BOOKING E-TICKETS
             =========================================== */}
          {tab === "tiket" && (
            <div className="rounded-3xl bg-white border border-[#1C1917]/10 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F0E8] text-[#1C1917]/70 uppercase">
                    <tr>
                      <th className="px-4 py-3">Kode Tiket</th>
                      <th className="px-4 py-3">Pengunjung</th>
                      <th className="px-4 py-3">Destinasi</th>
                      <th className="px-4 py-3">Tanggal & Jml</th>
                      <th className="px-4 py-3">Layanan</th>
                      <th className="px-4 py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C1917]/10">
                    {data.bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="px-4 py-3 font-mono font-bold text-[#7F1D1D]">
                          {b.ticketCode}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-bold">{b.visitorName}</p>
                          <p className="text-[11px] text-[#1C1917]/60">{b.visitorPhone}</p>
                        </td>
                        <td className="px-4 py-3 font-medium">{b.destinationName}</td>
                        <td className="px-4 py-3">
                          {b.visitDate} · {b.quantity} org
                        </td>
                        <td className="px-4 py-3">
                          {[
                            b.includeGuide ? "Pemandu" : null,
                            b.includeWorkshop ? "Workshop" : null,
                          ]
                            .filter(Boolean)
                            .join(", ") || "Reguler"}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-[#14532D]">
                          {formatRupiah(b.totalPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
