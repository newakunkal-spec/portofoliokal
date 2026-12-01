"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Lensa kaca cair yang mengikuti kursor di SELURUH website (laptop/mouse).
 * - Lensa kaca kecil mengikuti kursor dengan gerak licin dan melar searah gerakan.
 * - Cahaya lembut besar mengikuti kursor di belakang konten.
 * - Lensa membesar di atas tombol/link dan mengecil saat klik.
 * Tidak aktif di HP atau jika pengguna memilih "kurangi animasi".
 */
const INTERACTIVE = 'a, button, [role="button"], label, summary, select';
const TEXTFIELD = "input, textarea";

export default function CursorLiquid() {
  const [enabled, setEnabled] = useState(false);
  const lens = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(fine && !reduce);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const l = lens.current;
    const g = glow.current;
    if (!l || !g) return;

    let tx = -200, ty = -200; // tujuan (posisi kursor)
    let x = tx, y = ty; // posisi lensa
    let gx = tx, gy = ty; // posisi cahaya besar
    let angle = 0;
    let stretch = 0;
    let size = 1; // skala target
    let curSize = 1;
    let visible = 0;
    let curVisible = 0;
    let raf = 0;

    const loop = () => {
      const px = x, py = y;
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      gx += (tx - gx) * 0.07;
      gy += (ty - gy) * 0.07;

      const vx = x - px, vy = y - py;
      const speed = Math.hypot(vx, vy);
      if (speed > 0.4) angle = Math.atan2(vy, vx);
      stretch += (Math.min(speed / 45, 0.45) - stretch) * 0.18;
      curSize += (size - curSize) * 0.18;
      curVisible += (visible - curVisible) * 0.15;

      const sx = curSize * (1 + stretch);
      const sy = curSize * (1 - stretch * 0.45);
      l.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${angle}rad) scale(${sx}, ${sy})`;
      l.style.opacity = String(curVisible);
      g.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate(-50%, -50%)`;
      g.style.opacity = String(curVisible);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (visible === 0) {
        x = gx = tx;
        y = gy = ty;
      }
      visible = 1;
      const t = e.target as Element | null;
      if (t?.closest?.(TEXTFIELD)) {
        visible = 0.25;
        size = 0.7;
      } else if (t?.closest?.(INTERACTIVE)) {
        visible = 1;
        size = 1.55;
      } else {
        size = 1;
      }
    };
    const onDown = () => (size = Math.max(0.7, size * 0.82));
    const onUp = () => (size = 1);
    const onLeave = () => (visible = 0);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={glow} className="cursor-glow" aria-hidden="true" />
      <div ref={lens} className="cursor-lens" aria-hidden="true" />
    </>
  );
}
