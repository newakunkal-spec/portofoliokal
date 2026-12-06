"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMusic } from "./MusicProvider";

type SpotifyApi = {
  createController: (
    el: HTMLElement,
    options: Record<string, unknown>,
    cb: (controller: SpotifyController) => void
  ) => void;
};
type SpotifyController = {
  addListener: (
    name: string,
    cb: (e: { data?: { isPaused?: boolean } }) => void
  ) => void;
  destroy?: () => void;
};
type SpotifyWindow = Window & {
  onSpotifyIframeApiReady?: (api: SpotifyApi) => void;
  __spotifyApi?: SpotifyApi;
};

const HEIGHT = 420;

/** Terima link Spotify biasa (playlist / album / track) dan ubah menjadi uri embed. */
function parse(url: string) {
  const m = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist)\/([A-Za-z0-9]+)/);
  if (!m) return null;
  return { type: m[1], id: m[2], uri: `spotify:${m[1]}:${m[2]}` };
}

/**
 * Pemutar Spotify. Pengunjung bisa memilih dan mengganti lagu dari daftar playlist.
 * Saat Spotify diputar, musik latar otomatis dijeda supaya tidak tumpang tindih.
 */
export default function SpotifyEmbed({ url }: { url: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const { pauseForExternal } = useMusic();
  const pauseRef = useRef(pauseForExternal);
  pauseRef.current = pauseForExternal;
  const parsed = useMemo(() => parse(url), [url]);
  const [fallback, setFallback] = useState(false);
  const [near, setNear] = useState(false);

  // Muat Spotify hanya saat bagian musik hampir terlihat (halaman awal lebih ringan)
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px" }
    );
    io.observe(host);
    return () => io.disconnect();
  }, [parsed, fallback]);

  useEffect(() => {
    const host = hostRef.current;
    if (!parsed || !host || !near) return;
    const w = window as SpotifyWindow;
    let cancelled = false;
    let controller: SpotifyController | undefined;

    const init = (api: SpotifyApi) => {
      if (cancelled || host.childElementCount > 0) return;
      const el = document.createElement("div");
      host.appendChild(el);
      api.createController(
        el,
        { uri: parsed.uri, width: "100%", height: HEIGHT },
        (c) => {
          controller = c;
          c.addListener("playback_update", (e) => {
            if (e?.data && e.data.isPaused === false) pauseRef.current();
          });
        }
      );
    };

    if (w.__spotifyApi) {
      init(w.__spotifyApi);
    } else {
      w.onSpotifyIframeApiReady = (api) => {
        w.__spotifyApi = api;
        init(api);
      };
      if (!document.getElementById("spotify-iframe-api")) {
        const s = document.createElement("script");
        s.id = "spotify-iframe-api";
        s.src = "https://open.spotify.com/embed/iframe-api/v1";
        s.async = true;
        s.onerror = () => setFallback(true);
        document.body.appendChild(s);
      }
    }

    return () => {
      cancelled = true;
      try {
        controller?.destroy?.();
      } catch {
        /* abaikan */
      }
      host.innerHTML = "";
    };
  }, [parsed, near]);

  if (!parsed) {
    return (
      <div className="grid h-40 place-items-center rounded-3xl border border-dashed border-white/15 px-6 text-center text-sm text-slate-500">
        Pemutar Spotify belum aktif. Isi <code className="mx-1 text-slate-300">music.playlistUrl</code> di data/site.ts.
      </div>
    );
  }

  if (fallback) {
    return (
      <iframe
        title="Spotify"
        src={`https://open.spotify.com/embed/${parsed.type}/${parsed.id}?theme=0`}
        width="100%"
        height={HEIGHT}
        loading="lazy"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        className="rounded-3xl border-0"
      />
    );
  }

  return (
    <div
      ref={hostRef}
      className="min-h-[420px] overflow-hidden rounded-3xl [&_iframe]:w-full [&_iframe]:rounded-3xl"
    />
  );
}
