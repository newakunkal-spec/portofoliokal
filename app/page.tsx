import fs from "node:fs";
import path from "node:path";
import Contact from "@/components/Contact";
import Education from "@/components/Education";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Music from "@/components/Music";
import MusicProvider, { type Track } from "@/components/MusicProvider";
import Navbar from "@/components/Navbar";
import Portfolio from "@/components/Portfolio";
import Starfield from "@/components/Starfield";
import Stats from "@/components/Stats";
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
        title: f.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim(),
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
      <MusicProvider tracks={tracks}>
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
      </main>
      </MusicProvider>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
