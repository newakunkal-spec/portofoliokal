"use client";

import { Loader2, MessageCircle, Send, Star } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import Reveal from "./Reveal";

type Msg = { id: string; name: string; message: string; at: number; rating?: number };
type Stats = { sum: number; count: number };

const LOCAL_KEY = "kalldev-pesan-lokal";
const NAME_KEY = "kalldev-pesan-nama";
const PAGE = 6;

function ago(at: number) {
  const s = Math.max(1, Math.round((Date.now() - at) / 1000));
  if (s < 60) return "baru saja";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} menit lalu`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} hari lalu`;
  return new Date(at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function readLocal(): Msg[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) ?? "[]");
  } catch {
    return [];
  }
}

/** Deretan bintang (hanya tampilan). Mendukung nilai desimal untuk rata-rata. */
function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value.toFixed(1)} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Star size={size} className="absolute inset-0 text-slate-600" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star size={size} className="fill-amber-400 text-amber-400" />
            </span>
          </span>
        );
      })}
    </span>
  );
}

const LABELS = ["", "Kurang", "Cukup", "Bagus", "Sangat bagus", "Luar biasa"];

export default function Guestbook() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [shared, setShared] = useState(true); // false = server belum diatur, pesan hanya lokal
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [website, setWebsite] = useState(""); // kolom jebakan bot
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [visible, setVisible] = useState(PAGE);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [stats, setStats] = useState<Stats>({ sum: 0, count: 0 });

  useEffect(() => {
    try {
      setName(localStorage.getItem(NAME_KEY) ?? "");
    } catch {
      /* abaikan */
    }
    let alive = true;
    fetch("/api/pesan", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { configured?: boolean; messages?: Msg[]; stats?: Stats }) => {
        if (!alive) return;
        if (d.configured) {
          setShared(true);
          setMessages(d.messages ?? []);
          setStats({ sum: d.stats?.sum ?? 0, count: d.stats?.count ?? 0 });
        } else {
          setShared(false);
          setMessages(readLocal());
        }
      })
      .catch(() => {
        if (!alive) return;
        setShared(false);
        setMessages(readLocal());
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const n = name.trim();
    const m = text.trim();
    if (!n || !m) {
      setError("Nama dan pesan wajib diisi.");
      return;
    }
    if (rating < 1) {
      setError("Pilih bintang 1 sampai 5 dulu.");
      return;
    }
    setSending(true);
    setError("");
    setDone(false);
    try {
      let added: Msg | null = null;
      if (shared) {
        const res = await fetch("/api/pesan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: n, message: m, rating, website }),
        });
        const d = (await res.json().catch(() => ({}))) as { error?: string; message?: Msg };
        if (!res.ok) throw new Error(d.error || "Gagal mengirim pesan.");
        added = d.message ?? null;
      } else {
        added = { id: String(Date.now()), name: n, message: m, at: Date.now(), rating };
        const next = [added, ...readLocal()].slice(0, 50);
        localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
      }
      if (added) setMessages((prev) => [added as Msg, ...prev]);
      if (shared) setStats((st) => ({ sum: st.sum + rating, count: st.count + 1 }));
      try {
        localStorage.setItem(NAME_KEY, n);
      } catch {
        /* abaikan */
      }
      setText("");
      setRating(0);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim pesan.");
    } finally {
      setSending(false);
    }
  };

  const summary = useMemo(() => {
    if (shared) return stats;
    const rated = messages.filter((m) => m.rating);
    return { sum: rated.reduce((a, m) => a + (m.rating ?? 0), 0), count: rated.length };
  }, [shared, stats, messages]);
  const average = summary.count ? summary.sum / summary.count : 0;
  const shown = hover || rating;

  const field =
    "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-base text-white placeholder:text-slate-500 outline-none transition focus:border-blue-400/60 focus:bg-white/[0.07]";

  return (
    <section id="pesan" className="mx-auto max-w-6xl px-5 pb-28 pt-4 lg:pb-24">
      <Reveal>
        <div className="text-center">
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">Pesan</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-slate-400">
            Tinggalkan nama dan pesan untuk saya. Pesanmu akan muncul di sini.
          </p>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Reveal>
          <form onSubmit={submit} className="glow-card space-y-4 p-6" noValidate>
            <label className="block">
              <span className="mb-2 block text-sm font-medium uppercase tracking-wider text-slate-400">
                Nama
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={30}
                autoComplete="name"
                placeholder="Nama kamu"
                className={field}
              />
            </label>
            <div>
              <span className="mb-2 block text-sm font-medium uppercase tracking-wider text-slate-400">
                Penilaian
              </span>
              <div className="flex items-center gap-3" onMouseLeave={() => setHover(0)}>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Penilaian bintang">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      key={i}
                      type="button"
                      role="radio"
                      aria-checked={rating === i}
                      aria-label={`${i} bintang`}
                      onMouseEnter={() => setHover(i)}
                      onClick={() => setRating(i)}
                      className="rounded-md p-0.5 transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                    >
                      <Star
                        size={30}
                        className={`transition-colors ${
                          i <= shown ? "fill-amber-400 text-amber-400" : "text-slate-600"
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-sm text-slate-400">{LABELS[shown] ?? ""}</span>
              </div>
            </div>
            <label className="block">
              <span className="mb-2 flex items-center justify-between text-sm font-medium uppercase tracking-wider text-slate-400">
                Pesan
                <span className="normal-case tracking-normal text-slate-500">{text.length}/280</span>
              </span>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={280}
                rows={4}
                placeholder="Tulis pesan kamu di sini..."
                className={`${field} resize-none`}
              />
            </label>
            {/* Kolom jebakan bot: tersembunyi dari manusia */}
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />
            {error && (
              <p role="alert" className="text-sm text-rose-300">
                {error}
              </p>
            )}
            {done && !error && <p className="text-sm text-emerald-300">Terima kasih, pesanmu terkirim!</p>}
            <button
              type="submit"
              disabled={sending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-8 py-4 text-base font-semibold text-white shadow-[0_10px_40px_rgba(47,109,246,0.35)] transition hover:bg-blue-500 disabled:opacity-60"
            >
              {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              {sending ? "Mengirim..." : "Kirim pesan"}
            </button>
            {!shared && !loading && (
              <p className="text-xs leading-5 text-slate-500">
                Mode lokal: server pesan belum diaktifkan, jadi pesan hanya tersimpan di perangkat ini.
              </p>
            )}
          </form>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="space-y-3">
            {summary.count > 0 && (
              <div className="glow-card flex items-center gap-5 p-5">
                <span className="text-5xl font-bold leading-none text-white">{average.toFixed(1)}</span>
                <div>
                  <Stars value={average} size={20} />
                  <p className="mt-1 text-sm text-slate-400">dari {summary.count} penilaian</p>
                </div>
              </div>
            )}
            {loading && (
              <div className="glow-card flex items-center justify-center gap-2 p-6 text-slate-400">
                <Loader2 size={18} className="animate-spin" /> Memuat pesan...
              </div>
            )}
            {!loading && messages.length === 0 && (
              <div className="glow-card flex flex-col items-center gap-3 p-8 text-center text-slate-400">
                <MessageCircle size={28} className="text-blue-400" />
                Belum ada pesan. Jadilah yang pertama!
              </div>
            )}
            {messages.slice(0, visible).map((m) => (
              <article key={m.id} className="glow-card flex gap-4 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blue-500/15 text-lg font-bold uppercase text-blue-300">
                  {m.name.trim().charAt(0) || "?"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="truncate font-semibold text-white">{m.name}</h3>
                    <time className="text-xs text-slate-500">{ago(m.at)}</time>
                  </div>
                  {m.rating ? (
                    <div className="mt-1">
                      <Stars value={m.rating} size={14} />
                    </div>
                  ) : null}
                  <p className="mt-1 whitespace-pre-line break-words text-slate-300">{m.message}</p>
                </div>
              </article>
            ))}
            {messages.length > visible && (
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE)}
                className="w-full rounded-full border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Lihat lebih banyak
              </button>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
