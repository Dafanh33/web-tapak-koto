import {
  getAllDestinations,
  getAllUmkmProducts,
  getAllDisasterStatuses,
  getAllNagaris,
} from "@/lib/data-store";
import {
  EMERGENCY_CONTACTS,
  HEALTH_FACILITIES_SEED,
  NATIONAL_FIGURES_KOTO_GADANG,
} from "@/lib/seed-data";
import { formatRupiah } from "@/lib/format";

export interface UdaChatTurn {
  role: "user" | "assistant";
  text: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface UdaChatResponse {
  reply: string;
  suggestedLinks: { label: string; href: string }[];
  provider: "gemini" | "local-rag";
  model?: string;
  grounded?: boolean;
  sources?: GroundingSource[];
}

function buildSuggestedLinks(query: string): { label: string; href: string }[] {
  const q = query.toLowerCase();
  const links: { label: string; href: string }[] = [];

  if (
    q.includes("darurat") ||
    q.includes("bencana") ||
    q.includes("bpbd") ||
    q.includes("longsor") ||
    q.includes("galodo") ||
    q.includes("evakuasi") ||
    q.includes("puskesmas") ||
    q.includes("camat")
  ) {
    links.push({ label: "Pusat Siaga Bencana", href: "/siaga-bencana" });
    links.push({ label: "Cek Jalur Aman di Peta Pintar", href: "/peta-pintar" });
  }
  if (
    q.includes("peta") ||
    q.includes("rute") ||
    q.includes("jalur") ||
    q.includes("jarak") ||
    q.includes("waktu tempuh") ||
    q.includes("bukittinggi") ||
    q.includes("koordinat")
  ) {
    links.push({ label: "Buka Peta Pintar & Live Tracker", href: "/peta-pintar" });
  }
  if (
    q.includes("wisata") ||
    q.includes("budget") ||
    q.includes("janjang") ||
    q.includes("ngarai") ||
    q.includes("taruko") ||
    q.includes("sarasah") ||
    q.includes("tiket") ||
    q.includes("sejarah")
  ) {
    links.push({ label: "Jelajahi Wisata & E-Ticket", href: "/wisata" });
  }
  if (
    q.includes("umkm") ||
    q.includes("oleh") ||
    q.includes("perak") ||
    q.includes("sulaman") ||
    q.includes("kopi") ||
    q.includes("madu") ||
    q.includes("itiak") ||
    q.includes("rendang") ||
    q.includes("keripik") ||
    q.includes("mukena")
  ) {
    links.push({ label: "Buka Katalog UMKM Digital", href: "/umkm" });
  }

  if (links.length === 0) {
    links.push(
      { label: "Peta Pintar IV Koto", href: "/peta-pintar" },
      { label: "Jelajahi Wisata", href: "/wisata" },
      { label: "Katalog UMKM", href: "/umkm" }
    );
  }
  return links.slice(0, 3);
}

async function loadRagData() {
  const [nagaris, destinations, products, disasters] = await Promise.all([
    getAllNagaris(),
    getAllDestinations(),
    getAllUmkmProducts(false),
    getAllDisasterStatuses(),
  ]);
  return { nagaris, destinations, products, disasters };
}

function formatRagSystemPrompt(data: Awaited<ReturnType<typeof loadRagData>>): string {
  const nagariSection = data.nagaris
    .map(
      (n) =>
        `- ${n.name} (Koordinat: ${n.latitude}, ${n.longitude}): Luas ${n.areaKm2} km², Ketinggian ${
          n.elevationRange || `${n.elevation} mdpl`
        }, Penduduk ±${n.population} jiwa, Wali Nagari: ${n.waliNagari}, Kerawanan Bencana: ${
          n.disasterRisk
        }, Status Jalan: ${n.roadStatus}, Komoditas: ${n.commodities.join(
          ", "
        )}, Titik Evakuasi: ${n.evacuationPoint}. Profil: ${n.description}`
    )
    .join("\n");

  const wisataSection = data.destinations
    .map(
      (d) =>
        `- ${d.name} (${d.nagariName}, kategori: ${d.category}, Koordinat: ${d.latitude}, ${
          d.longitude
        }): Tiket ${formatRupiah(d.ticketPrice)}, Pemandu Pokdarwis ${formatRupiah(
          d.guidePrice
        )}, Workshop ${
          d.workshopPrice > 0 ? `${d.workshopName} (${formatRupiah(d.workshopPrice)})` : "Tidak ada"
        }, Jam ${d.openHours}, Akses Jalan: ${d.roadAccessStatus} (${d.roadNote}). Ringkasan: ${
          d.shortDesc
        } Sejarah: ${d.history}`
    )
    .join("\n");

  const umkmSection = data.products
    .map(
      (p) =>
        `- ${p.name} (${p.nagariName}, kategori: ${p.category}): Harga ${formatRupiah(
          p.price
        )} / ${p.unit}, Stok: ${p.stock}, Pengrajin: ${p.artisanName} (${
          p.artisanRole
        }). Deskripsi: ${p.description} Kisah: ${p.resilienceStory}`
    )
    .join("\n");

  const disasterSection = data.disasters
    .map(
      (s) =>
        `- ${s.nagariName} (${s.corridorName}): Alert=${s.alertLevel}, Jalan=${s.roadStatus}, Curah Hujan=${s.rainfallMm} mm, Sungai=${s.riverDischarge}, Status Gunung/Cuaca=${s.volcanoStatus}, Catatan=${s.roadNote}, Evakuasi=${s.evacuationPoint} (Koordinat Evakuasi: ${s.evacuationLat}, ${s.evacuationLng}, Kapasitas ${s.evacuationCapacity} jiwa)`
    )
    .join("\n");

  const figuresSection = NATIONAL_FIGURES_KOTO_GADANG.map(
    (f) => `- ${f.name} (${f.years}) — ${f.title}: ${f.legacy}`
  ).join("\n");

  const referenceCoords = [
    "- Jam Gadang Bukittinggi (Titik Referensi Utama): -0.3052, 100.3692",
    "- Simpang Padang Lua (Jalur Lintas): -0.3358, 100.3772",
    "- Kantor Camat IV Koto (Nagari Balingka): -0.3595, 100.3522 (Telp: 0752-625008)",
    "- UPTD Puskesmas IV Koto (Nagari Guguak Tabek Sarojo): -0.3248, 100.3635 (Telp: 0752-625119)",
    ...HEALTH_FACILITIES_SEED.map(
      (f) =>
        `- ${f.name} (${f.nagariName}, Koordinat: ${f.latitude}, ${f.longitude}): ${f.phone} — ${f.address}`
    ),
    ...EMERGENCY_CONTACTS.map((c) => `- Kontak Darurat ${c.name}: ${c.phone} (${c.role})`),
  ].join("\n");

  return `Anda adalah "Uda AI — Tanya IV Koto", asisten digital pintar resmi Portal Smart Nagari Kecamatan IV Koto, Kabupaten Agam, Sumatera Barat (Program KKN-PPM Universitas Gadjah Mada Periode II 2027 "Tapak Koto").

GAYA KOMUNIKASI:
- Ramah, cerdas, presisi, sopan khas Minangkabau (sapa pengguna dengan "Sanak"), berbahasa Indonesia yang jelas, terstruktur (gunakan bullet/bold markdown bila membantu).

ATURAN PENGETAHUAN & GROUNDING:
1. Prioritaskan data lapangan terverifikasi Kecamatan IV Koto di bawah ini sebagai sumber kebenaran utama untuk profil 7 Nagari, wisata, UMKM, harga, koordinat peta, status jalan/bencana, dan kontak darurat.
2. JANGAN pernah mengubah fakta resmi berikut: Kantor Camat IV Koto berlokasi di Nagari Balingka, UPTD Puskesmas IV Koto berlokasi di Nagari Guguak Tabek Sarojo, Wali Nagari Guguak Tabek Sarojo adalah Nasdi Azis, Wali Nagari Sianok Anam Suku adalah Eric Joulians St. Palindih, Wali Nagari Sungai Landia adalah Refli Suhemi, dan tingkat kerawanan bencana Sungai Landia adalah Tinggi.
3. Untuk pertanyaan rute, jarak, dan estimasi waktu tempuh: gunakan koordinat lintang/bujur di bawah ini (dengan faktor kelokan jalan pegunungan IV Koto ~1.32x jarak lurus; kecepatan rata-rata Motor ~34 km/jam dan Mobil ~26 km/jam) serta manfaatkan Google Search Grounding untuk memperkaya akurasi jalur, kondisi lalu lintas, sejarah Minangkabau/Agam, maupun pertanyaan umum lainnya.
4. Untuk pertanyaan sejarah, budaya, wisata luar IV Koto, atau pengetahuan umum: jawab secara cerdas, presisi, dan informatif dengan memanfaatkan pengetahuan Anda serta Google Search Grounding.

=== DATA 7 NAGARI KECAMATAN IV KOTO & KOORDINAT ===
${nagariSection}

=== DATA DESTINASI WISATA & KOORDINAT PETA ===
${wisataSection}

=== DATA PRODUK UMKM TERVERIFIKASI ===
${umkmSection}

=== STATUS KEBENCANAAN, JALUR & KOORDINAT EVAKUASI ===
${disasterSection}

=== TOKOH NASIONAL & SEJARAH KOTO GADANG ===
${figuresSection}

=== KOORDINAT REFERENSI, FASKES & KONTAK DARURAT RESMI ===
${referenceCoords}`;
}

function buildGeminiContents(message: string, history: UdaChatTurn[]) {
  const cleaned: { role: "user" | "model"; parts: { text: string }[] }[] = [];

  for (const turn of history.slice(-8)) {
    const text = (turn.text || "").trim();
    if (!text) continue;
    const role: "user" | "model" = turn.role === "assistant" ? "model" : "user";
    // Gemini requires conversation to start with a user turn
    if (cleaned.length === 0 && role === "model") continue;

    // Avoid consecutive identical roles by merging
    if (cleaned.length > 0 && cleaned[cleaned.length - 1].role === role) {
      cleaned[cleaned.length - 1].parts.push({ text });
    } else {
      cleaned.push({ role, parts: [{ text }] });
    }
  }

  // Avoid duplicating the current user message if already at the end of history
  const last = cleaned[cleaned.length - 1];
  if (
    last &&
    last.role === "user" &&
    last.parts[last.parts.length - 1]?.text.trim() === message.trim()
  ) {
    return cleaned;
  }

  if (last && last.role === "user") {
    last.parts.push({ text: message });
  } else {
    cleaned.push({ role: "user", parts: [{ text: message }] });
  }

  return cleaned;
}

const GEMINI_MODEL_CANDIDATES = ["gemini-2.5-flash", "gemini-3.5-flash-lite"];

async function callGeminiModel(
  geminiKey: string,
  model: string,
  systemPrompt: string,
  contents: { role: "user" | "model"; parts: { text: string }[] }[],
  enableSearchGrounding: boolean
) {
  const body: Record<string, unknown> = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents,
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 1200,
    },
  };

  if (enableSearchGrounding) {
    body.tools = [{ google_search: {} }];
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      geminiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    const err = new Error(`Gemini (${model}) HTTP ${res.status}: ${errText.slice(0, 300)}`);
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }

  const json = await res.json();
  const candidate = json?.candidates?.[0];
  const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
  const replyText = parts
    .map((p: { text?: string }) => p.text || "")
    .filter(Boolean)
    .join("\n")
    .trim();

  const groundingChunks = candidate?.groundingMetadata?.groundingChunks;
  const sources: GroundingSource[] = Array.isArray(groundingChunks)
    ? groundingChunks
        .map((c: { web?: { title?: string; uri?: string } }) =>
          c?.web?.uri
            ? { title: c.web.title || "Sumber Google Search", uri: c.web.uri }
            : null
        )
        .filter((x: GroundingSource | null): x is GroundingSource => Boolean(x))
        .slice(0, 4)
    : [];

  return {
    model,
    replyText,
    grounded: Boolean(candidate?.groundingMetadata) || sources.length > 0,
    sources,
  };
}

