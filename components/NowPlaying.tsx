"use client";

import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { useMusic } from "./MusicProvider";

/** Kontrol musik latar (hanya tampil jika ada file musik yang berhasil dimuat). */
export default function NowPlaying() {
  const { available, playing, title, trackCount, toggle, next, prev } = useMusic();
  if (!available) return null;

  const btn =
    "grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/10";

  return (
    <div className="mb-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
      <button type="button" data-sound-toggle onClick={toggle} aria-label={playing ? "Jeda musik" : "Putar musik"} className={`${btn} bg-brand`}>
        {playing ? <Pause size={20} /> : <Play size={20} />}
      </button>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Musik latar
        </p>
        <p className="truncate text-base font-semibold text-white">{title}</p>
      </div>
      {trackCount > 1 && (
        <>
          <button type="button" onClick={prev} aria-label="Lagu sebelumnya" className={btn}>
            <SkipBack size={20} />
          </button>
          <button type="button" onClick={next} aria-label="Lagu berikutnya" className={btn}>
            <SkipForward size={20} />
          </button>
        </>
      )}
    </div>
  );
}
