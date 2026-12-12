import React from "react";

interface BnpbSignItem {
  id: string;
  code: string;
  title: string;
  category: "EVAKUASI (HIJAU BNPB)" | "PERINGATAN BAHAYA (MERAH / KUNING BNPB)";
  action: string;
  svg: React.ReactNode;
}

const BNPB_SIGNS: BnpbSignItem[] = [
  {
    id: "assembly-point",
    code: "SNI 7743 · Rambu Titik Kumpul",
    title: "Titik Kumpul Sementara (Assembly Point)",
    category: "EVAKUASI (HIJAU BNPB)",
    action:
      "Segera berkumpul dengan tertib di area terbuka ini setelah keluar dari bangunan/zona bahaya, laporkan anggota keluarga ke petugas KSB/Wali Nagari, dan tunggu informasi resmi sebelum kembali.",
    svg: (
      <svg viewBox="0 0 88 88" className="w-20 h-20 shrink-0" role="img" aria-label="Rambu Titik Kumpul Sementara">
        <rect x="2" y="2" width="84" height="84" rx="12" fill="#15803D" stroke="#FAF9F6" strokeWidth="3" />
        {/* 4 Inward Corner Arrows */}
        <path d="M12 12 L25 25 M25 25 H17 M25 25 V17" stroke="#FAF9F6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M76 12 L63 25 M63 25 H71 M63 25 V17" stroke="#FAF9F6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 76 L25 63 M25 63 H17 M25 63 V71" stroke="#FAF9F6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M76 76 L63 63 M63 63 H71 M63 63 V71" stroke="#FAF9F6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Group of people silhouettes in center */}
        <circle cx="44" cy="33" r="5" fill="#FAF9F6" />
        <path d="M36 56 V44 C36 40 39 39 44 39 C49 39 52 40 52 44 V56 H36 Z" fill="#FAF9F6" />
        <circle cx="31" cy="37" r="3.8" fill="#FAF9F6" />
        <path d="M26 56 V46 C26 43 28 42 31 42 C33.5 42 35 43 35 46 V56 H26 Z" fill="#FAF9F6" />
        <circle cx="57" cy="37" r="3.8" fill="#FAF9F6" />
        <path d="M53 56 V46 C53 43 54.5 42 57 42 C60 42 62 43 62 46 V56 H53 Z" fill="#FAF9F6" />
      </svg>
    ),
  },
  {
    id: "evacuation-route",
    code: "SNI 7743 · Arah Evakuasi",
    title: "Arah Jalur Evakuasi",
    category: "EVAKUASI (HIJAU BNPB)",
    action:
      "Ikuti arah panah hijau dengan berjalan cepat (jangan panik atau berdesakan), bantu lansia, anak-anak, dan penyandang disabilitas, serta hindari membawa barang berat selain Tas Siaga.",
    svg: (
      <svg viewBox="0 0 88 88" className="w-20 h-20 shrink-0" role="img" aria-label="Rambu Arah Jalur Evakuasi">
        <rect x="2" y="2" width="84" height="84" rx="12" fill="#15803D" stroke="#FAF9F6" strokeWidth="3" />
        {/* Running Person */}
        <circle cx="31" cy="24" r="5.5" fill="#FAF9F6" />
        <path
          d="M20 40 L29 33 L39 36 L45 31 M31 35 L27 49 L19 60 M32 46 L42 52 L39 64"
          stroke="#FAF9F6"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Bold Directional Arrow */}
        <path d="M50 44 H74 M64 33 L75 44 L64 55" stroke="#FAF9F6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },
  {
    id: "landslide-zone",
    code: "BNPB · Rambu Peringatan Longsor",
    title: "Kawasan Rawan Tanah Longsor",
    category: "PERINGATAN BAHAYA (MERAH / KUNING BNPB)",
    action:
      "Jangan berhenti atau memarkir kendaraan di bawah tebing curam (terutama koridor Ngarai Sianok & kelok Bukittinggi–Maninjau) saat hujan lebat. Jika muncul retakan tanah atau guguran batu, segera menjauh ke area datar stabil.",
    svg: (
      <svg viewBox="0 0 88 88" className="w-20 h-20 shrink-0" role="img" aria-label="Rambu Kawasan Rawan Tanah Longsor">
        <path d="M44 7 L82 77 H6 Z" fill="#FACC15" stroke="#DC2626" strokeWidth="5.5" strokeLinejoin="round" />
        {/* Steep Slope */}
        <path d="M22 70 L38 35 L45 70 Z" fill="#1C1917" />
        {/* Falling Rocks */}
        <circle cx="51" cy="43" r="4" fill="#DC2626" />
        <circle cx="58" cy="52" r="4.8" fill="#1C1917" />
        <circle cx="64" cy="63" r="3.5" fill="#DC2626" />
        <circle cx="51" cy="61" r="3" fill="#1C1917" />
      </svg>
    ),
  },
  {
    id: "flash-flood",
    code: "BNPB · Rambu Galodo / Lahar Dingin",
    title: "Kawasan Rawan Banjir Bandang / Galodo",
    category: "PERINGATAN BAHAYA (MERAH / KUNING BNPB)",
    action:
      "Jauhi bantaran sungai hulu Gunung Marapi & Singgalang (DAS Batang Sianok, Balingka, dan Sungai Landia) saat hujan deras di puncak. Jika terdengar suara gemuruh atau air mendadak keruh berlumpur, segera lari tegak lurus ke dataran tinggi.",
    svg: (
      <svg viewBox="0 0 88 88" className="w-20 h-20 shrink-0" role="img" aria-label="Rambu Kawasan Rawan Banjir Bandang Galodo">
        <path d="M44 7 L82 77 H6 Z" fill="#FACC15" stroke="#DC2626" strokeWidth="5.5" strokeLinejoin="round" />
        {/* Surging Wave */}
        <path
          d="M19 64 C26 52 36 45 48 48 C56 50 61 56 69 55 C62 63 54 67 44 67 H19 Z"
          fill="#1C1917"
        />
        <path
          d="M24 70 Q34 65 44 70 T64 70"
          stroke="#DC2626"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        {/* Debris dots */}
        <circle cx="44" cy="38" r="3.2" fill="#DC2626" />
        <circle cx="55" cy="41" r="2.6" fill="#1C1917" />
      </svg>
    ),
  },
  {
    id: "earthquake-zone",
    code: "BNPB · Rambu Zona Gempa",
    title: "Zona Bahaya Gempa Bumi",
    category: "PERINGATAN BAHAYA (MERAH / KUNING BNPB)",
    action:
      "Terapkan prinsip Drop–Cover–Hold On (jatuhkan diri, lindungi kepala di bawah meja kokoh, berpegangan) selama guncangan. Setelah reda, segera menuju lapangan terbuka Titik Kumpul dan jauhi tebing ngarai, tiang listrik, serta kaca.",
    svg: (
      <svg viewBox="0 0 88 88" className="w-20 h-20 shrink-0" role="img" aria-label="Rambu Zona Bahaya Gempa Bumi">
        <path d="M44 7 L82 77 H6 Z" fill="#FACC15" stroke="#DC2626" strokeWidth="5.5" strokeLinejoin="round" />
        {/* Shaking building silhouette */}
        <rect x="33" y="34" width="18" height="24" rx="2" fill="#1C1917" transform="rotate(-7 42 46)" />
        <rect x="37" y="39" width="4" height="4" fill="#FACC15" transform="rotate(-7 42 46)" />
        <rect x="44" y="39" width="4" height="4" fill="#FACC15" transform="rotate(-7 42 46)" />
        {/* Seismic Crack */}
        <path
          d="M21 67 L33 61 L42 69 L53 60 L67 67"
          stroke="#DC2626"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    ),
  },
];

export function BnpbEvacuationSigns() {
  return (
    <section className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#14532D]">
            Standar Nasional BNPB · SNI 7743
          </span>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
            Panel Rambu-Rambu Evakuasi & Peringatan Bencana
          </h2>
          <p className="text-xs sm:text-sm text-[#1C1917]/70 mt-1">
            Kenali 5 rambu standar nasional yang terpasang di jalur wisata & pemukiman Kecamatan IV Koto beserta prosedur penyelamatan warga.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-bold">
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-[#14532D]">
            ■ Hijau = Zona / Arah Aman
          </span>
          <span className="px-2.5 py-1 rounded-full bg-red-100 text-[#DC2626]">
            ▲ Merah-Kuning = Waspada Bahaya
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {BNPB_SIGNS.map((sign) => {
          const isSafe = sign.category.startsWith("EVAKUASI");
          return (
            <div
              key={sign.id}
              className={`rounded-3xl bg-white border p-5 shadow-xs flex flex-col justify-between gap-4 ${
                isSafe ? "border-emerald-200" : "border-red-200"
              }`}
            >
              <div className="flex items-start gap-4">
                {sign.svg}
                <div className="space-y-1">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isSafe ? "bg-emerald-100 text-[#14532D]" : "bg-red-100 text-[#DC2626]"
                    }`}
                  >
                    {sign.code}
                  </span>
                  <h3 className="font-editorial text-lg font-bold text-[#1C1917] leading-snug">
                    {sign.title}
                  </h3>
                </div>
              </div>
              <div
                className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                  isSafe
                    ? "bg-emerald-50/70 text-[#14532D] border border-emerald-200/70"
                    : "bg-amber-50/70 text-[#1C1917]/85 border border-amber-200/70"
                }`}
              >
                <strong className="block mb-0.5 text-[#1C1917]">
                  Tindakan Warga Saat Melihat Rambu Ini:
                </strong>
                {sign.action}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
