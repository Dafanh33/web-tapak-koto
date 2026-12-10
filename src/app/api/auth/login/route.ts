import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin, setAdminSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }
    const admin = await authenticateAdmin(email, password);
    if (!admin) {
      return NextResponse.json(
        { error: "Email atau kata sandi tidak valid." },
        { status: 401 }
      );
    }
    await setAdminSessionCookie(admin);
    return NextResponse.json({ user: admin });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal login." },
      { status: 500 }
    );
  }
}
