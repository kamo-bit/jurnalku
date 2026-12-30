# Jurnalku

Buku harian pribadi berbasis Next.js, Better Auth, Drizzle, SQLite/Turso, dan three.js. Satu tahun jadi satu buku, dan buku tahun ini terbuka di meja sebuah kamar 3D. Tulisan baru bersifat privat. Pemilik bisa membagikan tulisan kepada pembaca yang menerima undangan.

## Menjalankan lokal

Gunakan Node.js 22 atau lebih baru.

1. Jalankan `npm ci`.
2. Salin `.env.example` menjadi `.env` jika belum ada. Isi `BETTER_AUTH_SECRET` dengan rahasia acak minimal 32 karakter (misalnya dari `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
3. Jalankan `npm run db:migrate`.
4. Jalankan `npm run dev`, lalu buka http://localhost:3000.

Jangan menimpa konfigurasi atau database yang sudah berisi data. `local.db`, sidecar SQLite, dan file rahasia diabaikan Git; salinan lokal tetap tersimpan. Penghapusan file dari indeks Git tidak menghapus salinan dari riwayat lama. Bila kredensial pernah ikut dibagikan, rotasikan kredensial tersebut melalui penyedianya.

## Konfigurasi

| Variabel | Kegunaan |
| --- | --- |
| `TURSO_DATABASE_URL` | `file:local.db` untuk lokal, atau URL Turso untuk deployment |
| `TURSO_AUTH_TOKEN` | Token Turso; kosong untuk SQLite lokal |
| `BETTER_AUTH_SECRET` | Rahasia sesi; unik per lingkungan |
| `BETTER_AUTH_URL` | URL aplikasi yang digunakan server dan tautan email |
| `NEXT_PUBLIC_APP_URL` | URL aplikasi di browser; isi sebelum build |
| `RESEND_API_KEY` | Kredensial pengirim email |
| `EMAIL_FROM` | Alamat/domain pengirim yang terverifikasi di Resend |

Reset kata sandi, verifikasi email, dan undangan email memerlukan konfigurasi pengirim. Aplikasi menampilkan kegagalan jika konfigurasi belum tersedia atau provider menolak pengiriman. Undangan email yang gagal dikirim langsung dinonaktifkan. Tidak ada pengiriman email sungguhan dalam suite pengujian.

Untuk penangkapan email **lokal saja**, isi `EMAIL_TRANSPORT=file` dan `EMAIL_CAPTURE_DIR` dengan folder absolut sementara di luar repositori. File berisi tautan rahasia; jangan commit atau bagikan. Mode ini tidak aktif ketika `NODE_ENV=production`.

## Tampilan

- Setelah masuk, semua alamat jurnal (`/dashboard`, `/entry/...`, `/friends/...`, `/settings`) memakai satu kamar 3D yang tidak dimuat ulang saat berpindah halaman. Teman dan Pengaturan terbuka sebagai lembar di atasnya.
- **Daftar biasa** adalah tampilan tanpa 3D dengan fungsi baca dan tulis yang sama. Tampilan ini muncul sendiri jika 3D gagal, dan bisa dipilih sebagai tampilan awal di Pengaturan.
- Ada dua suasana, **Sore** dan **Malam**. Bawaannya mengikuti perangkat.
- Halaman depan, akun, dan undangan memakai foto diam dari kamar yang sama, tanpa 3D.
- Model, cahaya, dan tekstur kamar berada di `public/book/v1/` dan disimpan browser selama setahun. Jika isinya berubah, salin ke folder baru (misalnya `v2`) dan ganti alamatnya di `src/components/book/engine/kamar.js`.

## Alur dan aturan akses

- Daftar → masuk → tulis jurnal → simpan otomatis atau manual → baca/edit/hapus.
- Edit mempertahankan tanggal, tag, dan status privasi kecuali diubah secara eksplisit. Draf lokal dipisahkan per akun dan tulisan; kegagalan penyimpanan perangkat tidak ditampilkan sebagai keberhasilan. Draf dipulihkan otomatis hanya jika belum ada versi yang lebih baru di akun; selain itu, pengguna memilih sendiri versi yang dipakai.
- Pencarian mencakup judul dan teks isi yang terlihat pembaca, bukan kode HTML-nya. Kalender dan rentang tanggal mengikuti zona waktu browser, termasuk hari dengan perubahan daylight saving.
- Undangan berlaku 72 jam dan sekali pakai. Tanpa email, siapa pun yang memiliki tautan bisa menerimanya; dengan email, akun penerima harus cocok dan emailnya terverifikasi.
- A mengundang B berarti B dapat membaca tulisan A yang berstatus **Dibagikan**. A tidak otomatis mendapat akses ke jurnal B.
- Lembar Teman memisahkan **Jurnal teman**, **Yang bisa baca tulisanmu**, dan **Undangan yang menunggu**. Jurnal teman memiliki halaman baca penuh dan dibagi per 20 tulisan.
- Mencabut pembaca juga membatalkan semua undangan lama yang masih aktif, termasuk tautan tanpa email. Buat undangan baru jika ingin memberikan akses kembali.
- Menjadikan tulisan privat atau mencabut akses memblokir pembacaan berikutnya, termasuk URL langsung. Konten yang sudah dilihat atau disalin pembaca tidak dapat ditarik kembali.
- Lupa kata sandi → email reset → buat kata sandi baru → masuk kembali. Reset mengakhiri sesi lama.
- Penghapusan akun memakai konfirmasi kata sandi di UI. Trigger database menghapus jurnal, tag, sesi, akun autentikasi, relasi berbagi, dan undangan terkait dalam operasi penghapusan pengguna.

## Migrasi dan deployment

Folder `drizzle/` berisi baseline, indeks, dan trigger integritas/pembersihan. Baseline dapat mengadopsi database dari versi awal yang memakai `db:push`, selama skemanya masih sesuai. Data yang sudah ada dipertahankan. Jika skema pernah diubah manual, periksa kompatibilitas pada salinan database terlebih dahulu.

1. Cadangkan database tujuan.
2. Isi variabel lingkungan tujuan.
3. Jalankan `npm run db:migrate` dengan akses database tujuan.
4. Jalankan `npm run build` dan `npm start`.

Gunakan migrasi terurut untuk deployment. `db:push` tidak memasang trigger SQL khusus, sehingga bukan pengganti `db:migrate`. Penghapusan akun ditolak jika trigger pembersihan belum terpasang.

## Pengujian

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:http
```

- `npm test`: 39 pemeriksaan, memakai database sementara dan email lokal. Mencakup autentikasi, verifikasi, reset, penghapusan akun, isolasi pengguna, sanitasi HTML, pencarian, pemulihan draf, metadata jurnal, penyimpanan paralel, kalender, seluruh siklus undangan, dan migrasi.
- `npm run test:http`: 11 kelompok alur HTTP pada build produksi. Membuat server di port sementara, database baru, dan akun fiktif. Memanggil Server Actions yang benar-benar terbangun, memeriksa halaman serta hak akses, lalu membersihkan proses dan database. Jalankan build setelah mengubah kode.
- Workflow GitHub Actions menjalankan pemeriksaan ini tanpa kredensial produksi.
- Tes ini tidak menggantikan pemeriksaan interaksi browser di perangkat nyata dan pengiriman nyata dari domain Resend yang dikonfigurasi.

Pada pemeriksaan terakhir, audit npm masih melaporkan dependensi alat pengembangan (rantai esbuild Drizzle Kit). Jangan menerapkan downgrade besar dari `npm audit fix --force` tanpa evaluasi kompatibilitas.

Identitas visual dan aturan UI berada di [DESIGN.md](DESIGN.md); konteks produk berada di [PRODUCT.md](PRODUCT.md).
