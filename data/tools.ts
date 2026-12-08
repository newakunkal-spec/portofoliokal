/**
 * Aplikasi / tools yang kamu pakai. Dipakai untuk:
 *  1) ikon di layar loading yang lalu berpencar di dalam website, dan
 *  2) kartu penjelasan "Tools yang saya pakai" di Portfolio > Tech Stack.
 *
 * slug  = nama ikon di simpleicons.org  |  color = warna logo (hex tanpa #)
 * use   = penjelasan kamu memakainya untuk apa.
 * image = (opsional) gambar logo sendiri, mis. "/images/logo-claude.png". Upload file ke
 *         public/images lalu tulis path-nya. Jika diisi, ini dipakai menggantikan logo otomatis.
 *
 * [GANTI] Deskripsi di bawah hanya contoh. Ubah sesuai kenyataan kamu.
 */
export type Tool = {
  name: string;
  slug: string;
  color: string;
  role: string;
  use: string;
  image?: string;
};

export const tools: Tool[] = [
  {
    name: "Claude AI",
    slug: "claude",
    color: "D97757",
    role: "Asisten AI",
    use: "Teman ngoding: brainstorming ide, menulis dan merapikan kode, mencari penyebab error, sampai menyusun dokumentasi.",
  },
  {
    name: "ChatGPT",
    slug: "openai",
    color: "74AA9C",
    role: "Asisten AI",
    use: "Pembanding ide dan riset cepat, menjelaskan konsep baru, serta membantu menyusun teks.",
  },
  {
    name: "Visual Studio Code",
    slug: "visualstudiocode",
    color: "007ACC",
    role: "Code editor",
    use: "Editor utama untuk membuat website: Next.js, React, TypeScript, dan Tailwind CSS.",
  },
  {
    name: "Android Studio",
    slug: "androidstudio",
    color: "3DDC84",
    role: "IDE Android",
    use: "Membangun, menjalankan di emulator, dan membuat file APK untuk aplikasi Android.",
  },
  {
    name: "GitHub",
    slug: "github",
    color: "FFFFFF",
    role: "Version control",
    use: "Menyimpan kode dan riwayat perubahan; terhubung ke Vercel supaya tiap update langsung online.",
  },
  {
    name: "Vercel",
    slug: "vercel",
    color: "FFFFFF",
    role: "Hosting",
    use: "Menayangkan website ini ke internet dan deploy otomatis setiap kode di-push.",
  },
  {
    name: "Figma",
    slug: "figma",
    color: "F24E1E",
    role: "Desain UI",
    use: "Merancang tampilan dan alur halaman sebelum dikodekan.",
  },
  {
    name: "Canva",
    slug: "canva",
    color: "00C4CC",
    role: "Desain grafis",
    use: "Membuat aset visual seperti thumbnail, poster, dan gambar pendukung proyek.",
  },
];
