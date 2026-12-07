/**
 * Posisi ikon aplikasi yang "berpencar" di dalam website setelah loading selesai.
 * Dipakai bersama oleh layar loading (tujuan animasi) dan ToolsFloat (posisi akhir),
 * supaya perpindahannya mulus. Nilai = pecahan lebar/tinggi layar (0..1).
 */
export const ICON_SIZE = 52; // ukuran ikon saat loading (px)
export const DECOR_SIZE = 40; // ukuran ikon setelah berpencar (px)
export const DECOR_SCALE = DECOR_SIZE / ICON_SIZE;
export const DECOR_OPACITY = 0.26;

type Pt = { x: number; y: number };

const DESKTOP: Pt[] = [
  { x: 0.06, y: 0.16 }, { x: 0.3, y: 0.08 }, { x: 0.52, y: 0.13 }, { x: 0.94, y: 0.18 },
  { x: 0.96, y: 0.5 }, { x: 0.9, y: 0.88 }, { x: 0.56, y: 0.91 }, { x: 0.07, y: 0.86 },
  { x: 0.03, y: 0.5 }, { x: 0.76, y: 0.07 }, { x: 0.22, y: 0.93 }, { x: 0.42, y: 0.5 },
];
const MOBILE: Pt[] = [
  { x: 0.1, y: 0.12 }, { x: 0.5, y: 0.07 }, { x: 0.9, y: 0.13 }, { x: 0.93, y: 0.42 },
  { x: 0.07, y: 0.5 }, { x: 0.9, y: 0.72 }, { x: 0.12, y: 0.9 }, { x: 0.55, y: 0.94 },
  { x: 0.05, y: 0.28 }, { x: 0.95, y: 0.58 }, { x: 0.3, y: 0.96 }, { x: 0.72, y: 0.96 },
];

export function scatterTargets(mobile: boolean): Pt[] {
  return mobile ? MOBILE : DESKTOP;
}

export function isMobileViewport() {
  return typeof window !== "undefined" && window.innerWidth < 768;
}
