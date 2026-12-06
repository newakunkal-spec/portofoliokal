"use client";

import { ArrowRight, Send } from "lucide-react";
import { motion } from "framer-motion";
import { site } from "@/data/site";
import { playTick } from "@/lib/sound";
import { socialIcons } from "./icons";
import LanyardHero from "./LanyardHero";
import Typewriter from "./Typewriter";

export default function Hero() {
  const { hero } = site;

  return (
    <section id="home" className="relative min-h-screen overflow-x-clip">
      {/* Kanvas kartu ID memenuhi seluruh hero (di belakang teks) agar kartu bebas bergerak. */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <LanyardHero />
      </div>
      <p className="pointer-events-none absolute bottom-8 left-[72%] z-10 hidden -translate-x-1/2 text-sm text-slate-400 lg:block">
        Klik kartu untuk membalik · tarik untuk menggerakkan
      </p>

      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl items-center gap-6 px-5 pb-20 pt-28 lg:grid-cols-2 lg:gap-6 lg:pt-24">
      {/* Ruang kosong untuk kartu di HP (kartu sendiri digambar oleh kanvas di belakang) */}
      <div className="relative -mt-28 h-[520px] sm:h-[560px] lg:hidden">
        <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-xs text-slate-400">
          Ketuk kartu untuk membalik · tarik untuk menggerakkan
        </p>
      </div>

      <div className="text-center lg:col-start-1 lg:text-left">
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="text-[clamp(3rem,10vw,5.5rem)] font-bold leading-[1.02] tracking-[-0.04em]"
        >
          <span className="gradient-title block">{hero.lead}</span>
          <span className="block text-white">{hero.main}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-6 min-h-[2rem] text-xl font-medium text-blue-300 sm:text-2xl"
        >
          <Typewriter words={hero.roles} />
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.7 }}
          className="mx-auto mt-6 max-w-xl text-base leading-8 text-slate-400 sm:text-lg lg:mx-0"
        >
          {hero.intro}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.7 }}
          className="mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start"
        >
          <a
            href={hero.primaryCta.href}
            onClick={playTick}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-8 py-4 text-base font-semibold text-white shadow-[0_10px_40px_rgba(47,109,246,0.35)] transition hover:bg-blue-500"
          >
            {hero.primaryCta.label}
            <ArrowRight size={18} />
          </a>
          <a
            href={hero.secondaryCta.href}
            onClick={playTick}
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-8 py-4 text-base font-semibold text-white transition hover:bg-white/10"
          >
            {hero.secondaryCta.label}
            <Send size={16} className="ml-2" />
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.7 }}
          className="mt-8 flex items-center justify-center gap-3 lg:justify-start"
        >
          <span className="mr-1 text-xs font-bold uppercase tracking-[0.15em] text-slate-300">
            Find me
          </span>
          {hero.socials.map((s) => {
            const Icon = socialIcons[s.id];
            if (!Icon) return null;
            return (
              <a
                key={s.id}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                onClick={playTick}
                className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                <Icon size={20} />
              </a>
            );
          })}
        </motion.div>
      </div>
      </div>
    </section>
  );
}
