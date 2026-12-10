import { NextRequest, NextResponse } from "next/server";
import { generateUdaAiReply, type UdaChatTurn } from "@/lib/uda-ai";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      message?: string;
      history?: UdaChatTurn[];
    };
    const result = await generateUdaAiReply(body.message || "", body.history || []);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      {
        reply:
          "Maaf Sanak, Uda sedang mengalami gangguan singkat. Silakan coba tanyakan kembali atau kunjungi menu Wisata, UMKM, dan Siaga Bencana.",
      },
      { status: 200 }
    );
  }
}
