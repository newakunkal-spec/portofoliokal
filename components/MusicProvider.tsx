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
  type RefObject,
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
  /** Layar loading sudah selesai dan halaman tampil penuh. */
  revealed: boolean;
  /** Daftar lagu, lagu yang sedang dipilih, dan pemilih lagu (playlist). */
  tracks: Track[];
  index: number;
  select: (i: number) => void;
  audioRef: RefObject<HTMLAudioElement>;
};

const Ctx = createContext<MusicCtx | null>(null);

export function useMusic() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useMusic harus dipakai di dalam MusicProvider");
  return c;
}

export default function MusicProvider({
  children,
  tracks,
}: {
  children: ReactNode;
  tracks: Track[];
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const resumeAfterChange = useRef(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(tracks.length > 0);
  const [soundOn, setSoundOnState] = useState(true);
  // loading -> reveal (ikon berpencar, halaman bisa di-scroll) -> done
  const [phase, setPhase] = useState<"loading" | "reveal" | "done">("loading");
  const [hint, setHint] = useState(false);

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

  // Musik TIDAK diputar otomatis. Pengunjung memulainya lewat ikon speaker.
  useEffect(() => {
    setSoundOnState(isSoundOn());
  }, []);

  // Tandai halaman sedang loading: bagian berat (kartu 3D, bintang) menunggu sampai selesai
  useEffect(() => {
    const el = document.documentElement;
    el.dataset.loading = "1";
    return () => {
      delete el.dataset.loading;
    };
  }, []);

  // Kunci scroll selama layar loading tampil
  useEffect(() => {
    if (phase !== "loading") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [phase]);

  // Setelah loading: petunjuk singkat bahwa musik bisa dinyalakan lewat ikon speaker
  useEffect(() => {
    if (phase !== "done" || !available) return;
    setHint(true);
    const t = setTimeout(() => setHint(false), 7000);
    return () => clearTimeout(t);
  }, [phase, available]);
  useEffect(() => {
    if (playing) setHint(false);
  }, [playing]);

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

  const select = useCallback(
    (i: number) => {
      if (i < 0 || i >= tracks.length) return;
      if (i === index) {
        void toggle();
        return;
      }
      setSoundOn(true);
      setSoundOnState(true);
      resumeAfterChange.current = true;
      setIndex(i);
    },
    [tracks.length, index, toggle]
  );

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
      revealed: phase === "done",
      tracks,
      index,
      select,
      audioRef,
    }),
    [available, playing, soundOn, tracks, index, toggle, changeTrack, phase, select]
  );

  const { card } = site.hero;
  const showHint = hint && !playing && available;

  return (
    <Ctx.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        src={tracks[index]?.src}
        preload="metadata"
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
        {phase !== "done" && (
          <LoadingScreen
            key="loading"
            images={[card.image, card.imageBack, card.strap]}
            onReveal={() => {
              delete document.documentElement.dataset.loading;
              window.dispatchEvent(new Event("kalldev:revealed"));
              setPhase("reveal");
            }}
            onDone={() => setPhase("done")}
          />
        )}
      </AnimatePresence>

      {/* Petunjuk kecil (bukan tombol): musik dinyalakan lewat ikon speaker */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            key="hint"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="pointer-events-none fixed inset-x-0 bottom-[10.5rem] z-[60] flex justify-center px-4 lg:bottom-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0a1024]/85 px-5 py-3 text-sm font-medium text-white shadow-[0_8px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl">
              <Volume2 size={18} className="text-blue-300" />
              Ketuk tombol musik untuk memutar lagu
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
