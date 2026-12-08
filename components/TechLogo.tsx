"use client";

import { useEffect, useState } from "react";

type Props = {
  name: string;
  slug: string;
  color: string;
  size?: number;
  /** Gambar logo sendiri (mis. "/images/logo-claude.png"). Dipakai lebih dulu jika diisi. */
  image?: string;
};

// Sumber cadangan untuk logo yang tidak ada / bermasalah di Simple Icons
const FALLBACKS: Record<string, string[]> = {
  claude: ["https://cdn.jsdelivr.net/npm/@lobehub/icons-static-svg@latest/icons/claude-color.svg"],
  visualstudiocode: [
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vscode/vscode-original.svg",
  ],
  androidstudio: [
    "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/androidstudio/androidstudio-original.svg",
  ],
};

/**
 * Logo teknologi. Urutan sumber: gambar sendiri (image) -> Simple Icons -> sumber cadangan.
 * Jika semuanya gagal dimuat, tampil lencana berisi inisial.
 */
export default function TechLogo({ name, slug, color, size = 56, image }: Props) {
  const sources = [
    image,
    `https://cdn.simpleicons.org/${slug}/${color}`,
    ...(FALLBACKS[slug] ?? []),
  ].filter(Boolean) as string[];
  const [i, setI] = useState(0);

  useEffect(() => {
    setI(0);
  }, [slug, image]);

  if (i >= sources.length) {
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
      key={sources[i]}
      src={sources[i]}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setI((n) => n + 1)}
      style={{ width: size, height: size }}
      className="select-none object-contain"
    />
  );
}
