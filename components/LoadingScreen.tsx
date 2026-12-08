"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { tools } from "@/data/tools";
import { ICON_SIZE, scatterTargets } from "@/lib/scatter";
import TechLogo from "./TechLogo";

type Props = {
  /** Gambar penting yang dimuat dulu agar kartu ID langsung tampil. */
  images: string[];
  /** Dipanggil saat lingkaran mulai membesar (halaman sudah boleh di-scroll). */
  onReveal: () => void;
  /** Dipanggil saat semua animasi selesai dan layar ini boleh dilepas. */
  onDone: () => void;
};

const MIN_MS = 4200; // sengaja agak lama agar animasi berkumpulnya terlihat
const TASK_TIMEOUT_MS = 8000;
const SETTLE_MS = 450; // jeda setelah 100% sebelum mulai mengumpul
const GATHER_MS = 1200; // ikon mengumpul pelan-pelan jadi lingkaran kecil
const EXPAND_MS = 1250; // lingkaran membesar membentuk halaman web
const TIGHT_R = 34; // jari-jari lingkaran kecil (px)
const TIGHT_SCALE = 0.5;

type Vp = { w: number; h: number; rx: number; ry: number; mobile: boolean };
type Phase = "load" | "gather" | "expand";

function measure(): Vp {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const mobile = w < 768;
  return mobile
    ? { w, h, mobile, rx: w * 0.4, ry: Math.min(h * 0.3, 280) }
    : { w, h, mobile, rx: Math.min(w * 0.3, 340), ry: Math.min(h * 0.34, 260) };
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Layar loading:
 *  1) Ikon aplikasi berkumpul perlahan membentuk lingkaran selama persentase naik.
 *  2) Di 100%, lingkaran mengecil pelan-pelan menjadi satu lingkaran padat.
 *  3) Lingkaran itu membesar memenuhi layar dan membuka halaman web.
 *  4) Ikon-ikon meluncur ke bawah, menuju bagian Tech Stack.
 */
