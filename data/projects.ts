/**
 * ============================================================
 *  DAFTAR PROJECT: WEB dan APK
 *  Tambah project baru dengan menyalin satu blok { ... } di bawah.
 *  Tanda [GANTI] = placeholder, belum data asli.
 * ============================================================
 *
 *  category : "web" (website) atau "apk" (aplikasi Android)
 *  image    : screenshot di folder public/images/ (rasio 16:10, mis. 1200x750)
 *  link     : alamat website (untuk category "web")
 *  download : file APK untuk diunduh (untuk category "apk"), mis. "/apk/nama-app.apk"
 *             (taruh file di folder public/apk/) atau link Google Drive / GitHub Release
 */

export type ProjectCategory = "web" | "apk";

export type Project = {
  id: string;
  category: ProjectCategory;
  title: string;
  description: string; // tampil di kartu
  detail: string; // tampil di popup "Details"
  image: string;
  tags: string[];
  link?: string;
  download?: string;
};

export const projects: Project[] = [
  {
    id: "web-1",
    category: "web",
    title: "portofolio Haikal",
    description: "[GANTI] Deskripsi singkat website yang kamu buat.",
    detail:
      "[GANTI] Tulis penjelasan lengkap: tujuan, fitur utama, teknologi yang dipakai, dan hasil proyek.",
    image: "/images/project-placeholder.svg",
    tags: ["[GANTI]"],
    link: "https://haikalrzay.biz.id", // contoh: "https://namawebsite.com"
  },
  {
    id: "apk-1",
    category: "apk",
    title: "POSKU",
    description: "[GANTI] Deskripsi singkat aplikasi Android yang kamu buat.",
    detail:
      "[GANTI] Tulis penjelasan lengkap: tujuan, fitur utama, teknologi yang dipakai, dan hasil proyek.",
    image: "/images/project-placeholder.svg",
    tags: ["Android", "[GANTI]"],
    download: "", // contoh: "/apk/nama-app.apk"
  },
];
