"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ListMusic, Pause, Play, SkipBack, SkipForward, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMusic } from "./MusicProvider";

const fmt = (s: number) =>
  !isFinite(s) || s < 0 ? "0:00" : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * Pemutar musik melayang di pojok kanan bawah: daftar lagu (playlist),
 * putar/jeda, lagu sebelumnya/berikutnya, dan bilah progres yang bisa digeser.
 * Semua file di public/audio otomatis masuk daftar.
 */
export default function MusicPlayer() {
  const { available, playing, tracks, index, toggle, next, prev, select, audioRef } = useMusic();
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState({ cur: 0, dur: 0 });
  const wrap = useRef<HTMLDivElement>(null);

  // Perbarui waktu hanya saat panel terbuka (hemat performa)
  useEffect(() => {
    const a = audioRef.current;
    if (!open || !a) return;
    const upd = () => setTime({ cur: a.currentTime, dur: a.duration });
    upd();
    a.addEventListener("timeupdate", upd);
    a.addEventListener("loadedmetadata", upd);
    a.addEventListener("durationchange", upd);
    return () => {
      a.removeEventListener("timeupdate", upd);
      a.removeEventListener("loadedmetadata", upd);
      a.removeEventListener("durationchange", upd);
    };
  }, [open, audioRef, index]);

  // Tutup dengan Escape atau ketuk di luar
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  if (!available || tracks.length === 0) return null;

  const current = tracks[index];
  const pct = time.dur > 0 ? Math.min(100, (time.cur / time.dur) * 100) : 0;
  const seek = (clientX: number, el: HTMLElement) => {
    const a = audioRef.current;
    if (!a || !isFinite(a.duration)) return;
    const r = el.getBoundingClientRect();
    a.currentTime = Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * a.duration;
  };

  const round =
    "grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/10";

  return (
    <div
      ref={wrap}
      className="fixed right-4 z-[55] bottom-[calc(env(safe-area-inset-bottom,0px)+84px)] lg:bottom-6 lg:right-6"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            style={{ transformOrigin: "bottom right" }}
            className="glass-dock absolute bottom-full right-0 mb-3 w-[min(calc(100vw-2rem),22rem)] rounded-3xl p-4"
            role="dialog"
            aria-label="Pemutar musik"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
                Playlist · {tracks.length} lagu
              </p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Tutup" className="text-slate-300 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <p className="mt-3 truncate text-base font-semibold text-white">{current?.title}</p>

            <div
              className="group mt-3 h-4 cursor-pointer py-1.5"
              role="slider"
              aria-label="Posisi lagu"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(pct)}
              onPointerDown={(e) => seek(e.clientX, e.currentTarget)}
            >
              <div className="h-1 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-blue-400" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <div className="flex justify-between text-[11px] tabular-nums text-slate-400">
              <span>{fmt(time.cur)}</span>
              <span>{fmt(time.dur)}</span>
            </div>

            <div className="mt-1 flex items-center justify-center gap-2">
              <button type="button" onClick={prev} aria-label="Lagu sebelumnya" className={round}>
                <SkipBack size={20} />
              </button>
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Jeda" : "Putar"}
                className="grid h-12 w-12 place-items-center rounded-full bg-brand text-white shadow-[0_8px_24px_rgba(47,109,246,0.4)] transition hover:bg-blue-500"
              >
                {playing ? <Pause size={22} /> : <Play size={22} className="translate-x-px" />}
              </button>
              <button type="button" onClick={next} aria-label="Lagu berikutnya" className={round}>
                <SkipForward size={20} />
              </button>
            </div>

            <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto pr-1">
              {tracks.map((t, i) => {
                const active = i === index;
                return (
                  <li key={t.src}>
                    <button
                      type="button"
                      onClick={() => select(i)}
                      aria-current={active ? "true" : undefined}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        active ? "bg-white/12 text-white" : "text-slate-300 hover:bg-white/8"
                      }`}
                    >
                      <span className="grid w-5 shrink-0 place-items-center text-xs tabular-nums text-slate-400">
                        {active && playing ? <span className="eq" aria-hidden="true"><i /><i /><i /></span> : i + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">{t.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Tutup pemutar musik" : "Buka pemutar musik"}
        aria-expanded={open}
        className="glass-dock relative grid h-[52px] w-[52px] place-items-center rounded-full text-white transition hover:scale-105"
      >
        {playing ? (
          <span className="eq" aria-hidden="true"><i /><i /><i /></span>
        ) : (
          <ListMusic size={22} />
        )}
      </button>
    </div>
  );
}
