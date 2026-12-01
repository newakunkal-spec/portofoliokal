"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Home,
  Mail,
  Menu,
  MessageCircle,
  User,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { playTick } from "@/lib/sound";
import GlassTabs, { type TabItem } from "./GlassTabs";
import { useMusic } from "./MusicProvider";

// Menu paling bawah: "Pesan" (buku tamu). Otomatis ditambahkan jika belum ada di data/site.ts.
const base = site.nav.some((n) => n.href === "#pesan")
  ? site.nav
  : [...site.nav, { label: "Pesan", href: "#pesan" }];

const icons: Record<string, JSX.Element> = {
  "#home": <Home size={20} />,
  "#about": <User size={20} />,
  "#portfolio": <Briefcase size={20} />,
  "#contact": <Mail size={20} />,
  "#pesan": <MessageCircle size={20} />,
};

const items: TabItem[] = base.map((n) => ({ ...n }));
const dockItems: TabItem[] = base.map((n) => ({ ...n, icon: icons[n.href] }));

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { soundActive: sound, toggle: toggleSound } = useMusic();
  const [active, setActive] = useState("#home");

  // Tandai section yang sedang terlihat (berdasarkan posisi scroll)
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) {
        setActive(base[base.length - 1].href);
        return;
      }
      let current = base[0].href;
      for (const n of base) {
        const el = document.getElementById(n.href.slice(1));
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) {
          current = n.href;
        }
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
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
    <>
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

          {/* Menu laptop: tahan lalu geser kanan/kiri */}
          <GlassTabs
            items={items}
            active={active}
            onSelect={go}
            className="hidden items-center gap-1 lg:flex"
            linkClassName="relative z-10 block rounded-full px-5 py-2.5 text-[15px] font-semibold transition-colors"
            activeClassName="text-white"
            idleClassName="text-slate-200 hover:text-white"
          />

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
              {base.map((n) => (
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

      {/* Dock bawah khusus HP: tahan lalu geser kanan/kiri */}
      <nav
        aria-label="Navigasi bawah"
        className="glass-dock fixed inset-x-4 z-50 mx-auto max-w-md rounded-full p-1.5 lg:hidden"
        style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}
      >
        <GlassTabs
          items={dockItems}
          active={active}
          onSelect={playTick}
          className="flex items-stretch"
          itemClassName="flex-1"
          linkClassName="relative z-10 flex h-[54px] w-full flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition-colors"
          activeClassName="text-white"
          idleClassName="text-slate-300"
        />
      </nav>
    </>
  );
}
