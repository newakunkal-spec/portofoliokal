"use client";

import { useState } from "react";

type Props = { name: string; slug: string; color: string; size?: number };

/**
 * Logo teknologi dari Simple Icons (cdn.simpleicons.org), dimuat browser pengunjung.
 * Jika gagal dimuat (offline / diblokir), tampil lencana berisi inisial.
 */
export default function TechLogo({ name, slug, color, size = 56 }: Props) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        aria-hidden="true"
        style={{ width: size, height: size, color: `#${color}`, borderColor: `#${color}55` }}
        className="grid place-items-center rounded-2xl border text-xl font-bold"
      >
        {name.slice(0, 2)}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://cdn.simpleicons.org/${slug}/${color}`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className="select-none object-contain"
    />
  );
}
