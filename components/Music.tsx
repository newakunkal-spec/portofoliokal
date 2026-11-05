import { ArrowUpRight, Music2 } from "lucide-react";
import { site } from "@/data/site";
import NowPlaying from "./NowPlaying";
import Reveal from "./Reveal";
import SpotifyEmbed from "./SpotifyEmbed";

export default function Music() {
  const { music } = site;

  return (
    <section id="music" className="mx-auto max-w-6xl px-5 pb-20">
      <Reveal>
        <div className="rounded-[36px] border border-white/10 bg-[#080e26]/80 p-6 sm:p-12">
          <h2 className="text-[clamp(2.5rem,8vw,4.5rem)] font-bold leading-[1.05] tracking-[-0.04em]">
            <span className="block text-white">{music.heading1}</span>
            <span className="block text-brand">{music.heading2}</span>
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
            {music.text}
          </p>
          <a
            href={music.playlistUrl || "https://open.spotify.com"}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-blue-400/20 bg-blue-500/10 px-6 py-4 text-base font-semibold text-blue-300 transition hover:bg-blue-500/20"
          >
            <Music2 size={20} />
            {music.buttonLabel}
            <ArrowUpRight size={18} />
          </a>

          <div className="mt-8">
            <NowPlaying />
            <SpotifyEmbed url={music.playlistUrl} />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
