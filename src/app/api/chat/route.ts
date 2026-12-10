import { NextRequest, NextResponse } from "next/server";
import { generateUdaAiReply, type UdaChatTurn } from "@/lib/uda-ai";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      message?: string;
      history?: UdaChatTurn[];
    };
    const message = (body.message || "").trim();
    if (!message) {
      return NextResponse.json(
        { error: "Pesan tidak boleh kosong." },
        { status: 400 }
      );
    }

    const result = await generateUdaAiReply(message, body.history || []);
    return NextResponse.json(result);
  } catch (err) {
    const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
    console.error("[/api/chat] Error:", (err as Error).message);
    return NextResponse.json(
      {
        reply: hasGeminiKey
          ? "Maaf Sanak, koneksi ke layanan Google Gemini (`gemini-2.5-flash`) sedang terkendala atau API key belum valid/aktif. Silakan coba beberapa saat lagi atau periksa `GEMINI_API_KEY` di `.env`."
          : "Maaf Sanak, Uda AI sedang mengalami gangguan singkat. Silakan coba tanyakan kembali atau buka halaman Wisata, UMKM, dan Siaga Bencana.",
        suggestedLinks: [
          { label: "Peta Pintar IV Koto", href: "/peta-pintar" },
          { label: "Jelajahi Wisata", href: "/wisata" },
          { label: "Siaga Bencana", href: "/siaga-bencana" },
        ],
        provider: hasGeminiKey ? "gemini" : "local-rag",
        error: (err as Error).message,
      },
      { status: 200 }
    );
  }
}
