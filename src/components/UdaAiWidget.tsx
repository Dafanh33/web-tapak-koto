"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { X, Send, Sparkles, ArrowUpRight, Loader2 } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  links?: { label: string; href: string }[];
  sources?: { title: string; uri: string }[];
}

const QUICK_CHIPS = [
  "Rekomendasi wisata 1 hari budget 150rb",
  "Oleh-oleh khas Koto Gadang",
  "Profil Nagari Balingka & Sungai Landia",
  "Nomor darurat & status jalur aman",
];

function UdaSvgFallback({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-label="Uda AI Avatar">
      <circle cx="40" cy="40" r="40" fill="#FAF9F6" />
      {/* Dark Marawa Teluk Belanga */}
      <path d="M14 78 C16 58 26 52 40 52 C54 52 64 58 66 78 Z" fill="#7F1D1D" />
      <path d="M35 52 L40 62 L45 52" stroke="#D97706" strokeWidth="2.5" />
      {/* Face */}
      <ellipse cx="40" cy="37" rx="13" ry="15" fill="#FDE6C4" />
      {/* Minang Black Peci with Songket Gold Trim */}
      <path d="M24 27 C24 17 31 13 40 13 C49 13 56 17 56 27 L55 30 H25 L24 27 Z" fill="#1C1917" />
      <rect x="25" y="27" width="30" height="2.5" fill="#D97706" />
      {/* Eyes & Warm Smile */}
      <circle cx="35" cy="36" r="1.7" fill="#1C1917" />
      <circle cx="45" cy="36" r="1.7" fill="#1C1917" />
      <path
        d="M35.5 42.5 Q40 46.5 44.5 42.5"
        stroke="#7F1D1D"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function renderFormattedText(text: string) {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={i} className={line.trim() === "" ? "h-2" : "leading-relaxed"}>
        {parts.map((part, j) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={j} className="font-semibold text-[#1C1917]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={j}>{part}</span>
          )
        )}
      </p>
    );
  });
}

export function UdaAiWidget() {
  const [open, setOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [providerLabel, setProviderLabel] = useState("Smart RAG Nagari");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Assalamu'alaikum, Sanak! Saya **Uda AI — Tanya IV Koto**, asisten pintar yang terhubung langsung dengan data 7 Nagari, wisata, UMKM, dan status siaga bencana Kecamatan IV Koto.\n\nTanyakan rekomendasi wisata sesuai budget, oleh-oleh UMKM, profil nagari, atau jalur aman & nomor darurat!",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    const priorHistory = messages.slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history: priorHistory }),
      });
      const data = await res.json();
      if (data.provider === "gemini") {
        setProviderLabel(
          data.grounded ? "Gemini 2.5 Flash · Google Search" : "Gemini 2.5 Flash · RAG Nagari"
        );
      } else {
        setProviderLabel("Smart RAG Nagari");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text:
            data.reply ||
            "Maaf Sanak, silakan coba tanyakan seputar wisata, UMKM, atau jalur aman IV Koto.",
          links: data.suggestedLinks,
          sources: Array.isArray(data.sources) ? data.sources : undefined,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: "Koneksi sempat terganggu, Sanak. Silakan coba kirim pesan lagi.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {open && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[78vh] rounded-3xl bg-[#FAF9F6] border border-[#D97706]/40 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#14532D] via-[#14532D] to-[#7F1D1D] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#F59E0B] bg-[#FAF9F6] shrink-0 shadow-md">
                {imgError ? (
                  <UdaSvgFallback />
                ) : (
                  <img
                    src="/images/uda-ai.jpg"
                    alt="Uda AI — Tanya IV Koto"
                    className="w-full h-full object-cover"
                    onError={() => setImgError(true)}
                  />
                )}
              </div>
              <div>
                <div className="font-editorial font-bold text-base flex items-center gap-1.5">
                  Uda AI — Tanya IV Koto
                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                </div>
                <p className="text-[11px] text-emerald-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Online · {providerLabel}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              aria-label="Tutup Uda AI"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF9F6]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] ${
                    msg.role === "user"
                      ? "bg-[#7F1D1D] text-white rounded-br-sm"
                      : "bg-white border border-[#1C1917]/10 text-[#1C1917]/85 rounded-bl-sm shadow-2xs space-y-1"
                  }`}
                >
                  {msg.role === "user" ? msg.text : renderFormattedText(msg.text)}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="pt-2 mt-1 border-t border-[#1C1917]/10 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C1917]/50">
                        Sumber Google Search
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {msg.sources.map((s) => (
                          <a
                            key={s.uri}
                            href={s.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-[#D97706]/30 text-[10px] font-medium text-[#92400E] max-w-full truncate"
                          >
                            {s.title}
                            <ArrowUpRight className="w-2.5 h-2.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  {msg.links && msg.links.length > 0 && (
                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {msg.links.map((l) => (
                        <Link
                          key={l.href}
                          href={l.href}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#14532D]/10 hover:bg-[#14532D] text-[#14532D] hover:text-white text-[11px] font-semibold transition-colors"
                        >
                          {l.label}
                          <ArrowUpRight className="w-3 h-3" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-[#1C1917]/10 rounded-2xl px-3.5 py-2 text-xs text-[#1C1917]/65 inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D97706]" />
                  Uda sedang menganalisis data Nagari IV Koto...
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3.5 py-2 bg-[#F4F0E8] border-t border-[#1C1917]/10">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C1917]/55 mb-1.5">
              Pertanyaan Cepat
            </p>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-white hover:bg-[#7F1D1D] hover:text-white border border-[#D97706]/35 text-[11px] font-medium text-[#1C1917] transition-colors cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-white border-t border-[#1C1917]/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya Uda seputar IV Koto..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF9F6] border border-[#1C1917]/15 text-xs sm:text-sm focus:outline-none focus:border-[#7F1D1D]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-[#7F1D1D] hover:bg-[#5C1313] disabled:opacity-40 text-white transition-colors cursor-pointer"
              aria-label="Kirim Pesan"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="group relative flex items-center gap-3 pl-2 pr-4 py-2 rounded-full bg-[#14532D] hover:bg-[#166534] text-white shadow-xl border-2 border-[#D97706] transition-all hover:scale-[1.03] cursor-pointer"
        aria-label="Buka Asisten Virtual Uda AI — Tanya IV Koto"
      >
        <span className="absolute -inset-1 rounded-full border-2 border-[#D97706]/60 animate-pulse-ring pointer-events-none" />
        <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#F59E0B] bg-[#FAF9F6] shrink-0">
          {imgError ? (
            <UdaSvgFallback />
          ) : (
            <img
              src="/images/uda-ai.jpg"
              alt="Uda AI"
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          )}
        </div>
        <div className="text-left leading-tight">
          <div className="text-xs font-bold flex items-center gap-1">
            Uda AI
            <Sparkles className="w-3 h-3 text-[#F59E0B]" />
          </div>
          <div className="text-[10px] text-amber-200">Tanya IV Koto</div>
        </div>
      </button>
    </div>
  );
}
