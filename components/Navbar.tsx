"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { playTick } from "@/lib/sound";
import { useMusic } from "./MusicProvider";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { soundActive: sound, toggle: toggleSound } = useMusic();
  const [active, setActive] = useState("#home");

  // Tandai section yang sedang terlihat
  useEffect(() => {
    const ids = site.nav.map((n) => n.href.slice(1));
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        }
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  // Tutup menu dengan tombol Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = () => {
    playTick();
    setOpen(false);
  };

  return (
    <header className="fixed inset-x-4 top-4 z-50 mx-auto max-w-5xl lg:max-w-fit">
      <nav
        aria-label="Navigasi utama"
        className="relative flex h-[60px] items-center justify-between rounded-full border border-white/15 bg-[#0a1024]/70 pl-6 pr-2 shadow-[0_8px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:h-[66px] sm:pl-8 lg:h-[58px] lg:gap-2 lg:pl-2"
      >
        <a
          href="#home"
          onClick={go}
          className="text-lg font-bold tracking-tight text-white max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2 sm:text-xl lg:hidden"
        >
          {site.brand}
        </a>

        {/* Link desktop */}
        <ul className="hidden items-center gap-1 lg:flex">
          {site.nav.map((n) => (
            <li key={n.href}>
              <a
                href={n.href}
                onClick={go}
                className={`rounded-full border px-5 py-2.5 text-[15px] font-semibold transition-colors ${
                  active === n.href
                    ? "border-white/15 bg-white/10 text-white"
                    : "border-transparent text-slate-200 hover:text-white"
                }`}
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-3">
          <span className="h-8 w-px bg-white/15" aria-hidden="true" />
          <button
            type="button"
            data-sound-toggle
            onClick={toggleSound}
            aria-label={sound ? "Matikan suara" : "Nyalakan suara"}
            aria-pressed={sound}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/10"
          >
            {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
          <button
            type="button"
            onClick={() => {
              playTick();
              setOpen((v) => !v);
            }}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            className="grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/10 lg:hidden"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mt-3 overflow-hidden rounded-3xl border border-white/15 bg-[#0a1024]/90 p-2 backdrop-blur-xl lg:hidden"
          >
            {site.nav.map((n) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  onClick={go}
                  className={`block rounded-2xl px-5 py-3.5 text-base font-medium transition-colors ${
                    active === n.href
                      ? "bg-brand text-white"
                      : "text-slate-200 hover:bg-white/5"
                  }`}
                >
                  {n.label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
