"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Volume2 } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { site } from "@/data/site";
import { isSoundOn, playTick, setSoundOn } from "@/lib/sound";
import LoadingScreen from "./LoadingScreen";

export type Track = { title: string; src: string };

type MusicCtx = {
  /** Ada file musik yang bisa diputar (tracks terisi dan file ditemukan). */
  available: boolean;
  playing: boolean;
  /** Status untuk ikon speaker di navbar. */
  soundActive: boolean;
  title: string;
  trackCount: number;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  /** Dipanggil saat pemutar Spotify mulai memutar, supaya musik latar berhenti. */
  pauseForExternal: () => void;
};

const Ctx = createContext<MusicCtx | null>(null);

export function useMusic() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useMusic harus dipakai di dalam MusicProvider");
  return c;
}

// Browser hanya mengizinkan suara setelah pengunjung berinteraksi dengan halaman.
const GESTURE_EVENTS = ["pointerdown", "pointerup", "touchend", "keydown", "click"];

export default function MusicProvider({
  children,
  tracks,
}: {
  children: ReactNode;
  tracks: Track[];
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const resumeAfterChange = useRef(false);
  const startRef = useRef<null | (() => Promise<boolean>)>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(tracks.length > 0);
  const [soundOn, setSoundOnState] = useState(true);
  const [loading, setLoading] = useState(true);
  // true = browser memblokir musik otomatis; musik mulai pada ketukan pertama
  const [blocked, setBlocked] = useState(false);

  const play = useCallback(async () => {
    const a = audioRef.current;
    if (!a || !available) return false;
    try {
      a.volume = site.music.volume;
      await a.play();
      return true;
    } catch {
      return false; // diblokir browser atau file belum siap
    }
  }, [available]);

  // Siapkan pemutaran otomatis. Dipicu saat pemuatan selesai (lihat onLoaded);
  // jika diblokir browser, interaksi pertama di halaman akan memulainya.
  useEffect(() => {
    const on = isSoundOn();
    setSoundOnState(on);
    if (!site.music.autoplay || !on || tracks.length === 0) {
      startRef.current = null;
      return;
    }

    let done = false;
    const onGesture = (e: Event) => {
      const target = e.target as Element | null;
      if (target?.closest?.("[data-sound-toggle]")) return; // tombol speaker diurus sendiri
      void start();
    };
    const cleanup = () =>
      GESTURE_EVENTS.forEach((ev) => window.removeEventListener(ev, onGesture, true));
    const start = async () => {
      if (done) return true;
      if (await play()) {
        done = true;
        cleanup();
        setBlocked(false);
        return true;
      }
      return false;
    };

    startRef.current = start;
    GESTURE_EVENTS.forEach((ev) => window.addEventListener(ev, onGesture, true));
    return () => {
      done = true;
      cleanup();
      startRef.current = null;
    };
  }, [play, tracks.length]);

  // Pemuatan selesai: tutup layar loading lalu coba putar musik
  const onLoaded = useCallback(async () => {
    setLoading(false);
    const ok = await startRef.current?.();
    if (ok === false) setBlocked(true);
  }, []);

  // Kunci scroll selama layar loading tampil
  useEffect(() => {
    if (!loading) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [loading]);

  // Ganti lagu -> lanjut memutar jika sebelumnya sedang main
  useEffect(() => {
    if (resumeAfterChange.current) {
      resumeAfterChange.current = false;
      void play();
    }
  }, [index, play]);

  const changeTrack = useCallback(
    (delta: number) => {
      const n = tracks.length;
      if (n < 2) return;
      resumeAfterChange.current = !audioRef.current?.paused;
      setIndex((i) => (i + delta + n) % n);
    },
    [tracks.length]
  );

  const toggle = useCallback(async () => {
    const a = audioRef.current;
    if (available && a) {
      if (!a.paused) {
        a.pause();
        setSoundOn(false);
        setSoundOnState(false);
      } else {
        setSoundOn(true);
        setSoundOnState(true);
        await play();
      }
      return;
    }
    // Tanpa musik latar: tombol hanya mengatur suara klik
    const nextOn = !soundOn;
    setSoundOn(nextOn);
    setSoundOnState(nextOn);
    if (nextOn) playTick();
  }, [available, play, soundOn]);

  const value = useMemo<MusicCtx>(
    () => ({
      available,
      playing,
      soundActive: available ? playing : soundOn,
      title: tracks[index]?.title ?? "",
      trackCount: tracks.length,
      toggle: () => void toggle(),
      next: () => changeTrack(1),
      prev: () => changeTrack(-1),
      pauseForExternal: () => audioRef.current?.pause(),
    }),
    [available, playing, soundOn, tracks, index, toggle, changeTrack]
  );

  const { card } = site.hero;
  const showHint = blocked && !playing && !loading && soundOn && available;

  return (
    <Ctx.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src={tracks[index]?.src}
        preload="auto"
        loop={tracks.length <= 1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          if (tracks.length > 1) changeTrack(1);
        }}
        onError={() => {
          setAvailable(false);
          setPlaying(false);
        }}
      />

      <AnimatePresence>
        {loading && (
          <LoadingScreen
            key="loading"
            images={[card.image, card.imageBack, card.strap]}
            audioRef={audioRef}
            waitForAudio={site.music.autoplay && tracks.length > 0}
            onDone={onLoaded}
          />
        )}
      </AnimatePresence>

      {/* Petunjuk kecil (bukan tombol) jika browser memblokir musik otomatis */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            key="hint"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0a1024]/85 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl">
              <Volume2 size={18} className="text-blue-300" />
              Ketuk layar untuk memutar musik
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
