"use client";

import { motion } from "framer-motion";
import { useEffect, useState, type RefObject } from "react";
import { site } from "@/data/site";

type Props = {
  /** Gambar penting yang dimuat dulu agar kartu ID langsung tampil. */
  images: string[];
  audioRef: RefObject<HTMLAudioElement>;
  /** Tunggu musik siap diputar sebelum layar ini ditutup. */
  waitForAudio: boolean;
  onDone: () => void;
};

const MIN_MS = 1000; // tampil minimal 1 detik agar persentase terbaca
const TASK_TIMEOUT_MS = 8000; // satu tugas yang macet tidak menahan halaman

/** Layar pemuatan dengan persentase nyata: halaman, font, gambar kartu, dan musik. */
export default function LoadingScreen({ images, audioRef, waitForAudio, onDone }: Props) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let completed = 0;

    const withTimeout = (p: Promise<unknown>) =>
      Promise.race([p, new Promise((r) => setTimeout(r, TASK_TIMEOUT_MS))]);

    const tasks: Promise<unknown>[] = [];

    tasks.push(
      new Promise<void>((res) => {
        if (document.readyState === "complete") res();
        else window.addEventListener("load", () => res(), { once: true });
      })
    );
    tasks.push(document.fonts?.ready ?? Promise.resolve());
    for (const src of images) {
      tasks.push(
        new Promise<void>((res) => {
          const img = new Image();
          img.onload = img.onerror = () => res();
          img.src = src;
        })
      );
    }
    if (waitForAudio) {
      tasks.push(
        new Promise<void>((res) => {
          const a = audioRef.current;
          if (!a || a.readyState >= 3) return res();
          const done = () => res();
          a.addEventListener("canplaythrough", done, { once: true });
          a.addEventListener("error", done, { once: true });
        })
      );
    }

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
      // Naik halus menuju target nyata, tapi tidak melewati batas waktu minimal
      const cap = Math.min(100, ((now - t0) / MIN_MS) * 100);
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
        setTimeout(() => !cancelled && onDone(), 250);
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

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Memuat halaman ${shown}%`}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="loader-failsafe fixed inset-0 z-[100] grid place-items-center bg-[#050510] px-6"
    >
      <div className="w-full max-w-xs text-center">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-300">
          {site.brand}
        </p>
        <p className="mt-6 text-7xl font-bold tabular-nums tracking-[-0.04em] text-white sm:text-8xl">
          {shown}
          <span className="text-4xl text-blue-400 sm:text-5xl">%</span>
        </p>
        <div className="mt-8 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400"
            style={{ width: `${shown}%` }}
          />
        </div>
        <p className="mt-4 text-sm text-slate-400">Memuat halaman…</p>
      </div>
    </motion.div>
  );
}
