"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { site } from "@/data/site";
import LanyardCard from "./LanyardCard";

// Three.js hanya dimuat di browser (bukan saat render server)
const Lanyard3D = dynamic(() => import("./Lanyard3D"), {
  ssr: false,
  loading: () => <div className="h-full w-full" aria-hidden="true" />,
});

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class Boundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("Lanyard 3D gagal dimuat, memakai kartu 2D.", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// Kartu 2D cadangan: wrapper tidak menangkap klik, hanya kartunya.
const Fallback2D = (
  <div className="pointer-events-none flex h-full items-start justify-center overflow-hidden pt-40 lg:justify-end lg:pr-[12%]">
    <div className="pointer-events-auto">
      <LanyardCard />
    </div>
  </div>
);

/** Kartu ID 3D (React Bits Lanyard). Jika WebGL tidak ada, pakai kartu 2D. */
export default function LanyardHero() {
  const [mode, setMode] = useState<"pending" | "3d" | "2d">("pending");
  const { card } = site.hero;

  useEffect(() => {
    setMode(hasWebGL() ? "3d" : "2d");
  }, []);

  if (mode === "pending") return <div className="h-full w-full" aria-hidden="true" />;
  if (mode === "2d") return Fallback2D;

  return (
    <div className="h-full w-full" role="img" aria-label={card.alt}>
      <Boundary fallback={Fallback2D}>
        <Lanyard3D
          front={card.image}
          back={card.imageBack}
          strap={card.strap}
          strapRepeat={card.strapRepeat}
        />
      </Boundary>
    </div>
  );
}
