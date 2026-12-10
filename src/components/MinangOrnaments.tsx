import React from "react";

/**
 * Pembatas section bermotif geometris ukiran/songket Minangkabau (Pucuak Rabuang & Saik Galamai)
 */
export function SongketDivider({
  className = "",
  variant = "gold",
}: {
  className?: string;
  variant?: "gold" | "marawa" | "light";
}) {
  const stroke =
    variant === "light" ? "#F59E0B" : variant === "marawa" ? "#7F1D1D" : "#D97706";
  const accent =
    variant === "light" ? "#FAF9F6" : variant === "marawa" ? "#D97706" : "#7F1D1D";

  return (
    <div className={`w-full overflow-hidden py-3 select-none ${className}`} aria-hidden="true">
      <div className="flex items-center justify-center gap-3 max-w-7xl mx-auto px-4">
        <div
          className="h-px flex-1 opacity-35"
          style={{ background: `linear-gradient(90deg, transparent, ${stroke})` }}
        />
        <svg
          width="160"
          height="20"
          viewBox="0 0 160 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
        >
          {/* Pucuak Rabuang center diamond */}
          <path d="M80 2 L90 10 L80 18 L70 10 Z" stroke={stroke} strokeWidth="1.4" />
          <path d="M80 5.5 L85.5 10 L80 14.5 L74.5 10 Z" fill={accent} fillOpacity="0.85" />
          {/* Left motif */}
          <path d="M52 10 L60 4 L68 10 L60 16 Z" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.8" />
          <circle cx="60" cy="10" r="1.8" fill={stroke} />
          <path d="M24 10 L36 6 L48 10 L36 14 Z" stroke={stroke} strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="14" cy="10" r="1.5" fill={stroke} fillOpacity="0.5" />
          {/* Right motif */}
          <path d="M92 10 L100 4 L108 10 L100 16 Z" stroke={stroke} strokeWidth="1.1" strokeOpacity="0.8" />
          <circle cx="100" cy="10" r="1.8" fill={stroke} />
          <path d="M112 10 L124 6 L136 10 L124 14 Z" stroke={stroke} strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="146" cy="10" r="1.5" fill={stroke} fillOpacity="0.5" />
        </svg>
        <div
          className="h-px flex-1 opacity-35"
          style={{ background: `linear-gradient(270deg, transparent, ${stroke})` }}
        />
      </div>
    </div>
  );
}

/**
 * Ornamen sudut kartu unggulan ala ukiran Minangkabau
 */
export function SongketCornerAccent({ className = "" }: { className?: string }) {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path d="M2 2 H34 L22 14 H14 V22 L2 34 V2 Z" stroke="#D97706" strokeOpacity="0.45" strokeWidth="1.2" />
      <path d="M7 7 H20 L13.5 13.5 L7 20 V7 Z" fill="#D97706" fillOpacity="0.18" />
      <circle cx="11" cy="11" r="1.6" fill="#7F1D1D" fillOpacity="0.7" />
    </svg>
  );
}

/**
 * Garis Tiga Warna Marawa Minangkabau (Hitam - Merah Marun - Kuning Emas)
 */
export function MarawaStripe({ className = "h-1" }: { className?: string }) {
  return (
    <div className={`w-full grid grid-cols-3 ${className}`} aria-hidden="true">
      <div className="bg-[#1C1917]" />
      <div className="bg-[#7F1D1D]" />
      <div className="bg-[#D97706]" />
    </div>
  );
}

/**
 * Emblem Rumah Gadang / Gonjong Minimalis untuk Brand Logo
 */
export function GonjongEmblem({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <rect width="48" height="48" rx="12" fill="#7F1D1D" />
      <rect x="2" y="2" width="44" height="44" rx="10" stroke="#D97706" strokeOpacity="0.6" strokeWidth="1.2" />
      {/* Curved Gonjong Roof Silhouette */}
      <path
        d="M8 24 C12 22 14 14 15 10 C17 16 20 19 24 19 C28 19 31 16 33 10 C34 14 36 22 40 24 L35 28 H13 L8 24 Z"
        fill="#D97706"
      />
      {/* House Base */}
      <path d="M14 29 H34 L36 37 H12 L14 29 Z" fill="#FAF9F6" fillOpacity="0.95" />
      <rect x="21" y="31" width="6" height="6" rx="1" fill="#7F1D1D" />
      {/* Star Diamond Accent */}
      <path d="M24 11 L26 14 L24 17 L22 14 Z" fill="#FAF9F6" />
    </svg>
  );
}
