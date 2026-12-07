"use client";

import { useEffect, useState } from "react";
import { tools } from "@/data/tools";
import { DECOR_OPACITY, DECOR_SIZE, scatterTargets } from "@/lib/scatter";
import { useMusic } from "./MusicProvider";
import TechLogo from "./TechLogo";

/**
 * Ikon aplikasi yang berpencar di latar website setelah loading selesai.
 * Posisi awalnya sama persis dengan tujuan animasi di LoadingScreen.
 */
export default function ToolsFloat() {
  const { revealed } = useMusic();
  const [mobile, setMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const f = () => setMobile(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  if (!revealed || mobile === null) return null;
  const pts = scatterTargets(mobile);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-[5] overflow-hidden">
      {tools.map((t, i) => {
        const p = pts[i % pts.length];
        const dir = i % 2 === 0 ? 1 : -1;
        return (
          <span
            key={t.name}
            className="tool-float absolute grid place-items-center rounded-xl border border-white/15 bg-white/[0.06]"
            style={
              {
                left: `${p.x * 100}%`,
                top: `${p.y * 100}%`,
                width: DECOR_SIZE,
                height: DECOR_SIZE,
                marginLeft: -DECOR_SIZE / 2,
                marginTop: -DECOR_SIZE / 2,
                opacity: DECOR_OPACITY,
                "--dx": `${dir * (8 + (i % 3) * 4)}px`,
                "--dy": `${-10 - (i % 4) * 3}px`,
                animationDuration: `${7 + (i % 4) * 1.6}s`,
                animationDelay: `${-i * 1.1}s`,
              } as React.CSSProperties
            }
          >
            <TechLogo name={t.name} slug={t.slug} color={t.color} size={Math.round(DECOR_SIZE * 0.58)} />
          </span>
        );
      })}
    </div>
  );
}
