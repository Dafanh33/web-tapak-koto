import { NextRequest, NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/jpg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

const EXT_TO_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

const MAX_BYTES = 5 * 1024 * 1024; // 5MB

function isReadOnlyServerlessEnv(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

export async function GET(req: NextRequest) {
  const rawName = req.nextUrl.searchParams.get("file") || "";
  const safeName = path.basename(rawName).replace(/[^a-zA-Z0-9._-]/g, "");
  if (!safeName || safeName.startsWith(".")) {
    return NextResponse.json({ error: "File tidak valid." }, { status: 400 });
  }

  try {
    const filePath = path.join(process.cwd(), "public", "images", "uploads", safeName);
    const data = await readFile(filePath);
    const ext = path.extname(safeName).slice(1).toLowerCase();
    const contentType = EXT_TO_MIME[ext] || "application/octet-stream";

    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "File foto produk tidak ditemukan." },
        { status: 400 }
      );
    }

    const mime = file.type.toLowerCase();
    const ext = ALLOWED_TYPES.get(mime);
    if (!ext) {
      return NextResponse.json(
        { error: "Format gambar harus JPG, PNG, WEBP, atau GIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Ukuran foto maksimal 5 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;

    // On Vercel / serverless read-only filesystem, return Data URL directly so it persists permanently in Neon PostgreSQL
    if (isReadOnlyServerlessEnv()) {
      return NextResponse.json(
        {
          url: dataUrl,
          storage: "database-data-url",
        },
        { status: 201 }
      );
    }

    const baseName =
      file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .slice(0, 32) || "produk-umkm";
    const fileName = `${Date.now()}-${baseName}.${ext}`;

    try {
      const uploadDir = path.join(process.cwd(), "public", "images", "uploads");
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, fileName), buffer);
      return NextResponse.json(
        {
          url: `/api/upload?file=${encodeURIComponent(fileName)}`,
          publicPath: `/images/uploads/${fileName}`,
          storage: "local-disk",
        },
        { status: 201 }
      );
    } catch {
      // Fallback to permanent Data URL if local disk is read-only
      return NextResponse.json(
        {
          url: dataUrl,
          storage: "database-data-url",
        },
        { status: 201 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Gagal mengunggah foto produk." },
      { status: 500 }
    );
  }
}
