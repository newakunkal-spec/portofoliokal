"use client";

import { motion, useMotionValue, useTransform } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { site } from "@/data/site";

/**
 * Kartu ID 2D (cadangan jika WebGL tidak tersedia).
 * Desktop: bisa ditarik lalu berayun kembali. HP: tidak bisa ditarik.
 * Klik / ketuk kartu untuk membalik ke sisi belakang.
 */
export default function LanyardCard() {
  const { card } = site.hero;
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-160, 0, 160], [9, 0, -9]);
  const [flipped, setFlipped] = useState(false);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768);
  }, []);

  const strap = Array.from({ length: 6 });
  const img =
    "pointer-events-none h-auto w-full select-none rounded-[18px]";

  return (
    <div className="relative mx-auto flex w-full max-w-[340px] justify-center sm:max-w-[380px]">
      <motion.div
        drag={touch ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.55}
        dragTransition={{ bounceStiffness: 140, bounceDamping: 9 }}
        style={{ x, rotate, transformOrigin: "50% 0%" }}
        onTap={() => setFlipped((f) => !f)}
        whileTap={{ cursor: "grabbing" }}
        className="flex cursor-grab flex-col items-center"
      >
        <div className="flex origin-top flex-col items-center motion-safe:animate-sway">
          {/* Tali */}
          <div className="relative -mt-40 flex h-[270px] w-9 flex-col items-center justify-end overflow-hidden bg-neutral-950 ring-1 ring-white/10 sm:w-10">
            <div className="flex flex-col items-center gap-10 pb-6">
              {strap.map((_, i) => (
                <span
                  key={i}
                  className="whitespace-nowrap text-[11px] font-bold tracking-wide text-white/90 [writing-mode:vertical-rl]"
                >
                  {card.strapText}
                </span>
              ))}
            </div>
          </div>
          {/* Klip */}
          <div className="h-7 w-14 rounded-md border border-white/20 bg-gradient-to-b from-zinc-500 to-zinc-700" />
          <div className="-mt-1 h-8 w-8 rounded-full border-[3px] border-zinc-300" />

          {/* Kartu (depan & belakang) */}
          <div className="-mt-2" style={{ perspective: 1200 }}>
            <motion.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 12 }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative"
            >
              <div
                style={{ backfaceVisibility: "hidden" }}
                className="rounded-[26px] border border-white/10 bg-zinc-950 p-2.5 shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
              >
                <Image
                  src={card.image}
                  alt={card.alt}
                  width={850}
                  height={1355}
                  priority
                  draggable={false}
                  className={img}
                />
              </div>
              <div
                aria-hidden="true"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                className="absolute inset-0 rounded-[26px] border border-white/10 bg-zinc-950 p-2.5 shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
              >
                <Image
                  src={card.imageBack}
                  alt=""
                  width={850}
                  height={1355}
                  draggable={false}
                  className={img}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
