"use client";

import { useEffect } from "react";

/**
 * Scroll halus (inersia) untuk mouse/touchpad di laptop.
 * - Roda mouse digeser pelan-pelan menuju posisi tujuan.
 * - Klik link #anchor (menu, tombol) ikut meluncur halus.
 * - Tidak aktif di HP (scroll bawaan HP sudah halus) dan jika
 *   pengguna memilih "kurangi animasi" di perangkatnya.
 */
const TAU = 130; // makin besar = makin "licin"

export default function SmoothScroll() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    const instant = "instant" as ScrollBehavior;
    let target = window.scrollY;
    let current = window.scrollY;
    let raf = 0;
    let last = 0;

    const maxY = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clamp = (v: number) => Math.min(Math.max(v, 0), maxY());

    const tick = (t: number) => {
      const dt = Math.min(t - last, 50);
      last = t;
      current += (target - current) * (1 - Math.exp(-dt / TAU));
      if (Math.abs(target - current) < 0.4) {
        current = target;
        raf = 0;
        window.scrollTo({ top: current, behavior: instant });
        return;
      }
      window.scrollTo({ top: current, behavior: instant });
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const resync = () => {
      if (!raf) current = target = window.scrollY;
    };

    const insideScrollable = (node: Element | null) => {
      for (let el = node; el && el !== document.body; el = el.parentElement) {
        const oy = getComputedStyle(el).overflowY;
        if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
          return true;
        }
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (
        getComputedStyle(document.body).overflow === "hidden" ||
        getComputedStyle(document.documentElement).overflow === "hidden"
      ) {
        return; // mis. saat layar loading / modal terbuka
      }
      if (insideScrollable(e.target as Element)) return;
      e.preventDefault();
      resync();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      target = clamp(target + e.deltaY * unit);
      start();
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href^='#']");
      const hash = a?.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      resync();
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      target = clamp(el.getBoundingClientRect().top + window.scrollY - margin);
      history.pushState(null, "", hash);
      start();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", resync, { passive: true });
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", resync);
      document.removeEventListener("click", onClick);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
