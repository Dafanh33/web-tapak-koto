"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { X, Send, Sparkles, ArrowUpRight, Loader2 } from "lucide-react";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  links?: { label: string; href: string }[];
}

const QUICK_CHIPS = [
  "Rekomendasi wisata 1 hari budget 150rb",
  "Oleh-oleh khas Koto Gadang",
  "Jalur aman dari Bukittinggi ke Koto Gadang",
  "Nomor darurat bencana",
];

function UniSvgFallback({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-label="Uni AI Avatar">
      <circle cx="40" cy="40" r="40" fill="#FAF9F6" />
      {/* Emerald Baju Kurung */}
      <path d="M14 78 C16 58 26 52 40 52 C54 52 64 58 66 78 Z" fill="#14532D" />
      <path d="M34 52 L40 62 L46 52" stroke="#D97706" strokeWidth="2.5" />
      {/* Golden Yellow Hijab */}
      <path
        d="M20 42 C20 22 29 14 40 14 C51 14 60 22 60 42 C60 54 52 60 40 60 C28 60 20 54 20 42 Z"
        fill="#D97706"
      />
      {/* Face */}
      <ellipse cx="40" cy="36" rx="13" ry="15" fill="#FDE6C4" />
      {/* Eyes & Smile */}
      <circle cx="35" cy="35" r="1.7" fill="#1C1917" />
      <circle cx="45" cy="35" r="1.7" fill="#1C1917" />
      <path
        d="M35.5 41.5 Q40 45.5 44.5 41.5"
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

export function UniAiWidget() {
  const [open, setOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Assalamu'alaikum, Sanak! Saya **Uni AI Tapak Koto**, pemandu digital pintar Kecamatan IV Koto.\n\nTanyakan rekomendasi wisata sesuai budget, oleh-oleh UMKM asli, kondisi jalur aman Ngarai Sianok, atau nomor darurat bencana!",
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
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text:
            data.reply ||
            "Maaf Sanak, silakan coba tanyakan seputar wisata, UMKM, atau jalur aman IV Koto.",
          links: data.suggestedLinks,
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
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] max-h-[78vh] rounded-3xl bg-[#FAF9F6] border border-[#D97706]/40 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#14532D] via-[#14532D] to-[#7F1D1D] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#F59E0B] bg-[#FAF9F6] shrink-0 shadow-md">
                {imgError ? (
                  <UniSvgFallback />
                ) : (
                  <img
                    src="/images/ai-assistant.png"
                    alt="Uni AI Tapak Koto"
                    className="w-full h-full object-cover"
                    onError={() => setImgError(true)}
                  />
                )}
              </div>
              <div>
                <div className="font-editorial font-bold text-base flex items-center gap-1.5">
                  Uni AI Tapak Koto
                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                </div>
                <p className="text-[11px] text-emerald-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Online · Terhubung Data Nagari Real-Time
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              aria-label="Tutup Uni AI"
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
                  Uni sedang memeriksa data Nagari...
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
              placeholder="Tanya Uni seputar IV Koto..."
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
        aria-label="Buka Asisten Virtual Uni AI Tapak Koto"
      >
        <span className="absolute -inset-1 rounded-full border-2 border-[#D97706]/60 animate-pulse-ring pointer-events-none" />
        <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#F59E0B] bg-[#FAF9F6] shrink-0">
          {imgError ? (
            <UniSvgFallback />
          ) : (
            <img
              src="/images/ai-assistant.png"
              alt="Uni AI"
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          )}
        </div>
        <div className="text-left leading-tight">
          <div className="text-xs font-bold flex items-center gap-1">
            Uni AI
            <Sparkles className="w-3 h-3 text-[#F59E0B]" />
          </div>
          <div className="text-[10px] text-amber-200">Tanya Tapak Koto</div>
        </div>
      </button>
    </div>
  );
}