export default function LoadingScreen({ images, onReveal, onDone }: Props) {
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<Phase>("load");
  const [vp, setVp] = useState<Vp | null>(null);

  // Radius lubang yang membesar (px). 0 = layar masih tertutup penuh.
  const holeR = useMotionValue(0);
  const mask = useTransform(holeR, (v) =>
    v <= 0 ? "none" : `radial-gradient(circle at 50% 50%, transparent ${v}px, #000 ${v + 1.5}px)`
  );
  const rim = useTransform(holeR, (v) =>
    v <= 0
      ? "none"
      : `radial-gradient(circle at 50% 50%, transparent ${Math.max(v - 4, 0)}px, rgba(130,180,255,0.6) ${v}px, rgba(130,180,255,0) ${v + 70}px)`
  );

  useEffect(() => {
    setVp(measure());
  }, []);

  useEffect(() => {
    let cancelled = false;
    let completed = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));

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
    for (const t of tools) {
      tasks.push(preload(t.image ?? `https://cdn.simpleicons.org/${t.slug}/${t.color}`));
    }
    const total = tasks.length;
    tasks.forEach((t) =>
      withTimeout(t).then(() => {
        completed += 1;
      })
    );

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let value = 0;
    let lastInt = -1;
    let finished = false;
    const t0 = performance.now();
    let last = t0;

    const startExpand = () => {
      if (cancelled) return;
      const v = measure();
      const maxR = Math.hypot(v.w, v.h) / 2 + 80;
      setPhase("expand");
      onReveal();
      holeR.set(TIGHT_R + 12);
      animate(holeR, maxR, {
        duration: reduce ? 0.2 : EXPAND_MS / 1000,
        ease: [0.6, 0.02, 0.3, 1],
      });
      later(() => !cancelled && onDone(), (reduce ? 300 : EXPAND_MS + 700));
    };

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      const target = (completed / total) * 100;
      const p = Math.min(1, (now - t0) / MIN_MS);
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      value += (target - value) * Math.min(1, 5 * dt);
      if (target >= 100 && value > 99.4) value = 100;
      value = Math.min(value, 100 * eased, target);

      const int = Math.floor(value);
      if (int !== lastInt) {
        lastInt = int;
        setShown(int);
      }

      if (value >= 100 && !finished) {
        finished = true;
        later(() => {
          if (cancelled) return;
          if (reduce) return startExpand();
          setPhase("gather");
          later(startExpand, GATHER_MS);
        }, SETTLE_MS);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
    // Dijalankan sekali saat halaman dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const n = tools.length;
  const current = Math.min(n - 1, Math.floor((shown / 100) * n));
  // Posisi ikon diperbarui tiap 4% saja (lebih ringan di HP); 0 = tersebar, 1 = sudah melingkar
  const g = easeOut((Math.floor(shown / 4) * 4) / 100);
  const starts = vp ? scatterTargets(vp.mobile) : [];
  const gathering = phase !== "load";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Memuat halaman ${shown}%`}
      className="loader-failsafe fixed inset-0 z-[100] overflow-hidden"
      style={{ pointerEvents: phase === "expand" ? "none" : "auto" }}
    >
      {/* Penutup gelap. Saat fase "expand", bagian tengahnya berlubang dan melebar. */}
      <motion.div
        className="absolute inset-0 bg-[#050510]"
        style={{ WebkitMaskImage: mask, maskImage: mask }}
      />
      {/* Cahaya tepi lingkaran yang membesar */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ background: rim }} />

      {/* Persentase (dibungkus agar tetap di tengah; framer memakai transform sendiri) */}
      <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center px-6">
      <motion.div
        className="w-[15rem] text-center sm:w-80"
        animate={{ opacity: gathering ? 0 : 1, scale: gathering ? 0.9 : 1 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-300">{site.brand}</p>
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
      </div>

      {/* Lingkaran padat di tengah (terbentuk saat ikon mengumpul) */}
      <motion.div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 z-[15] rounded-full border border-blue-300/50"
        style={{
          width: 96,
          height: 96,
          marginLeft: -48,
          marginTop: -48,
          background:
            "radial-gradient(circle, rgba(96,165,250,0.45) 0%, rgba(11,18,48,0.95) 72%)",
          boxShadow: "0 0 50px rgba(96,165,250,0.55), inset 0 0 24px rgba(147,197,253,0.3)",
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={
          phase === "load"
            ? { scale: 0, opacity: 0 }
            : phase === "gather"
              ? { scale: 1, opacity: 1, transition: { duration: GATHER_MS / 1000, ease: [0.45, 0, 0.2, 1] } }
              : { scale: 1.1, opacity: 0, transition: { duration: 0.5, delay: 0.15 } }
        }
      />

      {/* Ikon aplikasi */}
      {vp &&
        tools.map((t, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
          const ringX = Math.cos(a) * vp.rx;
          const ringY = Math.sin(a) * vp.ry;
          const s = starts[i % starts.length];
          const startX = s.x * vp.w - vp.w / 2;
          const startY = s.y * vp.h - vp.h / 2;

          const loadX = startX + (ringX - startX) * g;
          const loadY = startY + (ringY - startY) * g;
          const tightX = Math.cos(a) * TIGHT_R;
          const tightY = Math.sin(a) * TIGHT_R;
          const flyX = (i - (n - 1) / 2) * 18;
          const flyY = vp.h / 2 + 140;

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
              initial={{ x: startX, y: startY, scale: 0, opacity: 0 }}
              animate={
                phase === "load"
                  ? {
                      x: loadX,
                      y: loadY,
                      scale: 1,
                      opacity: 1,
                      transition: {
                        x: { type: "spring", stiffness: 40, damping: 16 },
                        y: { type: "spring", stiffness: 40, damping: 16 },
                        scale: { type: "spring", stiffness: 200, damping: 16, delay: i * 0.09 },
                        opacity: { duration: 0.4, delay: i * 0.09 },
                      },
                    }
                  : phase === "gather"
                    ? {
                        x: tightX,
                        y: tightY,
                        scale: TIGHT_SCALE,
                        opacity: 1,
                        transition: { duration: GATHER_MS / 1000, ease: [0.45, 0, 0.2, 1] },
                      }
                    : {
                        x: flyX,
                        y: flyY,
                        scale: 0.4,
                        opacity: [1, 1, 0],
                        transition: {
                          duration: 0.95,
                          delay: 0.3 + i * 0.05,
                          ease: [0.5, 0, 0.9, 0.6],
                        },
                      }
              }
            >
              <span
                className={`grid h-full w-full place-items-center rounded-2xl border border-white/15 bg-[#0e1736] ${
                  phase === "load" ? "loader-bob" : ""
                }`}
                style={{ animationDelay: `${i * 0.27}s` }}
              >
                <TechLogo name={t.name} slug={t.slug} color={t.color} size={30} image={t.image} />
              </span>
            </motion.div>
          );
        })}
    </div>
  );
}
