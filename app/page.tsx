import fs from "node:fs";
import path from "node:path";
import Contact from "@/components/Contact";
import CursorLiquid from "@/components/CursorLiquid";
import Education from "@/components/Education";
import Footer from "@/components/Footer";
import GlassPointer from "@/components/GlassPointer";
import Guestbook from "@/components/Guestbook";
import Hero from "@/components/Hero";
import Music from "@/components/Music";
import MusicPlayer from "@/components/MusicPlayer";
import MusicProvider, { type Track } from "@/components/MusicProvider";
import Navbar from "@/components/Navbar";
import Portfolio from "@/components/Portfolio";
import Starfield from "@/components/Starfield";
import SmoothScroll from "@/components/SmoothScroll";
import Stats from "@/components/Stats";
import ToolsFloat from "@/components/ToolsFloat";
import { site } from "@/data/site";

/**
 * Daftar musik latar. Jika music.tracks di data/site.ts kosong, semua file audio
 * di folder public/audio otomatis dipakai (urut sesuai nama file).
 * Jadi cukup taruh file mp3 di public/audio, tanpa mengubah kode.
 */
function loadTracks(): Track[] {
  if (site.music.tracks.length > 0) return site.music.tracks;
  try {
    const dir = path.join(process.cwd(), "public", "audio");
    return fs
      .readdirSync(dir)
      .filter((f) => /\.(mp3|m4a|aac|ogg|wav)$/i.test(f))
      .sort()
      .map((f) => ({
        title: f
          .replace(/\.[^.]+$/, "")
          .replace(/^\d+\s*[-_.)]+\s*/, "")
          .replace(/[-_]+/g, " ")
          .trim(),
        src: `/audio/${encodeURIComponent(f)}`,
      }));
  } catch {
    return [];
  }
}

export default function Home() {
  const tracks = loadTracks();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: site.url,
    description: site.description,
    jobTitle: "Creative Fullstack Developer",
  };

  return (
    <>
      <div className="bg-space fixed inset-0 -z-20" aria-hidden="true" />
      <Starfield />
      <SmoothScroll />
      <GlassPointer />
      <CursorLiquid />
      <MusicProvider tracks={tracks}>
      <ToolsFloat />
      <MusicPlayer />
      <Navbar />
      <main>
        <Hero />
        <div id="about">
          <Stats />
          <Education />
          <Music />
        </div>
        <Portfolio />
        <Contact />
        <Guestbook />
      </main>
      </MusicProvider>
      <Footer />
      {/* Ruang agar dock menu bawah (HP) tidak menutupi footer */}
      <div className="h-24 lg:hidden" aria-hidden="true" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
