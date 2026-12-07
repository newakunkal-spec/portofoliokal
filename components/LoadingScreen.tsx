"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { tools } from "@/data/tools";
import {
  DECOR_OPACITY,
  DECOR_SCALE,
  ICON_SIZE,
  scatterTargets,
} from "@/lib/scatter";
import TechLogo from "./TechLogo";

type Props = {
  /** Gambar penting yang dimuat dulu agar kartu ID langsung tampil. */
  images: string[];
  /** Dipanggil saat ikon mulai berpencar (halaman sudah boleh di-scroll). */
  onReveal: () => void;
  /** Dipanggil saat animasi selesai dan layar ini boleh dilepas. */
  onDone: () => void;
};

const MIN_MS = 3800; // sengaja dibuat cukup lama agar animasi ikon terlihat
const TASK_TIMEOUT_MS = 8000; // satu tugas yang macet tidak menahan halaman
const SCATTER_MS = 1400;

type Vp = { w: number; h: number; rx: number; ry: number; mobile: boolean };

function measure(): Vp {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const mobile = w < 768;
  return mobile
    ? { w, h, mobile, rx: w * 0.4, ry: Math.min(h * 0.3, 280) }
    : { w, h, mobile, rx: Math.min(w * 0.3, 340), ry: Math.min(h * 0.34, 260) };
}

/**
 * Layar loading: persentase nyata + ikon aplikasi yang muncul satu per satu
 * mengelilingi angka. Di 100%, ikon berpencar ke seluruh halaman (lihat ToolsFloat).
 */
export default function LoadingScreen({ images, onReveal, onDone }: Props) {
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<"load" | "scatter">("load");
  const [vp, setVp] = useState<Vp | null>(null);

  useEffect(() => {
    setVp(measure());
  }, []);

  useEffect(() => {
    let cancelled = false;
    let completed = 0;

    const withTimeout = (p: Promise<unknown>) =>
      Promise.race([p, new Promise((r) => setTimeout(r, TASK_TIMEOUT_MS))]);

    const preload = (src: string) =>
      new Promise<void>((res) => {
        const img = new Image();
        img.onload = img.onerror = () => res();
        img.src = src;
      });

    const tasks: Promise<unknown>[] = [];
    tasks.push(
      new Promise<void>((res) => {
        if (document.readyState === "complete") res();
        else window.addEventListener("load", () => res(), { once: true });
      })
    );
    tasks.push(document.fonts?.ready ?? Promise.resolve());
    for (const src of images) tasks.push(preload(src));
    for (const t of tools) tasks.push(preload(`https://cdn.simpleicons.org/${t.slug}/${t.color}`));

    const total = tasks.length;
    tasks.forEach((t) =>
      withTimeout(t).then(() => {
        completed += 1;
      })
    );

    let raf = 0;
    let value = 0;
    let lastInt = -1;
    let finished = false;
    const t0 = performance.now();
    let last = t0;

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      const target = (completed / total) * 100;
      const p = Math.min(1, (now - t0) / MIN_MS);
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const cap = 100 * eased;
      value += (target - value) * Math.min(1, 5 * dt);
      if (target >= 100 && value > 99.4) value = 100;
      value = Math.min(value, cap, target);

      const int = Math.floor(value);
      if (int !== lastInt) {
        lastInt = int;
        setShown(int);
      }

      if (value >= 100 && !finished) {
        finished = true;
        setTimeout(() => {
          if (cancelled) return;
          setPhase("scatter");
          onReveal();
          setTimeout(() => !cancelled && onDone(), SCATTER_MS + tools.length * 40);
        }, 350);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
    // Dijalankan sekali saat halaman dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scatter = phase === "scatter";
  const n = tools.length;
  const current = Math.min(n - 1, Math.floor((shown / 100) * n));
  const targets = vp ? scatterTargets(vp.mobile) : [];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Memuat halaman ${shown}%`}
      className="loader-failsafe fixed inset-0 z-[100] grid place-items-center overflow-hidden px-6"
      style={{ pointerEvents: scatter ? "none" : "auto" }}
    >
      <motion.div
        className="absolute inset-0 bg-[#050510]"
        animate={{ opacity: scatter ? 0 : 1 }}
        transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
      />

      <motion.div
        className="relative z-10 w-[15rem] text-center sm:w-80"
        animate={{ opacity: scatter ? 0 : 1, scale: scatter ? 0.94 : 1 }}
        transition={{ duration: 0.45 }}
      >
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-300">
          {site.brand}
        </p>
        <p className="mt-5 text-7xl font-bold tabular-nums tracking-[-0.04em] text-white sm:text-8xl">
          {shown}
          <span className="text-4xl text-blue-400 sm:text-5xl">%</span>
        </p>
        <div className="mt-7 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400"
            style={{ width: `${shown}%` }}
          />
        </div>
        <p className="mt-4 h-5 text-sm text-slate-400">
          {shown >= 100 ? "Siap!" : `Menyiapkan ${tools[current]?.name ?? ""}…`}
        </p>
      </motion.div>

      {vp &&
        tools.map((t, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
          const rx = Math.cos(a) * vp.rx;
          const ry = Math.sin(a) * vp.ry;
          const p = targets[i % targets.length];
          const tx = p.x * vp.w - vp.w / 2;
          const ty = p.y * vp.h - vp.h / 2;
          const visible = shown >= ((i + 0.6) / n) * 92;

          return (
            <motion.div
              key={t.name}
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 z-20"
              style={{
                width: ICON_SIZE,
                height: ICON_SIZE,
                marginLeft: -ICON_SIZE / 2,
                marginTop: -ICON_SIZE / 2,
              }}
              initial={{ x: rx, y: ry, scale: 0, opacity: 0 }}
              animate={
                scatter
                  ? {
                      x: tx,
                      y: ty,
                      scale: DECOR_SCALE,
                      opacity: DECOR_OPACITY,
                      transition: { duration: 1.1, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] },
                    }
                  : {
                      x: rx,
                      y: ry,
                      scale: visible ? 1 : 0,
                      opacity: visible ? 1 : 0,
                      transition: { type: "spring", stiffness: 260, damping: 16 },
                    }
              }
            >
              <span
                className={`grid h-full w-full place-items-center rounded-2xl border border-white/15 bg-white/[0.06] ${
                  scatter ? "" : "loader-bob"
                }`}
                style={{ animationDelay: `${i * 0.27}s` }}
              >
                <TechLogo name={t.name} slug={t.slug} color={t.color} size={30} />
              </span>
            </motion.div>
          );
        })}
    </div>
  );
}
