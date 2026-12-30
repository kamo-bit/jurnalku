# Desain Jurnalku

Jurnalku adalah buku harian di atas meja. Satu tahun jadi satu buku. Setelah masuk, kamu duduk di kamar 3D dengan buku tahun ini terbuka di halaman hari ini. Sebelum masuk, kamu melihat foto meja yang sama.

## Prinsip

- **Bukunya yang utama.** Tampilan pertama harus langsung terbaca sebagai aplikasi menulis jurnal.
- **Tenang saat diam, hidup saat disentuh.** Gerakan cuma menjawab yang dilakukan orang, misalnya membalik halaman, mengambil buku, atau menekan lampu.
- **Sedikit tombol.** Satu tombol utama di setiap layar.
- **Lembar di sebelah kanan.** Hal yang bukan menulis dibuka sebagai lembar di atas meja: Teman, Pengaturan, dan juga Masuk, Bikin akun, serta Undangan. Di ponsel, lembar memenuhi layar atau berada di bawah foto.
- **Selalu ada jalan biasa.** Kalau 3D nggak bisa dipakai, semua tulisan tetap bisa dibaca dan ditulis lewat Daftar biasa.

## Letak kode

| Bagian | Berkas |
| --- | --- |
| Warna untuk semua halaman | `src/app/globals.css` |
| Kamar, buku, dan lembar di dalam aplikasi | `src/components/book/book.css`, `src/components/book/engine/` |
| Halaman depan, akun, dan undangan | `src/app/(front)/layout.tsx`, `src/components/front/front.css` |
| Font | `src/components/book/fonts.ts` |

Tombol, isian, dan lembar di `front.css` sengaja sama dengan yang di `book.css`. Kalau yang satu diubah, ubah juga yang lain.

## Warna

Ada dua suasana, **Sore** (terang) dan **Malam** (gelap). Bawaannya ikut perangkat, dan bisa diganti di Pengaturan atau dengan menekan lampu.

| Variabel | Dipakai untuk | Sore | Malam |
| --- | --- | --- | --- |
| `--room` | Latar di belakang kamar, layar muat | `#a7b19a` | `#161d1c` |
| `--background` | Lembar dan tombol di atas kamar | `#f2f4ec` | `#26332e` |
| `--muted` | Tombol biasa di dalam lembar, sorotan | `#dfe5d8` | `#34443d` |
| `--foreground` | Teks | `#1f3329` | `#eef1e6` |
| `--muted-foreground` | Keterangan, garis isian | `#55655a` | `#b4c1b5` |
| `--primary` | Tombol utama | `#1f3329` | `#f0c677` |
| `--primary-foreground` | Teks tombol utama | `#f4f6ee` | `#2a1f0a` |
| `--destructive` | Pesan gagal, hapus | `#a83f16` | `#ffab80` |
| `--ring` | Garis fokus | `#1b2b5e` | `#ffe2a8` |

Tinta di halaman buku selalu biru, bukan warna teks antarmuka. Di dua suasana itu, semua warna teks punya kontras minimal 4,5 banding 1, baik di atas `--background` maupun `--muted`.

## Huruf

- **Besley** 600 untuk nama Jurnalku, judul, dan cetakan di sampul buku.
- **Albert Sans** 500 dan 600 untuk tombol, isian, dan keterangan. Ukuran dasarnya 1rem, dan paling kecil .92rem (kecuali angka di kalender, .85rem).
- **Klee One** cuma untuk tulisan di halaman buku.

Semua font disimpan di repositori. Lisensinya (OFL) ada di folder yang sama. Nama keluarga fontnya tetap, karena halaman buku digambar di kanvas dan memanggil font lewat namanya.

## Bentuk

- Tombol dan isian: tinggi minimal 2,75rem, sudut 6px, tanpa bayangan.
- Tombol utama berwarna penuh dan bertulisan tebal. Tombol lain memakai `--muted` di dalam lembar, dan `--background` di atas kamar.
- Fokus keyboard: garis 3px dengan jarak 2px.
- Lembar selebar paling banyak 31rem, tanpa bayangan dan tanpa garis tepi.

## Halaman depan, akun, dan undangan

Semuanya memakai satu layout: foto meja di kiri dan lembar di kanan. Fotonya nggak dimuat ulang saat pindah dari halaman depan ke Masuk atau Bikin akun. Di ponsel dan tablet tegak, foto berada di atas lembar, dan lebih pendek di halaman yang punya isian.

Nggak ada 3D di sini. `meja-sore.webp` dan `meja-malam.webp` diambil dari kamar 3D milik aplikasi dengan sudut kamera yang sama persis, jadi suasananya bisa berganti halus saat lampu ditekan. Tulisan di dalamnya contoh, bukan tulisan pengguna. Foto yang sedang tersembunyi nggak ikut diunduh.

Letak kameranya, kalau fotonya perlu diambil ulang: `x -2.338, y 0.838, z 0.45, az -4, el 44, h 0.625, fov 44`, ukuran 1920×1440. Pasang lewat `window.buku.uji.paksa` di `npm run dev`.

## Bahasa

- Bahasa Indonesia santai: **kamu**, **nggak**, **yuk**, **cek**, **bikin**, **nulis**.
- Namai sesuai yang dilihat orang: **tulisan**, **buku**, **rak**, **Daftar biasa**, **link**.
- Status privasi selalu jelas: **Privat** dan **Dibagikan**.
- Pesan gagal menjelaskan langkah berikutnya. Konfirmasi hapus menyebut bahwa data nggak bisa dikembalikan. Di dua tempat ini jangan bercanda.
- Tombol menyebut hasilnya: "Bikin akun", "Kirim link", "Terima undangan".

## Yang dihindari

- Label kecil di atas judul, huruf kapital semua, titik tengah sebagai pemisah, dan panah di ujung tombol.
- Satu kata berwarna lain di dalam judul.
- Deretan kartu dengan ikon, gradasi hiasan, dan bayangan di semua kotak.
- Gerakan yang muncul sendiri di setiap bagian.

## Aksesibilitas

- Semua bagian bisa dipakai dengan keyboard, dan garis fokusnya terlihat.
- Kalau perangkat meminta gerakan dikurangi, kamera langsung berpindah dan suasana langsung berganti.
- Halaman tetap utuh dari lebar 360px, dan saat ponsel dimiringkan.
