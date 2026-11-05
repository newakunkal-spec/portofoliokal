/**
 * ============================================================
 *  SEMUA KONTEN WEBSITE ADA DI FILE INI
 *  Ubah teks, link, dan gambar di sini. Komponen tidak perlu diubah.
 *
 *  Tanda  [GANTI]  = placeholder, belum data asli.
 * ============================================================
 */

export type Education = {
  school: string;
  detail: string;
};

export const site = {
  name: "Haikal Rizky Aditya",
  brand: "Kalldev.",
  // [GANTI] Alamat domain website kamu (dipakai untuk SEO, sitemap, dan preview link)
  url: "https://haikalrzay.biz.id",
  title: "Haikal Rizky Aditya | Portofolio",
  description:
    "Portofolio Haikal Rizky Aditya — Creative Fullstack Developer & 3D WebGL Specialist.",

  nav: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Portfolio", href: "#portfolio" },
    { label: "Contact", href: "#contact" },
  ],

  hero: {
    lead: "Welcome to",
    main: "My Portfolio",
    // Teks yang diketik otomatis di bawah judul
    // [GANTI] Kalimat yang diketik otomatis (di referensi terlihat "React & ...")
    roles: [
      "React & Next.js",
      "Creative Fullstack Developer",
      "3D WebGL Specialist",
    ],
    intro:
      "Berawal dari rasa penasaran, sekarang jadi passion. Aku suka bereksperimen dengan kode, mengeksplorasi teknologi baru, dan mengubah ide menjadi sesuatu yang nyata. Dari tampilan web yang menarik sampai interaksi 3D yang seru, aku selalu berusaha bikin sesuatu yang bukan cuma keren dilihat, tapi juga nyaman digunakan.",
    primaryCta: { label: "Lihat Projek", href: "#portfolio" },
    secondaryCta: { label: "Hubungi Saya", href: "#contact" },
    // [GANTI] Link sosial untuk baris "FIND ME"
    socials: [
      {
        id: "github",
        label: "GitHub",
        href: "https://github.com/newakunkal-spec",
      },
      {
        id: "instagram",
        label: "Instagram",
        href: "https://instagram.com/haikalrzay",
      },
      {
        id: "tiktok",
        label: "TikTok",
        href: "https://tiktok.com/@kalzzcihuyy",
      },
    ],
    // Kartu ID 3D (React Bits Lanyard). Semua gambar ada di public/images/
    card: {
      image: "/images/id-card.jpg", // sisi depan
      imageBack: "/images/id-card-back.jpg", // sisi belakang
      strap: "/images/lanyard.jpg", // tekstur tali (strip memanjang)
      strapRepeat: -1, // berapa kali pola tali diulang; ubah jika teks tali terlihat gepeng
      alt: "Kartu ID Haikal Rizky Aditya — Developer Web, Pengurus OSIS SMPN 2 Rogojampi",
      strapText: "Haikal Rizky", // hanya dipakai kartu 2D cadangan
    },
  },

  // Data dari kartu ID. [GANTI] tahun, dan tambah sekolah/kampus lain jika ada
  education: [
    {
      school: "SMPN 2 Rogojampi",
      detail: "Pengurus OSIS 2026/2027",
    },
  ] as Education[],

  music: {
    heading1: "A little music.",
    heading2: "A lot of ideas.",
    text: "Musik yang menemani proses saya mengubah ide menjadi sesuatu yang nyata. Intip playlist yang sedang sering saya putar.",
    buttonLabel: "Daily Rotation di Spotify",
    // [GANTI] Tempel link playlist Spotify, contoh: https://open.spotify.com/playlist/xxxx
    // Cukup isi ini: pemutar Spotify tampil otomatis dan pengunjung bisa
    // memilih / mengganti lagu dari daftar playlist. Kosongkan "" jika belum ada.
    playlistUrl:
      "https://open.spotify.com/playlist/5GaXoRWwkrfEjpxAXUwwfE?si=yKHqmyVDSb6jj90KxfT5Kg",

    // Musik latar yang diputar saat website dibuka.
    // CARA TERMUDAH: biarkan `tracks` kosong, lalu taruh file mp3 di folder
    // public/audio/. Semua file di sana otomatis dipakai (judul = nama file).
    // Jika lebih dari satu lagu, diputar berurutan dan ada tombol next/prev.
    // Opsional: isi manual untuk mengatur judul dan urutan, contoh:
    //   { title: "Judul Lagu", src: "/audio/lagu-1.mp3" },
    autoplay: true,
    volume: 0.5, // 0 sampai 1
    tracks: [] as { title: string; src: string }[],
  },

  // Project (Web dan APK) ada di data/projects.ts
  // Tech Stack ada di data/tech.ts

  contact: {
    heading: "Ayo ngobrol",
    text: "Punya ide, proyek, atau ingin berkolaborasi? Hubungi saya lewat salah satu kanal di bawah.",
    // [GANTI] Semua kontak di bawah ini masih placeholder
    items: [
      {
        id: "email",
        label: "Email",
        value: "haikalrizky777@gmail.com",
        href: "mailto:haikalrizky777@gmail.com",
      },
      {
        id: "instagram",
        label: "Instagram",
        value: "@haikalrzay",
        href: "https://instagram.com/haikalrzay",
      },
      {
        id: "github",
        label: "GitHub",
        value: "haikalrzay",
        href: "https://github.com/newakunkal-spec",
      },
      {
        id: "tiktok",
        label: "TikTok",
        value: "@kalzzcihuyy",
        href: "https://tiktok.com/@kalzzcihuyy",
      },
    ] as { id: string; label: string; value: string; href: string }[],
  },
};