async function runSmartLocalRag(
  message: string,
  data: Awaited<ReturnType<typeof loadRagData>>
): Promise<UdaChatResponse> {
  const q = message.trim().toLowerCase();
  const links = buildSuggestedLinks(message);

  // 1. Check specific facility/office questions (Camat, Puskesmas, Emergency)
  if (
    q.includes("darurat") ||
    q.includes("bpbd") ||
    q.includes("longsor") ||
    q.includes("banjir") ||
    q.includes("galodo") ||
    q.includes("lahar") ||
    q.includes("bencana") ||
    q.includes("evakuasi") ||
    q.includes("puskesmas") ||
    q.includes("camat") ||
    q.includes("polsek")
  ) {
    const alertSummary = data.disasters
      .filter((d) => d.alertLevel !== "AMAN")
      .map(
        (d) =>
          `• **${d.nagariName}** (${d.alertLevel} · ${d.roadStatus.replace(/_/g, " ")}): ${d.roadNote}`
      )
      .join("\n");

    const contacts = EMERGENCY_CONTACTS.slice(0, 4)
      .map((c) => `• **${c.name}**: ${c.phone} (${c.role})`)
      .join("\n");

    return {
      provider: "local-rag",
      reply: `Assalamu'alaikum, Sanak! Berikut informasi **Siaga Bencana & Kontak Darurat Resmi Kecamatan IV Koto**:\n\n**Koridor dengan Status Waspada:**\n${
        alertSummary || "• Seluruh 7 koridor utama IV Koto terpantau AMAN & lancar."
      }\n\n**Kontak Darurat & Fasilitas Utama (Tervalidasi):**\n${contacts}\n\nCatatan penting: **Kantor Camat IV Koto** berada di **Nagari Balingka** (${
        EMERGENCY_CONTACTS[3]?.phone
      }), sedangkan **UPTD Puskesmas IV Koto** berada di **Nagari Guguak Tabek Sarojo** (${
        EMERGENCY_CONTACTS[1]?.phone
      }).`,
      suggestedLinks: links,
    };
  }

  // 2. Check specific Nagari queries
  const nagariMatches = data.nagaris.filter((n) => {
    const shortName = n.name.toLowerCase().replace("nagari ", "");
    return (
      q.includes(shortName) ||
      shortName.split(" ").some((tok) => tok.length >= 4 && q.includes(tok))
    );
  });

  if (nagariMatches.length > 0 && !q.includes("budget") && !q.includes("oleh-oleh")) {
    const formatted = nagariMatches
      .slice(0, 2)
      .map((nag) => {
        const dis = data.disasters.find((d) => d.nagariId === nag.id);
        return `**${nag.name}** — *${nag.tagline}*\n${nag.description}\n• **Luas & Ketinggian**: ${nag.areaKm2} km² · ${
          nag.elevationRange || `${nag.elevation} mdpl`
        }\n• **Koordinat**: ${nag.latitude}, ${nag.longitude}\n• **Penduduk**: ±${nag.population.toLocaleString(
          "id-ID"
        )} jiwa\n• **Wali Nagari**: ${nag.waliNagari}\n• **Komoditas Unggulan**: ${nag.commodities.join(
          ", "
        )}\n• **Kerawanan Bencana & Jalur**: **${nag.disasterRisk}** (${
          dis?.roadStatus.replace(/_/g, " ") || nag.roadStatus
        })\n• **Titik Evakuasi**: ${nag.evacuationPoint}`;
      })
      .join("\n\n");

    return {
      provider: "local-rag",
      reply: `Berikut profil data lapangan tervalidasi dari database IV Koto untuk Sanak:\n\n${formatted}`,
      suggestedLinks: links,
    };
  }

  // 3. Route / road condition
  if (
    q.includes("jalur") ||
    q.includes("rute") ||
    q.includes("aman") ||
    q.includes("jalan") ||
    q.includes("bukittinggi") ||
    q.includes("maninjau") ||
    q.includes("peta")
  ) {
    const kotoGadang = data.disasters.find((d) => d.nagariId === "nag-koto-gadang");
    const sianok = data.disasters.find((d) => d.nagariId === "nag-sianok-anam-suku");
    const sungaiLandia = data.disasters.find((d) => d.nagariId === "nag-sungai-landia");
    const balingka = data.disasters.find((d) => d.nagariId === "nag-balingka");

    return {
      provider: "local-rag",
      reply: `Kondisi jalur utama **Kecamatan IV Koto** berdasarkan pemantauan terkini:\n\n1. **Bukittinggi → Koto Gadang**: **${
        kotoGadang?.roadStatus.replace(/_/g, " ") || "BUKA LANCAR"
      }** (${kotoGadang?.alertLevel || "AMAN"}). ${kotoGadang?.roadNote || ""}\n2. **Lembah Ngarai Sianok – Puncak Taruko**: **${
        sianok?.roadStatus.replace(/_/g, " ") || "BUKA WASPADA"
      }**. ${sianok?.roadNote || ""}\n3. **Sungai Landia (Jalur Bukittinggi–Maninjau & DAS Batang Sungai Landia)**: **${
        sungaiLandia?.roadStatus.replace(/_/g, " ") || "BUKA WASPADA"
      }** — kerawanan longsor & galodo **Tinggi**, nyalakan lampu kabut saat sore/hujan.\n4. **Koridor Balingka – Koto Tuo**: **${
        balingka?.roadStatus.replace(/_/g, " ") || "BUKA WASPADA"
      }**. ${balingka?.roadNote || ""}\n\nSanak bisa simulasi rute multi-stop dan estimasi BBM di **Peta Pintar (/peta-pintar)**!`,
      suggestedLinks: links,
    };
  }

  // 4. Budget Trip Planner
  if (
    q.includes("budget") ||
    q.includes("rencana") ||
    q.includes("itinerary") ||
    q.includes("1 hari") ||
    q.includes("wisata") ||
    q.includes("rekomendasi") ||
    q.includes("150")
  ) {
    const numMatch = q.match(/(\d+)\s*(rb|ribu|k|000)?/);
    let budget = 150000;
    if (numMatch) {
      const raw = parseInt(numMatch[1], 10);
      budget = raw < 1000 ? raw * 1000 : raw;
    }

    const topDests = data.destinations.slice(0, 3);
    const affordableUmkm = [...data.products]
      .sort((a, b) => a.price - b.price)
      .filter((p) => p.price <= Math.max(60000, budget * 0.45));
    const umkmPick = affordableUmkm[0] || data.products[0];
    const ticketTotal = topDests.reduce((s, d) => s + d.ticketPrice, 0);
    const makanEstimasi = 45000;
    const transportEstimasi = 25000;
    const grandTotal = ticketTotal + makanEstimasi + transportEstimasi + (umkmPick?.price || 0);

    return {
      provider: "local-rag",
      reply: `Rancak bana, Sanak! Ini rekomendasi **Wisata 1 Hari di IV Koto** sesuai budget **${formatRupiah(
        budget
      )}**:\n\n• **07.30 WIB** — **${topDests[0]?.name}** (${
        topDests[0]?.nagariName
      }, tiket ${formatRupiah(topDests[0]?.ticketPrice || 15000)})\n• **10.30 WIB** — **${
        topDests[1]?.name
      }** (${topDests[1]?.nagariName}, tiket ${formatRupiah(
        topDests[1]?.ticketPrice || 10000
      )})\n• **12.30 WIB** — Kuliner **Itiak Lado Hijau Koto Gadang** (±${formatRupiah(
        makanEstimasi
      )})\n• **15.00 WIB** — Belanja UMKM: **${umkmPick?.name}** (${formatRupiah(
        umkmPick?.price || 55000
      )})\n\n**Estimasi Total**: **${formatRupiah(grandTotal)}** (sudah termasuk estimasi BBM lokal ±${formatRupiah(
        transportEstimasi
      )}). Pesan E-Ticket QR langsung di halaman Wisata!`,
      suggestedLinks: links,
    };
  }

  // 5. UMKM / Souvenirs / Keyword scoring
  const tokens = q
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 3);

  const scoredProducts = data.products
    .map((p) => {
      const hay = `${p.name} ${p.category} ${p.nagariName} ${p.artisanName} ${p.description}`.toLowerCase();
      const score = tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (
    scoredProducts.length > 0 ||
    q.includes("oleh-oleh") ||
    q.includes("oleh oleh") ||
    q.includes("umkm") ||
    q.includes("beli")
  ) {
    const picks = (
      scoredProducts.length > 0 ? scoredProducts.map((x) => x.p) : data.products.slice(0, 4)
    ).slice(0, 4);
    const listText = picks
      .map(
        (p) =>
          `• **${p.name}** (${p.nagariName}) — **${formatRupiah(p.price)}** / ${p.unit}\n  Pengrajin: ${p.artisanName}`
      )
      .join("\n");

    return {
      provider: "local-rag",
      reply: `Ini rekomendasi **Produk UMKM Terkurasi Kecamatan IV Koto** langsung dari tangan warga & pengrajin nagari:\n\n${listText}\n\nSanak bisa menambahkan produk ke keranjang multi-UMKM lalu kirim pesanan otomatis via WhatsApp pengrajin.`,
      suggestedLinks: links,
    };
  }

  // 6. Destination keyword match
  const scoredDests = data.destinations
    .map((d) => {
      const hay = `${d.name} ${d.category} ${d.nagariName} ${d.shortDesc} ${d.description}`.toLowerCase();
      const score = tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      return { d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scoredDests.length > 0) {
    const top = scoredDests.slice(0, 3).map((x) => x.d);
    const listText = top
      .map(
        (d) =>
          `• **${d.name}** (${d.nagariName}) — Tiket ${
            d.ticketPrice === 0 ? "Gratis" : formatRupiah(d.ticketPrice)
          } · Jalan **${d.roadAccessStatus}**\n  ${d.shortDesc}`
      )
      .join("\n");
    return {
      provider: "local-rag",
      reply: `Berikut destinasi wisata yang cocok dengan pencarian Sanak:\n\n${listText}`,
      suggestedLinks: links,
    };
  }

  // 7. Default overview
  return {
    provider: "local-rag",
    reply: `Assalamu'alaikum, Sanak! Saya **Uda AI — Tanya IV Koto**, asisten pintar terhubung ke data lapangan **7 Nagari Kecamatan IV Koto, Agam**.\n\nSaat ini tersedia **${data.destinations.length} destinasi wisata**, **${data.products.length} produk UMKM terkurasi**, serta pemantauan **${data.disasters.length} koridor kebencanaan** secara real-time.\n\nSanak boleh tanyakan ke Uda seputar:\n• Rencana wisata sesuai budget (cth: *"Rekomendasi wisata 1 hari budget 150rb"*)\n• Profil lengkap 7 Nagari (Koto Gadang, Guguak Tabek Sarojo, Sianok Anam Suku, Koto Tuo, Koto Panjang, Balingka, Sungai Landia)\n• Oleh-oleh perak filigree, sulaman Suji Caia, kopi Singgalang, & keripik balado\n• Status jalur aman & nomor darurat resmi BPBD/Puskesmas/Camat IV Koto`,
    suggestedLinks: links,
  };
}

export async function generateUdaAiReply(
  message: string,
  history: UdaChatTurn[] = []
): Promise<UdaChatResponse> {
  const data = await loadRagData();
  const links = buildSuggestedLinks(message);
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  // Only use local RAG fallback when GEMINI_API_KEY is empty
  if (!geminiKey) {
    return runSmartLocalRag(message, data);
  }

  const systemPrompt = formatRagSystemPrompt(data);
  const contents = buildGeminiContents(message, history);

  // Primary: Google Gemini (gemini-2.5-flash, auto-fallback to gemini-3.5-flash-lite if 404) with Google Search Grounding
  let lastError: Error | null = null;
  for (const model of GEMINI_MODEL_CANDIDATES) {
    try {
      const result = await callGeminiModel(geminiKey, model, systemPrompt, contents, true);
      if (result.replyText) {
        return {
          reply: result.replyText,
          suggestedLinks: links,
          provider: "gemini",
          model: result.model,
          grounded: result.grounded,
          sources: result.sources,
        };
      }
    } catch (err) {
      const e = err as Error & { status?: number };
      lastError = e;
      console.error(`[Uda AI] ${model} + Google Search error:`, e.message);
      // If model itself is 404 (retired/unavailable for key), try next model candidate
      if (e.status === 404) continue;
      // Otherwise retry same model once without search grounding
      try {
        const retryResult = await callGeminiModel(geminiKey, model, systemPrompt, contents, false);
        if (retryResult.replyText) {
          return {
            reply: retryResult.replyText,
            suggestedLinks: links,
            provider: "gemini",
            model: retryResult.model,
            grounded: false,
            sources: [],
          };
        }
      } catch (retryErr) {
        lastError = retryErr as Error;
        console.error(`[Uda AI] ${model} retry error:`, (retryErr as Error).message);
      }
    }
  }

  throw lastError || new Error("Gemini tidak mengembalikan teks jawaban.");
}
