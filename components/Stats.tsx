"use client";

import { animate, useInView } from "framer-motion";
import { Code2, Globe, Smartphone, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { projects } from "@/data/projects";
import Reveal from "./Reveal";

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => c.stop();
  }, [inView, to]);

  return <span ref={ref}>{n}</span>;
}

type Item = { icon: LucideIcon; value: number; label: string; sub: string };

export default function Stats() {
  const items: Item[] = [
    { icon: Code2, value: projects.length, label: "Projects", sub: "Karya yang dibuat" },
    { icon: Globe, value: projects.filter((p) => p.category === "web").length, label: "Web", sub: "Website dibuat" },
    { icon: Smartphone, value: projects.filter((p) => p.category === "apk").length, label: "APK", sub: "Aplikasi Android" },
  ];

  return (
    <section aria-label="Statistik" className="mx-auto max-w-6xl px-5 pb-20">
      <div className="grid grid-cols-3 gap-3 sm:gap-6">
        {items.map((it, idx) => (
          <Reveal key={it.label} delay={idx * 0.08}>
            <div className="glow-card h-full p-4 sm:p-7">
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/15 text-blue-400 sm:h-12 sm:w-12">
                  <it.icon size={22} />
                </span>
                <span className="text-4xl font-bold leading-none text-white sm:text-6xl">
                  <CountUp to={it.value} />
                </span>
              </div>
              <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-white sm:mt-8 sm:text-sm">
                {it.label}
              </p>
              <p className="mt-1 text-xs leading-snug text-slate-400 sm:text-base">
                {it.sub}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
