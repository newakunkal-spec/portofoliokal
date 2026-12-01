"use client";

import { useEffect } from "react";

/**
 * Efek kaca cair yang mengikuti kursor (khusus laptop/mouse).
 * Elemen kaca di dekat kursor memantulkan cahaya ke arah kursor,
 * makin dekat makin terang. Tidak aktif di HP.
 */
const SELECTOR =
  '.glow-card, header nav[aria-label], .glass-dock, .liquid-glass, [role="tablist"][class], #music > div > div';
const RANGE = 200; // jarak (px) pengaruh kursor di luar tepi elemen

export default function GlassPointer() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    let x = -9999;
    let y = -9999;
    let raf = 0;
    const lit = new Set<HTMLElement>();

    const update = () => {
      raf = 0;
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        const r = el.getBoundingClientRect();
        const dx = Math.max(r.left - x, 0, x - r.right);
        const dy = Math.max(r.top - y, 0, y - r.bottom);
        const o = Math.max(0, 1 - Math.hypot(dx, dy) / RANGE);
        if (o > 0) {
          el.style.setProperty("--mx", `${x - r.left}px`);
          el.style.setProperty("--my", `${y - r.top}px`);
          el.style.setProperty("--glass-o", o.toFixed(3));
          lit.add(el);
        } else if (lit.has(el)) {
          el.style.setProperty("--glass-o", "0");
          lit.delete(el);
        }
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      schedule();
    };
    const onLeave = () => {
      x = y = -9999;
      schedule();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
