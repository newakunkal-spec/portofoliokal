
/**
 * ============================================================
 *  DAFTAR PROJECT: WEB dan APK
 *  Portfolio Haikal RZAY
 * ============================================================
 *
 *  category : "web" (website) atau "apk" (aplikasi)
 *  image    : Screenshot di folder public/images/
 *  link     : Alamat website
 *  download : Link unduhan APK
 */

export type ProjectCategory = "web" | "apk";

export type Project = {
  id: string;
  category: ProjectCategory;
  title: string;
  description: string;
  detail: string;
  image: string;
  tags: string[];
  link?: string;
  download?: string;
};

export const projects: Project[] = [
  // 1. HAIKAL RZAY PORTFOLIO
  {
    id: "web-1",
    category: "web",
    title: "Haikal RZAY — Personal Portfolio",
    description:
      "Website portofolio pribadi untuk menampilkan profil, kemampuan, perjalanan teknologi, dan berbagai karya digital.",
    detail:
      "Haikal RZAY merupakan website personal portfolio yang dibangun sebagai identitas digital Haikal Rizky Aditya. Website ini bertujuan memperkenalkan profil pribadi, kemampuan programming, perjalanan belajar teknologi, dan berbagai proyek yang dikembangkan. Mengusung desain dark futuristic dengan kombinasi warna navy dan electric blue, animasi interaktif, smooth scrolling, responsive layout, serta project showcase. Website dikembangkan menggunakan teknologi web modern dengan fokus pada UI/UX, performa, dan kemudahan navigasi.",
    image: "/images/portofolio.png",
    tags: [
      "HTML",
      "CSS",
      "JavaScript",
      "UI/UX",
      "Portfolio"
    ],
    link: "https://haikalrzay.biz.id"
  },

  // 2. POSKU OFFICIAL WEBSITE
  {
    id: "web-2",
    category: "web",
    title: "POSKU — Official Website",
    description:
      "Website resmi POSKU sebagai pusat informasi produk, layanan, dan platform aplikasi kasir digital.",
    detail:
      "POSKU Official Website merupakan website resmi untuk memperkenalkan produk POSKU kepada pengguna. Website ini menjadi pusat informasi mengenai aplikasi kasir digital POSKU, fitur-fitur yang tersedia, manfaat penggunaan, serta informasi produk. Dikembangkan sebagai bagian dari ekosistem POSKU untuk membangun identitas digital produk dan memudahkan calon pengguna mengenal layanan yang ditawarkan.",
    image: "/images/posku-web.png",
    tags: [
      "Website",
      "Product Branding",
      "POSKU",
      "UI/UX"
    ],
    link: "https://poskuofficial.my.id"
  },

  // 3. POSKU ANDROID APP
  {
    id: "apk-1",
    category: "apk",
    title: "POSKU — Point of Sale",
    description:
      "Aplikasi kasir digital Android untuk mengelola produk, stok barang, transaksi penjualan, pembayaran, dan struk.",
    detail:
      "POSKU merupakan aplikasi kasir digital berbasis Android yang dirancang untuk membantu pemilik usaha, kantin sekolah, dan pengelola toko dalam mengelola aktivitas penjualan. Fitur yang dirancang meliputi pengelolaan produk, harga, stok barang, transaksi penjualan, metode pembayaran, dan pembuatan struk digital dengan identitas toko. Aplikasi ini dikembangkan untuk menyederhanakan proses transaksi dan membuat pengelolaan usaha lebih terorganisir.",
    image: "/images/posku-app.png",
    tags: [
      "Android",
      "Point of Sale",
      "Inventory",
      "Digital Payment",
      "Business"
    ],
    link: "https://poskuofficial.my.id",
    download: ""
  },

  // 4. CLASS8C STUDENT REMINDER
  {
    id: "apk-2",
    category: "apk",
    title: "Class8C — Student Reminder",
    description:
      "Aplikasi pengingat siswa untuk membantu mencatat PR, tugas sekolah, jadwal pelajaran, dan informasi kegiatan kelas.",
    detail:
      "Class8C merupakan aplikasi Android yang dirancang untuk membantu siswa mengelola aktivitas akademik dan informasi kelas dalam satu platform. Aplikasi ini memiliki konsep sistem informasi kelas dengan fitur pengingat pekerjaan rumah (PR), daftar tugas, jadwal pelajaran, informasi mata pelajaran esok hari, serta notifikasi pengingat. Sistem juga dirancang dengan fitur administrator untuk mengelola informasi tugas dan jadwal agar dapat diperbarui secara terpusat. Menggunakan Supabase sebagai layanan backend untuk mendukung pengelolaan data dan sinkronisasi informasi.",
    image: "/images/class8c.png",
    tags: [
      "Android",
      "Education",
      "Reminder App",
      "Supabase",
      "Notification",
      "School Management"
    ],
    download: ""
  },

  // 5. KALMPANG BOT
  {
    id: "bot-1",
    category: "apk",
    title: "KALMPANG BOT — WhatsApp Automation",
    description:
      "Proyek bot WhatsApp otomatis berbasis Node.js yang dikembangkan untuk menghadirkan berbagai fungsi otomatisasi dan integrasi melalui WhatsApp.",
    detail:
      "KALMPANG BOT merupakan proyek pengembangan WhatsApp automation menggunakan Node.js dan library Baileys. Proyek ini dibuat untuk mengeksplorasi integrasi WhatsApp dengan sistem pemrograman JavaScript serta membangun fondasi bot yang dapat dikembangkan menjadi platform otomatisasi pesan. Saat ini proyek masih dalam tahap pengembangan dan penyempurnaan struktur sistem. Pengembangan selanjutnya diarahkan pada penambahan command, pengolahan media, serta fitur otomatisasi lainnya.",
    image: "/images/kalmpang-bot.png",
    tags: [
      "Node.js",
      "JavaScript",
      "Baileys",
      "WhatsApp Automation",
      "In Development"
    ]
  }
];
