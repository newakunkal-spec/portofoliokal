import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Buku tamu "Pesan". Pesan disimpan di Upstash Redis (gratis) lewat REST,
 * tanpa paket npm tambahan. Atur variabel lingkungan di Vercel:
 *   UPSTASH_REDIS_REST_URL  dan  UPSTASH_REDIS_REST_TOKEN
 * (atau KV_REST_API_URL dan KV_REST_API_TOKEN dari Vercel Storage).
 */
const KEY = "kalldev:pesan";
const MAX_KEEP = 200;
const SHOW = 50;
const SUM_KEY = "kalldev:rating:sum";
const COUNT_KEY = "kalldev:rating:count";

type Stored = { id: string; name: string; message: string; at: number; rating?: number };

function config() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

async function redis(cmd: (string | number)[]) {
  const c = config();
  if (!c) throw new Error("not_configured");
  const res = await fetch(c.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`redis_${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

export async function GET() {
  if (!config()) return NextResponse.json({ configured: false, messages: [] });
  try {
    const raw = (await redis(["LRANGE", KEY, 0, SHOW - 1])) as string[];
    const messages: Stored[] = [];
    for (const r of raw ?? []) {
      try {
        messages.push(JSON.parse(r));
      } catch {
        /* lewati data rusak */
      }
    }
    const st = (await redis(["MGET", SUM_KEY, COUNT_KEY])) as (string | null)[];
    const stats = { sum: Number(st?.[0] ?? 0) || 0, count: Number(st?.[1] ?? 0) || 0 };
    return NextResponse.json({ configured: true, messages, stats });
  } catch {
    return NextResponse.json({ configured: true, messages: [], error: "gagal_memuat" });
  }
}

export async function POST(req: Request) {
  if (!config()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  let body: { name?: unknown; message?: unknown; rating?: unknown; website?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }
  // Kolom jebakan untuk bot: manusia tidak mengisinya
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = String(body.name ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 30);
  const message = String(body.message ?? "")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 280);
  if (!name || !message) {
    return NextResponse.json({ error: "Nama dan pesan wajib diisi." }, { status: 400 });
  }
  const rating = Math.round(Number(body.rating));
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Pilih bintang 1 sampai 5." }, { status: 400 });
  }

  try {
    // Batas kirim: 1 pesan per 20 detik per pengunjung
    const ip = (req.headers.get("x-forwarded-for") ?? "anon").split(",")[0].trim();
    const who = createHash("sha256").update(ip).digest("hex").slice(0, 24);
    const ok = await redis(["SET", `kalldev:rl:${who}`, "1", "NX", "EX", 20]);
    if (ok !== "OK") {
      return NextResponse.json(
        { error: "Terlalu cepat, coba lagi beberapa detik lagi." },
        { status: 429 }
      );
    }
    const item: Stored = { id: randomUUID(), name, message, at: Date.now(), rating };
    await redis(["LPUSH", KEY, JSON.stringify(item)]);
    await redis(["LTRIM", KEY, 0, MAX_KEEP - 1]);
    await redis(["INCRBY", SUM_KEY, rating]);
    await redis(["INCR", COUNT_KEY]);
    return NextResponse.json({ ok: true, message: item });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan pesan." }, { status: 500 });
  }
}
