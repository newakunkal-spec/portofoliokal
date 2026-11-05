# Portofolio — Muhammad Al-Fari Yusuf

Next.js 14 (App Router) + TypeScript + Tailwind CSS + Framer Motion.
Satu kode untuk **HP dan desktop** (responsif).

## Menjalankan

Butuh Node.js 18.18+ (disarankan 20 atau 22).

```bash
npm install
npm run dev        # buka http://localhost:3000
npm run build      # cek build produksi
npm run start      # jalankan hasil build
```

## Struktur folder

```
app/
  layout.tsx       metadata SEO, font, viewport
  page.tsx         urutan section
  globals.css      warna, latar, efek border bercahaya
  robots.ts        robots.txt
  sitemap.ts       sitemap.xml
  icon.svg         favicon
components/
  Navbar.tsx       navbar kapsul + menu + tombol suara
  Hero.tsx         judul, teks ketik, tombol
  LanyardCard.tsx  kartu ID bertali yang bisa ditarik
  Stats.tsx        3 kartu angka (otomatis dari data)
  Education.tsx    pendidikan
  Music.tsx        bagian musik + pemutar Spotify
  Portfolio.tsx    tab Projects / Certificates / Achievements / Tech Stack
  ProjectModal.tsx popup "Details"
  Contact.tsx      kontak
  Footer.tsx
data/site.ts       SEMUA konten ada di sini
lib/sound.ts       bunyi klik
public/images/     semua gambar
```

## Mengganti konten

Buka `data/site.ts`. Semua tanda `[GANTI]` adalah placeholder.

- **Kartu ID 3D (React Bits Lanyard):** ada tiga gambar di `public/images/`: `id-card.jpg` (depan), `id-card-back.jpg` (belakang), dan `lanyard.jpg` (tali, strip memanjang). Ganti file-nya dengan nama yang sama, atau ubah path di `hero.card`. Di desktop kartu bisa ditarik lalu berayun; **klik kartu untuk membalik** ke sisi belakang (ada animasi putar). Di HP kartu tidak bisa ditarik (supaya scroll tidak terganggu) tetapi bisa **diketuk untuk membalik**. Jika WebGL tidak tersedia, otomatis tampil kartu 2D dengan fungsi yang sama.
- **Tali terlihat gepeng atau teksnya terpotong:** ubah `hero.card.strapRepeat` (coba `-0.7`, `-1.5`, atau `-2`).
- **Teks ketik:** `hero.roles`.
- **Kontak:** `contact.items` (email, Instagram, GitHub, TikTok). Hapus item yang tidak dipakai.
- **Baris "Find me" di hero:** `hero.socials`.
- **Menu navbar:** `nav`. Section "About" berisi statistik, pendidikan, dan musik.
- **Spotify:** tempel link playlist di `music.playlistUrl` (contoh `https://open.spotify.com/playlist/xxxx`). Pemutar tampil otomatis dan pengunjung bisa mengganti-ganti lagu dari daftar playlist. Playlist harus berstatus publik.
- **Musik latar:** taruh file mp3 di folder `public/audio/`, restart `npm run dev`, selesai. Semua file di sana otomatis jadi musik latar (judul diambil dari nama file; tanpa perlu mengubah kode). Kalau mau mengatur judul dan urutan sendiri, isi `music.tracks` di `data/site.ts`.
  Saat website dibuka muncul layar loading dengan persentase (halaman, font, gambar kartu, dan musik). Begitu 100%, musik langsung diputar. Browser (Chrome, Edge, Safari, HP) kadang memblokir suara otomatis sebelum pengunjung berinteraksi; jika itu terjadi, muncul petunjuk kecil "Ketuk layar untuk memutar musik" dan musik mulai pada klik atau ketukan pertama di mana saja. Tombol speaker di navbar untuk mute/unmute, dan jika lagunya lebih dari satu ada tombol next/prev di bagian Musik. Saat pengunjung memutar Spotify, musik latar berhenti otomatis.
- **Tech Stack:** edit file `data/tech.ts` (name, slug, color). `slug` adalah nama ikon di simpleicons.org, misalnya `docker` atau `mysql`. Logo dimuat dari internet oleh browser pengunjung; jika gagal tampil, otomatis diganti lencana inisial.
- **Angka di kartu statistik** otomatis mengikuti jumlah data projects, certificates, dan achievements.

## Menambah project baru (Web atau APK)

Semua project ada di `data/projects.ts`. Salin satu blok, lalu isi:

1. Simpan screenshot di `public/images/`, rasio 16:10 (misal 1200×750).
2. Tambahkan objek berikut:

```ts
{
  id: "nama-unik",
  category: "web",            // "web" atau "apk"
  title: "Nama Project",
  description: "Deskripsi singkat untuk kartu.",
  detail: "Penjelasan lengkap untuk popup Details.",
  image: "/images/nama-file.png",
  tags: ["React", "Dashboard"],
  link: "https://namawebsite.com",   // untuk category "web"
  // download: "/apk/nama-app.apk",  // untuk category "apk"
}
```

- **Web:** tombol "Kunjungi" membuka `link`.
- **APK:** taruh file `.apk` di `public/apk/` lalu isi `download: "/apk/nama-app.apk"`, atau pakai link Google Drive / GitHub Releases. Tombol "Download" muncul otomatis.
- Menu Web, APK, dan angka di kartu statistik otomatis mengikuti `category`. Jika belum ada project di satu kategori, tampil pesan "Belum ada project".

## Deployment

1. Upload project ke GitHub (tanpa `node_modules` dan `.next`).
2. Di **Vercel** (gratis): New Project → import repo → Deploy. Setting default sudah benar.
3. Hubungkan domain: Vercel → Project → Settings → Domains → tambahkan domain Anda (misalnya `domainanda.com` dan `www.domainanda.com`).
4. Di pengelola DNS domain, buat record sesuai instruksi yang ditampilkan Vercel (umumnya `A` ke `76.76.21.21` untuk root dan `CNAME` ke `cname.vercel-dns.com` untuk `www`). Gunakan nilai yang tertera di dashboard Vercel, karena bisa berubah.
5. Tunggu propagasi DNS (beberapa menit sampai beberapa jam), lalu cek HTTPS aktif.

> Sebelum deploy, ubah `site.url` di `data/site.ts` menjadi alamat domain Anda (dipakai untuk SEO, sitemap, dan preview link). Jika domain tersebut masih dipakai website lain, jangan ubah DNS sebelum website baru siap.

## Rekomendasi hosting

- **Vercel** — paling mudah untuk Next.js, HTTPS otomatis, tier gratis cukup.
- **Netlify** atau **Cloudflare Pages** — alternatif gratis.
- Domain `.my.id` murah di registrar Indonesia (Niagahoster, Rumahweb, dsb.) dan DNS bisa diarahkan ke hosting di atas.
