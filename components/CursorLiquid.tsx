"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Cahaya lembut yang mengikuti kursor di seluruh website (laptop/mouse).
 * Hanya efek cahaya, tanpa bentuk/bulatan. Tidak aktif di HP atau jika
 * pengguna memilih "kurangi animasi".
 */
export default function CursorLiquid() {
  const [enabled, setEnabled] = useState(false);
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(fine && !reduce);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const g = glow.current;
    if (!g) return;

    let tx = -500, ty = -500;
    let x = tx, y = ty;
    let visible = 0, cur = 0;
    let raf = 0;

    const loop = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      cur += (visible - cur) * 0.12;
      g.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      g.style.opacity = String(cur);
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (visible === 0) {
        x = tx;
        y = ty;
      }
      visible = 1;
    };
    const onLeave = () => (visible = 0);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={glow} className="cursor-glow" aria-hidden="true" />;
}
