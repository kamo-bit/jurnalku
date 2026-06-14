# PRD: Website Jurnaling Pribadi dengan Fitur Berbagi Selektif
**Dokumen**: Product Requirements Document (PRD)
**Versi**: 1.1 — MVP Release + Tech Stack
**Status**: Draft untuk Review
**Dibuat oleh**: Product Manager
**Terakhir diperbarui**: Juni 2026

---

## Daftar Isi
1. [Executive Summary](#1-executive-summary)
2. [Target Audience](#2-target-audience)
3. [User Stories](#3-user-stories)
4. [Functional Requirements](#4-functional-requirements)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [Out of Scope (MVP)](#6-out-of-scope-mvp)
7. [Success Metrics & KPI](#7-success-metrics--kpi)
8. [Open Questions](#8-open-questions)
9. [Glosarium](#9-glosarium)
10. [Tech Stack & Arsitektur Deployment](#10-tech-stack--arsitektur-deployment)

---

## 1. Executive Summary

### Visi
Menjadi platform jurnaling digital paling personal, aman, dan bermakna — tempat di mana pengguna bebas mengekspresikan diri secara privat, sekaligus memiliki kendali penuh atas bagian mana dari cerita hidup mereka yang ingin dibagikan kepada orang-orang terpercaya.

### Misi
Membangun ruang digital yang mengutamakan privasi pengguna sebagai default, dengan memberikan kemampuan berbagi yang bersifat **selektif, disengaja, dan terkontrol** — bukan sosial media yang mendorong eksposur massal.

### Tujuan Utama Produk
- **Menurunkan hambatan untuk memulai jurnal harian** dengan antarmuka yang bersih, cepat, dan tanpa gangguan.
- **Menjamin privasi pengguna secara teknis** melalui mekanisme "Locked by Default" untuk setiap entri baru.
- **Memperkenalkan lapisan sosial yang intim** — berbagi hanya dengan teman yang secara eksplisit diundang dan disetujui, bukan publik umum.
- **Membangun kebiasaan menulis** yang berkelanjutan melalui fitur organisasi (tag, kalender, pencarian) yang memudahkan pengguna menelusuri kembali perjalanan hidup mereka.

### Problem Statement
Kebanyakan aplikasi jurnal digital bersifat sepenuhnya privat (tidak ada cara berbagi) atau sepenuhnya publik (seperti blog). Tidak ada platform yang menawarkan jalan tengah: **privasi sebagai default dengan opsi berbagi selektif yang bermakna**. Pengguna yang ingin berbagi momen reflektif dengan sahabat atau pasangan terpaksa menggunakan aplikasi pesan atau media sosial yang tidak didesain untuk konteks ini, sehingga kehilangan nuansa dan kedalaman yang seharusnya ada dalam sebuah jurnal.

---

## 2. Target Audience

### Segmen Primer — "The Reflective Writer"
| Atribut | Detail |
|---|---|
| **Demografi** | Usia 18–35 tahun, digital-native, aktif di media sosial namun merasakan kelelahan eksposur publik |
| **Perilaku** | Sudah atau pernah memiliki kebiasaan menulis jurnal (buku fisik atau aplikasi notes) |
| **Pain Point** | Ingin privasi saat menulis, namun sesekali ingin berbagi entri tertentu dengan orang terdekat tanpa harus copy-paste ke chat |
| **Motivasi** | Self-reflection, emotional processing, dokumentasi hidup |

### Segmen Sekunder — "The Trusted Reader"
| Atribut | Detail |
|---|---|
| **Demografi** | Teman dekat, anggota keluarga, atau pasangan dari pengguna primer, segala usia |
| **Perilaku** | Diundang oleh pengguna primer, kemungkinan tidak akan menulis jurnal sendiri (setidaknya tidak di MVP) |
| **Pain Point** | Ingin merasa "dilibatkan" dalam kehidupan teman/pasangan mereka secara lebih dalam dari sekadar foto Instagram |
| **Motivasi** | Koneksi emosional yang lebih dalam, rasa dipercaya |

### Non-Target (untuk MVP ini)
- Pengguna bisnis atau tim (bukan platform kolaborasi)
- Jurnalis atau blogger yang ingin audiens publik
- Pengguna yang membutuhkan enkripsi end-to-end atau keamanan tingkat enterprise

---

## 3. User Stories

### 3A. Pengguna sebagai Penulis Jurnal (Journal Author)

#### Autentikasi & Onboarding
- Sebagai **penulis jurnal baru**, saya ingin **mendaftar akun menggunakan email dan password**, sehingga saya memiliki ruang pribadi yang aman untuk menulis.
- Sebagai **penulis jurnal**, saya ingin **login ke akun saya dengan cepat**, sehingga saya tidak kehilangan momen untuk menulis ketika inspirasi datang.
- Sebagai **penulis jurnal**, saya ingin **mereset password saya via email**, sehingga saya tidak kehilangan akses ke jurnal saya.

#### Menulis & Mengelola Entri
- Sebagai **penulis jurnal**, saya ingin **membuat entri jurnal baru dengan rich text editor**, sehingga saya bisa memformat tulisan saya (bold, italic, daftar) layaknya menulis di buku fisik yang lebih ekspresif.
- Sebagai **penulis jurnal**, saya ingin **entri saya ter-simpan otomatis (auto-save) setiap beberapa detik**, sehingga saya tidak kehilangan tulisan karena lupa menekan tombol simpan atau koneksi terputus.
- Sebagai **penulis jurnal**, saya ingin **melihat timestamp (tanggal dan jam) yang otomatis tercatat** pada setiap entri, sehingga saya bisa melacak kapan tepatnya saya menulis sesuatu.
- Sebagai **penulis jurnal**, saya ingin **mengedit entri yang sudah ada**, sehingga saya bisa memperbaiki kesalahan atau menambahkan refleksi baru.
- Sebagai **penulis jurnal**, saya ingin **menghapus entri yang tidak lagi ingin saya simpan**, sehingga saya memiliki kendali penuh atas konten di akun saya.

#### Organisasi & Navigasi
- Sebagai **penulis jurnal**, saya ingin **menambahkan tag atau kategori ke setiap entri** (misalnya: #keluarga, #pekerjaan, #renungan), sehingga saya bisa mengelompokkan dan menemukan entri berdasarkan tema.
- Sebagai **penulis jurnal**, saya ingin **mencari entri berdasarkan kata kunci**, sehingga saya bisa menemukan momen atau pikiran tertentu dari masa lalu dengan cepat.
- Sebagai **penulis jurnal**, saya ingin **melihat riwayat entri dalam tampilan kalender atau linimasa (timeline)**, sehingga saya bisa merasakan perjalanan hidup saya secara visual dan kronologis.

#### Kontrol Privasi (Lock/Unlock)
- Sebagai **penulis jurnal**, saya ingin **setiap entri baru yang saya buat secara default berstatus "Terkunci" (Locked/Private)**, sehingga saya tidak perlu khawatir ada orang yang membaca sebelum saya memutuskan untuk berbagi.
- Sebagai **penulis jurnal**, saya ingin **secara eksplisit mengubah status entri tertentu menjadi "Tidak Terkunci" (Unlocked/Shared)** dengan satu klik tombol, sehingga entri tersebut bisa dibaca oleh teman-teman yang sudah saya undang dan setujui.
- Sebagai **penulis jurnal**, saya ingin **mengunci kembali entri yang sudah pernah saya buka (Unlocked → Locked)**, sehingga saya bisa mencabut akses baca teman terhadap entri tersebut kapan saja.
- Sebagai **penulis jurnal**, saya ingin **melihat indikator visual yang jelas** (misalnya ikon gembok) pada setiap entri di daftar, sehingga saya sekilas tahu mana entri yang privat dan mana yang sudah dibagikan.

#### Manajemen Pertemanan
- Sebagai **penulis jurnal**, saya ingin **mengundang teman dengan mengirimkan tautan unik atau undangan via email**, sehingga saya bisa memilih sendiri siapa yang boleh masuk ke "lingkaran baca" saya.
- Sebagai **penulis jurnal**, saya ingin **menerima atau menolak permintaan pertemanan** dari orang lain yang ingin mengikuti jurnal saya, sehingga saya memiliki kendali penuh atas siapa yang bisa melihat konten saya.
- Sebagai **penulis jurnal**, saya ingin **melihat daftar teman yang sudah terhubung**, sehingga saya bisa memantau siapa saja yang memiliki akses baca ke entri-entri saya yang Unlocked.
- Sebagai **penulis jurnal**, saya ingin **menghapus teman dari daftar pertemanan**, sehingga akses mereka ke seluruh entri Unlocked saya langsung dicabut secara instan.

---

### 3B. Pengguna sebagai Teman yang Diundang (Invited Reader)

- Sebagai **teman yang diundang**, saya ingin **menerima tautan undangan yang jelas dan mudah dipahami**, sehingga saya bisa bergabung dan mulai membaca tanpa kebingungan.
- Sebagai **teman yang diundang**, saya ingin **mendaftar atau login ke platform setelah menerima undangan**, sehingga identitas saya terverifikasi sebelum mendapatkan akses baca.
- Sebagai **teman yang diundang**, saya ingin **melihat daftar entri jurnal yang berstatus "Tidak Terkunci"** milik teman yang mengundang saya, sehingga saya bisa membaca apa yang sengaja dibagikan kepada saya.
- Sebagai **teman yang diundang**, saya ingin **membaca konten entri yang Unlocked dengan nyaman**, sehingga saya bisa memahami konteks dan perasaan teman saya.
- Sebagai **teman yang diundang**, saya ingin **tidak dapat melihat, mengakses, atau mengetahui keberadaan entri yang berstatus "Terkunci" (Locked)** milik teman saya, sehingga privasi teman saya sepenuhnya terlindungi.
- Sebagai **teman yang diundang**, saya ingin **tidak dapat mengedit atau menghapus entri yang saya baca**, sehingga integritas tulisan teman saya tetap terjaga.

---

## 4. Functional Requirements

### 4.1 Sistem Autentikasi

**Deskripsi**: Sistem untuk mendaftar, login, dan mengelola sesi pengguna secara aman.

**Persyaratan**:
- Registrasi menggunakan email unik + password (minimum 8 karakter, harus mengandung huruf dan angka).
- Login via email & password dengan session token (JWT atau session cookie HTTP-only).
- Fitur "Lupa Password" via link reset yang dikirim ke email dan kedaluwarsa dalam 1 jam.
- Logout yang menginvalidasi session di sisi server.
- Rate limiting pada endpoint login untuk mencegah brute-force (maksimum 5 percobaan gagal per 15 menit, lalu akun terkunci sementara).

**Acceptance Criteria**:
- [ ] Pengguna dengan email yang belum terdaftar dapat mendaftar dan mendapatkan akun baru.
- [ ] Pengguna yang terdaftar dapat login dan diarahkan ke dashboard jurnal.
- [ ] Pengguna yang gagal login 5 kali berturut-turut mendapat pesan error dan harus menunggu sebelum mencoba lagi.
- [ ] Link reset password tidak dapat digunakan lebih dari satu kali.

---

### 4.2 Core Journaling (CRUD Entri)

**Deskripsi**: Fungsionalitas utama untuk membuat, membaca, mengedit, dan menghapus entri jurnal.

**Persyaratan**:

**Create (Buat)**
- Tombol/aksi "Tulis Entri Baru" yang mudah diakses dari dashboard.
- **Status default entri baru: `LOCKED` (Terkunci/Private)**. Ini adalah invariant sistem yang tidak boleh berubah.
- Timestamp otomatis (tanggal + waktu lokal pengguna) diisi saat entri pertama kali dibuat.
- "Last Edited" timestamp diperbarui setiap kali ada perubahan yang disimpan.

**Rich Text Editor**
- Dukungan formatting: Bold, Italic, Underline, Strikethrough.
- Dukungan format struktur: Heading (H1, H2), Unordered List, Ordered List, Blockquote.
- Auto-save ke server setiap **30 detik** selama pengguna aktif menulis, dan dipicu juga saat pengguna berhenti mengetik selama **3 detik** (debounce).
- Indikator status simpan yang terlihat jelas ("Menyimpan...", "Tersimpan", "Gagal menyimpan — Coba lagi").

**Read (Baca)**
- Halaman daftar entri (feed/dashboard) menampilkan: judul (atau 50 karakter pertama konten jika tidak ada judul), tanggal, status privasi (ikon gembok), dan tag.
- Halaman detail entri menampilkan konten penuh dengan formatting yang dirender.

**Update (Edit)**
- Pengguna dapat mengedit entri yang sudah ada melalui tampilan editor yang sama.
- Pengguna dapat mengubah judul, konten, tag, dan status privasi (Lock/Unlock) dari halaman edit.

**Delete (Hapus)**
- Pengguna dapat menghapus entri dengan konfirmasi eksplisit ("Apakah Anda yakin ingin menghapus entri ini? Tindakan ini tidak dapat dibatalkan.").
- Entri yang dihapus akan dihapus permanen dari database (tidak ada "Trash/Recycle Bin" di MVP).

---

### 4.3 Sistem Organisasi

**Deskripsi**: Fitur untuk mengorganisasi entri agar mudah ditemukan dan dijelajahi kembali.

**Persyaratan**:

**Tag & Kategori**
- Pengguna dapat menambahkan satu atau lebih tag teks bebas pada setiap entri (contoh: `#refleksi`, `#karier`, `#keluarga`).
- Tampilan halaman tag yang mengelompokkan semua entri dengan tag tertentu.
- Tag bersifat case-insensitive (`#Keluarga` == `#keluarga`).
- Batas: maksimum 10 tag per entri, maksimum 30 karakter per tag.

**Pencarian Kata Kunci**
- Kolom pencarian di dashboard yang melakukan full-text search pada judul dan isi entri.
- Pencarian hanya berjalan pada entri milik pengguna yang sedang login (tidak lintas pengguna).
- Hasil pencarian muncul secara real-time atau setelah pengguna berhenti mengetik.
- Highlight kata yang dicari pada hasil pencarian.

**Tampilan Kalender & Linimasa**
- Tampilan kalender bulanan yang menandai tanggal-tanggal yang ada entri jurnalnya (ditandai titik atau dot).
- Klik pada tanggal di kalender memunculkan daftar entri pada hari tersebut.
- Tampilan linimasa (timeline) menampilkan entri secara kronologis terbalik (terbaru di atas).

---

### 4.4 Sistem Privacy Control (Lock/Unlock) — CORE LOGIC

> **⚠️ PERHATIAN TIM DEVELOPER**: Bagian ini adalah inti dari fitur diferensiasi produk. Baca dengan seksama sebelum mendesain schema database dan API.

**Deskripsi**: Mekanisme yang mengontrol visibilitas setiap entri jurnal.

#### 4.4.1 Model Status Privasi

Setiap entri jurnal (`JournalEntry`) memiliki field `privacy_status` dengan dua nilai yang mungkin:

| Status | Nilai di DB | Terlihat oleh Penulis | Terlihat oleh Teman |
|---|---|---|---|
| **Terkunci (Locked)** | `LOCKED` | ✅ Ya | ❌ Tidak |
| **Tidak Terkunci (Unlocked)** | `UNLOCKED` | ✅ Ya | ✅ Ya (hanya jika sudah berteman) |

**Invariant Sistem (Wajib Ditegakkan)**:
1. Nilai default `privacy_status` untuk setiap entri baru yang dibuat SELALU `LOCKED`. Tidak ada pengecualian.
2. Entri dengan status `LOCKED` tidak boleh dikembalikan oleh API endpoint manapun kepada pengguna selain pemiliknya (penulis), bahkan jika ID entri diketahui.
3. Hanya pemilik entri yang dapat mengubah `privacy_status`.

#### 4.4.2 Alur Perubahan Status (State Transition)

```
[Entri Baru Dibuat]
        |
        ▼
  Status: LOCKED
  (Default, Privat)
        |
        | ← Penulis klik "Bagikan Entri Ini" / "Unlock"
        ▼
  Status: UNLOCKED
  (Dibagikan ke teman)
        |
        | ← Penulis klik "Kunci Kembali" / "Lock"
        ▼
  Status: LOCKED
  (Privat kembali, akses teman dicabut instan)
```

- Perubahan status bersifat **instan** dan **real-time** — tidak ada jeda atau periode review.
- Ketika status berubah dari `UNLOCKED` ke `LOCKED`, seluruh teman yang terkoneksi langsung kehilangan akses baca tanpa notifikasi (by design — privasi penulis adalah prioritas).

#### 4.4.3 Implementasi di UI

- Di halaman daftar entri (dashboard penulis): setiap entri menampilkan **ikon gembok** — gembok tertutup (🔒) untuk `LOCKED`, gembok terbuka (🔓) untuk `UNLOCKED`.
- Di halaman detail atau halaman edit entri: terdapat toggle/switch yang jelas berlabel "Privat" / "Dibagikan ke Teman".
- Saat penulis hendak mengubah status dari `LOCKED` ke `UNLOCKED`, sistem menampilkan **dialog konfirmasi** singkat: _"Entri ini akan dapat dibaca oleh [N] teman Anda. Lanjutkan?"_

---

### 4.5 Sistem Invite Friend & Manajemen Pertemanan

**Deskripsi**: Mekanisme untuk menghubungkan dua pengguna sehingga satu pihak (teman) mendapatkan akses baca terbatas ke jurnal pihak lain (penulis).

#### 4.5.1 Model Relasi Pertemanan

> Pertemanan dalam sistem ini bersifat **ASIMETRIS (Directional)**. Hubungan `A mengundang B` **tidak** otomatis berarti `B mengundang A`.

**Contoh Skenario**:
- Aron mengundang Budi → Budi dapat melihat entri Unlocked milik Aron.
- Budi menerima undangan Aron → Budi **tidak** otomatis dapat mengundang Aron untuk melihat jurnal Budi.
- Jika Budi juga ingin Aron membaca jurnalnya, Budi harus secara terpisah mengundang Aron.

**Tabel Relasi (contoh nama tabel)**: `Friendship`

| Field | Tipe | Keterangan |
|---|---|---|
| `id` | UUID/PK | ID relasi pertemanan |
| `inviter_id` | FK → User | ID penulis yang mengundang |
| `invitee_id` | FK → User | ID pengguna yang diundang |
| `status` | ENUM | `PENDING`, `ACCEPTED`, `REJECTED` |
| `created_at` | Timestamp | Tanggal undangan dibuat |
| `updated_at` | Timestamp | Tanggal status terakhir diperbarui |

**Unique Constraint**: Pasangan `(inviter_id, invitee_id)` harus unik — tidak boleh ada duplikasi undangan.

#### 4.5.2 Alur Undangan via Tautan Unik

```
Penulis (Aron) → Klik "Undang Teman"
        |
        ▼
Sistem generate token unik (UUID, kedaluwarsa 72 jam)
& simpan di tabel InviteToken { token, inviter_id, expires_at, used: false }
        |
        ▼
Aron mendapat tautan: https://[domain]/invite/{token}
        |
        ▼
Aron bagikan tautan ke Budi (via WhatsApp, email, dll)
        |
        ▼
Budi klik tautan → Sistem validasi token (belum dipakai & belum kedaluwarsa)
        |
        |── Budi belum punya akun → Diarahkan ke halaman Registrasi
        |   Setelah daftar, sistem otomatis buat Friendship {inviter: Aron, invitee: Budi, status: ACCEPTED}
        |   & tandai token sebagai used: true
        |
        └── Budi sudah punya akun & sudah login → Muncul halaman konfirmasi
            "Aron mengundang Anda untuk melihat jurnal pribadinya. Terima?"
                    |
                    |── Terima → Friendship {status: ACCEPTED}, Budi bisa lihat entri Unlocked Aron
                    └── Tolak → Friendship {status: REJECTED}, token diinvalidasi
```

#### 4.5.3 Alur Undangan via Email

- Penulis memasukkan alamat email teman di form undangan.
- Sistem mengirim email undangan yang berisi tautan unik (mekanisme sama dengan 4.5.2).
- Jika email tidak terdaftar → email berisi ajakan untuk mendaftar terlebih dahulu, lalu otomatis terhubung setelah registrasi.
- Jika email sudah terdaftar → email berisi tautan konfirmasi yang langsung membawa ke halaman konfirmasi dalam aplikasi.

#### 4.5.4 Akses Baca oleh Teman (Authorization Rules)

Ketika teman (`invitee`) mengakses jurnal penulis (`inviter`):

```
API Request: GET /friends/{inviter_id}/entries

Server checks:
1. Apakah requester sudah login? → Jika tidak: 401 Unauthorized
2. Apakah ada Friendship { inviter_id: target, invitee_id: requester, status: ACCEPTED }?
   → Jika tidak: 403 Forbidden
3. Jika ya: Kembalikan HANYA entri dengan privacy_status = 'UNLOCKED' milik inviter_id
   → Entri LOCKED tidak pernah dikembalikan, bahkan ID-nya pun tidak.
```

**Yang teman TIDAK BISA lakukan** (enforced di backend):
- Membuat entri baru di akun penulis.
- Mengedit entri yang mereka baca.
- Menghapus entri.
- Mengakses atau mengetahui jumlah entri yang `LOCKED`.
- Mengubah status privasi entri.

#### 4.5.5 Halaman Manajemen Teman (Penulis)

**Tab "Teman Saya" (Orang yang mengikuti jurnal saya)**:
- Daftar nama dan email teman yang sudah menerima undangan saya (status `ACCEPTED`).
- Tombol "Hapus Teman" di setiap item.
- Ketika "Hapus Teman" dikonfirmasi:
  - Record di tabel `Friendship` dihapus (atau diubah status menjadi `REMOVED`).
  - Teman tersebut **langsung** tidak bisa lagi mengakses entri Unlocked penulis.
  - Teman tidak mendapat notifikasi bahwa mereka dihapus (by design).
  - Token undangan yang mungkin masih aktif juga diinvalidasi.

**Tab "Undangan Tertunda" (Pending)**:
- Daftar undangan yang sudah dikirim tapi belum direspons.
- Tombol "Batalkan Undangan" per item.

**Tab "Permintaan Masuk" (Jika ada fitur request dari teman)**:
- Di MVP, permintaan hanya bisa datang dari inisiatif penulis (pull-based invitation), bukan dari calon teman yang request sendiri. Ini menjaga privasi — tidak ada yang bisa "meminta akses" ke jurnal seseorang.

---

## 5. Non-Functional Requirements

### 5.1 Keamanan (Security)

- **Enkripsi Data in Transit**: Seluruh komunikasi antara klien dan server menggunakan HTTPS (TLS 1.2+). HTTP tidak diizinkan.
- **Enkripsi Data at Rest**: Konten jurnal di database harus disimpan dengan enkripsi at-rest (fitur yang disediakan oleh layanan database cloud seperti AWS RDS, Supabase, dll).
- **Authorization Checks di Server**: Setiap API request yang mengakses data entri jurnal **wajib** memvalidasi kepemilikan atau hak akses di sisi server. Validasi hanya di frontend (sisi klien) tidak cukup dan berbahaya.
- **Protection terhadap Common Web Attacks**:
  - SQL Injection: Gunakan parameterized queries / ORM.
  - XSS (Cross-Site Scripting): Sanitasi dan escape semua output HTML, terutama konten Rich Text dari pengguna.
  - CSRF: Implementasi CSRF token atau SameSite cookie.
- **Token Undangan**: Token undangan (`InviteToken`) harus berupa string acak kriptografis (minimal 32 karakter, UUID v4 atau crypto.randomBytes), bukan angka berurutan yang bisa ditebak.
- **Password**: Wajib di-hash menggunakan algoritma yang kuat (bcrypt dengan cost factor ≥ 12, atau Argon2id).
- **Data Isolation**: Query database harus selalu menyertakan filter `user_id = current_user.id` untuk mencegah kebocoran data antar pengguna (Insecure Direct Object Reference / IDOR).

### 5.2 Performa (Performance)

- **Waktu Load Halaman Awal**: Halaman dashboard (daftar entri) harus ter-load dalam **< 3 detik** pada koneksi 4G standar (TTI/Time to Interactive).
- **Auto-save**: Operasi auto-save harus selesai dalam **< 1 detik** dari sisi server dan tidak mengganggu pengalaman menulis pengguna (non-blocking, async).
- **Pencarian**: Hasil pencarian kata kunci harus muncul dalam **< 2 detik** untuk entri berjumlah hingga 500.
- **Optimasi Database**: Index wajib dipasang pada kolom yang sering di-query: `user_id`, `privacy_status`, `created_at` pada tabel `JournalEntry`; `inviter_id`, `invitee_id`, `status` pada tabel `Friendship`.
- **Paginasi**: Daftar entri di dashboard dan di halaman teman menggunakan paginasi (cursor-based atau offset, maksimum 20 item per halaman) untuk menghindari query besar.

### 5.3 Skalabilitas (Scalability)

- Arsitektur backend dirancang agar dapat di-scale secara horizontal (stateless server, session disimpan di Redis atau database, bukan di memory server).
- Database dirancang dengan mempertimbangkan pertumbuhan hingga 100.000 pengguna dan rata-rata 100 entri per pengguna di 2 tahun pertama.
- Aset statis (gambar profil, jika ada) disimpan di object storage (S3 atau sejenisnya), bukan di disk server.

### 5.4 Ketersediaan & Reliabilitas (Availability)

- Target uptime: **99.5%** (monthly).
- Auto-save yang gagal harus menampilkan indikator error yang jelas dan menyimpan draft lokal di `localStorage` browser sebagai fallback sementara.

### 5.5 Aksesibilitas & Usabilitas (UX)

- Antarmuka responsif untuk desktop (1024px+) dan mobile web (360px+). Native app bukan bagian dari MVP.
- Teks dan ikon status privasi (Locked/Unlocked) harus dapat dibedakan bukan hanya dari warna (pertimbangan untuk pengguna buta warna) — gunakan kombinasi ikon + label teks.
- Seluruh aksi destruktif (hapus entri, hapus teman) harus diikuti dialog konfirmasi eksplisit.

---

## 6. Out of Scope (MVP)

Fitur-fitur berikut dengan sengaja **tidak dimasukkan** dalam rilis pertama ini. Alasannya tercantum untuk transparansi dengan stakeholder dan tim.

| Fitur | Alasan Tidak Dimasukkan di MVP |
|---|---|
| **Kolom Komentar (Comments)** | Meningkatkan kompleksitas moderasi konten dan berpotensi mengurangi nuansa keintiman jurnal yang ingin kita jaga. Dipertimbangkan untuk v2. |
| **Fitur Like / Reaksi Emoji** | Menambah mekanisme validasi sosial yang justru bertentangan dengan misi "jurnaling tanpa tekanan". |
| **Notifikasi Real-time (Push/In-App)** | Membutuhkan infrastruktur WebSocket atau push service tersendiri. Akan dipertimbangkan setelah ada retensi user yang cukup. |
| **Dark Mode** | Bukan blocker untuk utilitas inti. Akan ditambahkan di sprint setelah MVP launch. |
| **Export Jurnal (PDF, TXT)** | Fitur penting secara jangka panjang, namun bukan prioritas untuk memvalidasi inti produk. Dimasukkan backlog v1.1. |
| **Registrasi/Login via Google / Social Login** | Mempercepat onboarding, namun menambah dependency pihak ketiga. Dipertimbangkan untuk v1.1. |
| **Enkripsi End-to-End (E2EE) di sisi klien** | Implementasi sangat kompleks dan mempengaruhi seluruh arsitektur (tidak bisa full-text search). Kandidat untuk produk premium di masa depan. |
| **Notifikasi email ketika teman memposting Unlocked entry baru** | Bisa membuat pengguna merasa diawasi. Dipertimbangkan sebagai opt-in feature di v2. |
| **Profil Publik / Bio Pengguna** | Bertentangan dengan filosofi privasi-first di MVP. |
| **Berbagi Entri ke Publik (Public Link)** | Di luar scope model bisnis "berbagi selektif". Dipertimbangkan di masa depan dengan kajian khusus. |
| **Aplikasi Mobile Native (iOS/Android)** | MVP berbasis web terlebih dahulu untuk memvalidasi produk. Mobile app di roadmap setelah product-market fit. |
| **Multiple Journal / Buku Harian** | Satu pengguna = satu jurnal di MVP untuk menyederhanakan UX dan data model. |

---

## 7. Success Metrics & KPI

### 7.1 Metrik Akuisisi & Onboarding

| Metrik | Target (30 hari post-launch) | Cara Ukur |
|---|---|---|
| Total Registrasi Akun | 500 pengguna | DB: Count users.created_at |
| Activation Rate | ≥ 60% dari registrasi membuat ≥ 1 entri dalam 7 hari pertama | Event tracking: `entry_created` |
| Onboarding Completion (Daftar → Tulis 1 Entri) | ≤ 5 menit median | Funnel analytics |

### 7.2 Metrik Core Engagement (Jurnaling)

| Metrik | Target (60 hari post-launch) | Cara Ukur |
|---|---|---|
| **DAU/MAU Ratio** | ≥ 25% (indikator kebiasaan menulis) | Analytics event tracking |
| Rata-rata Entri per Pengguna per Minggu | ≥ 2 entri | DB aggregate |
| Auto-save Success Rate | ≥ 99% | Server error logs |
| Median Panjang Entri | ≥ 150 kata | DB: word count field |

### 7.3 Metrik Fitur Privacy & Social

| Metrik | Target (90 hari post-launch) | Cara Ukur |
|---|---|---|
| % Pengguna yang Mengirim ≥ 1 Undangan | ≥ 30% dari pengguna aktif | Event: `invite_sent` |
| Invite Acceptance Rate | ≥ 50% dari undangan yang dikirim | Friendship.status = ACCEPTED / total PENDING |
| % Pengguna yang Mem-unlock ≥ 1 Entri | ≥ 40% dari pengguna yang punya teman | Event: `entry_unlocked` |
| Rata-rata Jumlah Teman per Pengguna Aktif | 2–5 teman | DB aggregate Friendship |

### 7.4 Metrik Retensi (Lagging Indicators)

| Metrik | Target | Waktu Evaluasi |
|---|---|---|
| **Week-1 Retention** | ≥ 40% (pengguna kembali di minggu setelah signup) | 30 hari post-launch |
| **Month-1 Retention** | ≥ 20% (pengguna aktif di bulan 2) | 60 hari post-launch |
| **Month-3 Retention** | ≥ 10% (pengguna aktif di bulan 4) | 120 hari post-launch |
| Churn Rate | < 15% per bulan | Monthly |

### 7.5 Metrik Teknis & Kualitas

| Metrik | Target | Cara Ukur |
|---|---|---|
| Page Load Time (P95) | < 3 detik | Monitoring / Lighthouse |
| API Response Time (P95) | < 500ms | Server APM |
| Bug/Error Rate di Produksi | < 1% dari total API calls | Error tracking (Sentry) |
| Uptime | ≥ 99.5% | Uptime monitoring |
| Security Incident (Data Breach) | 0 | — |

---

## 8. Open Questions

Pertanyaan-pertanyaan berikut perlu dijawab sebelum atau selama fase development.

| # | Pertanyaan | Siapa yang Menjawab | Blocking? |
|---|---|---|---|
| 1 | Apakah kita perlu fitur verifikasi email saat registrasi? (Mengurangi spam akun palsu, tapi menambah friction onboarding) | Product + Engineering | ✅ Ya |
| 2 | Berapa lama token undangan berlaku? (Saat ini draft mengatakan 72 jam, tapi perlu validasi dengan UX) | Product + Design | ✅ Ya |
| 3 | Apa yang terjadi pada entri Unlocked ketika penulis menghapus akunnya? Apakah teman masih bisa membaca? (Rekomendasi: Tidak, semua data dihapus.) | Product + Legal | ✅ Ya |
| 4 | Apakah kita akan menerapkan batas jumlah entri atau penyimpanan per pengguna di MVP? | Product + Engineering (infra cost) | ⬜ Tidak |
| 5 | Apakah teman yang dihapus mendapat notifikasi? (Saat ini: tidak, by design) | Product + Design | ⬜ Tidak |
| 6 | Bagaimana penanganan jika pengguna A mengundang pengguna B, tapi pengguna B juga ingin mengundang pengguna A? Apakah UI menggabungkan ini atau tetap dua relasi terpisah? | Engineering + Design | ⬜ Tidak |
| 7 | Stack teknologi: apakah ada preferensi (Next.js, React + Node.js, dll.)? Ini mempengaruhi arsitektur auto-save dan real-time. | Engineering Lead | ⬜ Tidak |

---

## 9. Glosarium

| Istilah | Definisi |
|---|---|
| **Entri / Entry** | Satu tulisan jurnal dalam sistem. Memiliki judul (opsional), konten, timestamp, tag, dan privacy_status. |
| **Locked / Terkunci** | Status privasi entri yang berarti hanya pemilik (penulis) yang bisa membacanya. Status default untuk semua entri baru. |
| **Unlocked / Tidak Terkunci** | Status privasi entri yang berarti penulis + teman yang disetujui dapat membacanya. |
| **Penulis (Author/Inviter)** | Pengguna yang memiliki dan menulis jurnal. Yang berinisiatif mengundang teman. |
| **Teman (Friend/Invitee)** | Pengguna yang diundang dan disetujui untuk membaca entri Unlocked milik penulis. |
| **Friendship** | Relasi asimetris antara Penulis dan Teman yang memiliki status: PENDING, ACCEPTED, REJECTED, REMOVED. |
| **InviteToken** | Token unik, acak, dan kedaluwarsa yang di-generate untuk setiap undangan. Digunakan sebagai bagian dari tautan undangan. |
| **MVP (Minimum Viable Product)** | Versi pertama produk dengan fitur minimum yang cukup untuk divalidasi dengan pengguna nyata. |
| **PRD** | Product Requirements Document. Dokumen ini. |
| **IDOR** | Insecure Direct Object Reference. Celah keamanan di mana pengguna dapat mengakses resource milik pengguna lain hanya dengan menebak ID-nya. |

---

## 10. Tech Stack & Arsitektur Deployment

> **Target Infrastruktur**: Vercel (hosting) + Turso (database)
> Stack ini dipilih untuk memaksimalkan DX (Developer Experience), performa di Edge, dan biaya yang rendah di fase MVP — idealnya cocok untuk indie developer atau tim kecil.

---

### 10.1 Ringkasan Stack (Overview)

| Layer | Teknologi | Alasan Dipilih |
|---|---|---|
| **Framework** | Next.js 14+ (App Router) | Native Vercel, RSC, Server Actions, file-based routing |
| **Bahasa** | TypeScript | Type-safety, DX lebih baik, minim runtime error |
| **Styling** | Tailwind CSS + shadcn/ui | Utility-first + komponen siap pakai berbasis Radix UI |
| **Database** | Turso (libSQL) | SQLite terdistribusi, gratis di MVP, latensi rendah global |
| **ORM** | Drizzle ORM | Ringan, TypeScript-native, adapter libSQL tersedia, kamu sudah familiar |
| **Autentikasi** | Better Auth | Auth modern, adapter Turso/libSQL native, TypeScript-first |
| **Rich Text Editor** | Tiptap | Headless, extensible, React-friendly, output JSON/HTML |
| **Email** | Resend | DX terbaik di kelasnya, free tier cukup untuk MVP |
| **State Management** | Zustand + Server Actions | Kamu sudah pakai Zustand; Server Actions untuk mutasi |
| **Search** | SQLite FTS5 (via Drizzle) | Built-in di Turso, tidak perlu service tambahan |
| **Deployment App** | Vercel | Zero-config untuk Next.js, CI/CD otomatis dari Git |
| **Deployment DB** | Turso Cloud | Globally distributed, free tier 500 DB + 1B row reads/bulan |

---

### 10.2 Framework — Next.js 14+ (App Router)

**Mengapa Next.js untuk Vercel + Turso?**

Next.js adalah pilihan paling natural untuk Vercel karena dibuat oleh tim yang sama. App Router (bukan Pages Router) adalah pendekatan terbaru dan lebih powerful.

**Fitur App Router yang akan digunakan di proyek ini:**

- **Server Components (RSC)**: Fetch data dari Turso langsung di komponen React tanpa client-side API call — cocok untuk halaman daftar entri dan halaman profil teman.
- **Server Actions**: Mutasi data (simpan entri, ubah privacy status, tambah teman) tanpa perlu membuat API endpoint secara manual. Auto-save bisa diimplementasikan langsung via Server Action + `useTransition`.
- **Route Handlers (`app/api/.../route.ts`)**: Digunakan untuk endpoint yang perlu dipanggil dari luar (misalnya: validasi token undangan yang diklik dari email).
- **Middleware (`middleware.ts`)**: Proteksi route — redirect pengguna belum login ke halaman `/login`.

**Konfigurasi penting di `next.config.ts`:**
```typescript
const nextConfig = {
  experimental: {
    // Aktifkan jika menggunakan Turso di Edge Runtime
    // Namun untuk MVP, Node.js Runtime sudah cukup dan lebih stabil
  },
};
```

> **Catatan**: Turso dapat diakses dari **Node.js Runtime** (default) maupun **Edge Runtime** Vercel. Untuk MVP, gunakan Node.js Runtime terlebih dahulu karena lebih mudah di-debug. Migrasi ke Edge Runtime bisa dilakukan kemudian jika latensi menjadi masalah.

---

### 10.3 Database — Turso (libSQL)

**Mengapa Turso?**

Turso adalah layanan database berbasis SQLite yang terdistribusi secara global. Cocok untuk proyek ini karena:
- SQLite adalah database yang sangat ringan dan cepat untuk read-heavy workload (jurnal pribadi adalah read-heavy).
- Turso menyediakan **embedded replicas** — data bisa di-cache dekat pengguna untuk latensi sangat rendah.
- Free tier sangat generous: **500 database, 1 Miliar row reads/bulan, 25 juta row writes/bulan** — lebih dari cukup untuk MVP.
- Drizzle ORM memiliki adapter libSQL yang stabil dan sudah mature.

**Setup Turso:**
```bash
# Install Turso CLI
brew install tursodatabase/tap/turso  # macOS
# atau: curl -sSfL https://get.tur.so/install.sh | bash

# Login
turso auth login

# Buat database
turso db create jurnal-pribadi

# Dapatkan URL dan Auth Token
turso db show jurnal-pribadi --url
turso db tokens create jurnal-pribadi
```

**Environment Variables (`.env.local`):**
```env
TURSO_DATABASE_URL=libsql://jurnal-pribadi-[username].turso.io
TURSO_AUTH_TOKEN=your-token-here
```

**Koneksi via Drizzle ORM:**
```typescript
// lib/db/index.ts
import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

export const db = drizzle(client);
```

---

### 10.4 ORM — Drizzle ORM

**Schema Database (Drizzle + libSQL/SQLite)**

```typescript
// lib/db/schema.ts
import { text, integer, sqliteTable, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// ─── USERS ───────────────────────────────────────────────
export const users = sqliteTable('users', {
  id:            text('id').primaryKey(),                    // UUID
  email:         text('email').notNull().unique(),
  passwordHash:  text('password_hash').notNull(),
  displayName:   text('display_name'),
  createdAt:     integer('created_at', { mode: 'timestamp' })
                   .notNull().default(sql`(unixepoch())`),
  updatedAt:     integer('updated_at', { mode: 'timestamp' })
                   .notNull().default(sql`(unixepoch())`),
});

// ─── JOURNAL ENTRIES ─────────────────────────────────────
export const journalEntries = sqliteTable('journal_entries', {
  id:            text('id').primaryKey(),                    // UUID
  userId:        text('user_id').notNull()
                   .references(() => users.id, { onDelete: 'cascade' }),
  title:         text('title'),
  content:       text('content').notNull().default(''),      // JSON (Tiptap) atau HTML
  privacyStatus: text('privacy_status', { enum: ['LOCKED', 'UNLOCKED'] })
                   .notNull().default('LOCKED'),             // ← DEFAULT SELALU LOCKED
  createdAt:     integer('created_at', { mode: 'timestamp' })
                   .notNull().default(sql`(unixepoch())`),
  updatedAt:     integer('updated_at', { mode: 'timestamp' })
                   .notNull().default(sql`(unixepoch())`),
}, (table) => ({
  userIdIdx:     index('idx_entries_user_id').on(table.userId),
  privacyIdx:    index('idx_entries_privacy').on(table.privacyStatus),
  createdAtIdx:  index('idx_entries_created_at').on(table.createdAt),
  // Index komposit untuk query teman: "semua entri UNLOCKED milik user X"
  userPrivacyIdx: index('idx_entries_user_privacy').on(table.userId, table.privacyStatus),
}));

// ─── TAGS ────────────────────────────────────────────────
export const tags = sqliteTable('tags', {
  id:      text('id').primaryKey(),
  entryId: text('entry_id').notNull()
             .references(() => journalEntries.id, { onDelete: 'cascade' }),
  name:    text('name').notNull(),
}, (table) => ({
  entryIdIdx: index('idx_tags_entry_id').on(table.entryId),
}));

// ─── FRIENDSHIPS ─────────────────────────────────────────
export const friendships = sqliteTable('friendships', {
  id:         text('id').primaryKey(),
  inviterId:  text('inviter_id').notNull()
                .references(() => users.id, { onDelete: 'cascade' }),
  inviteeId:  text('invitee_id').notNull()
                .references(() => users.id, { onDelete: 'cascade' }),
  status:     text('status', { enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'REMOVED'] })
                .notNull().default('PENDING'),
  createdAt:  integer('created_at', { mode: 'timestamp' })
                .notNull().default(sql`(unixepoch())`),
  updatedAt:  integer('updated_at', { mode: 'timestamp' })
                .notNull().default(sql`(unixepoch())`),
}, (table) => ({
  // Pastikan tidak ada duplikasi undangan
  uniquePair:   uniqueIndex('uq_friendships_pair').on(table.inviterId, table.inviteeId),
  inviterIdx:   index('idx_friendships_inviter').on(table.inviterId),
  inviteeIdx:   index('idx_friendships_invitee').on(table.inviteeId),
}));

// ─── INVITE TOKENS ───────────────────────────────────────
export const inviteTokens = sqliteTable('invite_tokens', {
  id:         text('id').primaryKey(),
  token:      text('token').notNull().unique(),              // crypto.randomUUID()
  inviterId:  text('inviter_id').notNull()
                .references(() => users.id, { onDelete: 'cascade' }),
  expiresAt:  integer('expires_at', { mode: 'timestamp' }).notNull(), // +72 jam
  usedAt:     integer('used_at', { mode: 'timestamp' }),    // null = belum dipakai
  createdAt:  integer('created_at', { mode: 'timestamp' })
                .notNull().default(sql`(unixepoch())`),
}, (table) => ({
  tokenIdx:   index('idx_invite_tokens_token').on(table.token),
  inviterIdx: index('idx_invite_tokens_inviter').on(table.inviterId),
}));

// ─── PASSWORD RESET TOKENS ───────────────────────────────
export const passwordResetTokens = sqliteTable('password_reset_tokens', {
  id:         text('id').primaryKey(),
  userId:     text('user_id').notNull()
                .references(() => users.id, { onDelete: 'cascade' }),
  token:      text('token').notNull().unique(),
  expiresAt:  integer('expires_at', { mode: 'timestamp' }).notNull(),
  usedAt:     integer('used_at', { mode: 'timestamp' }),
  createdAt:  integer('created_at', { mode: 'timestamp' })
                .notNull().default(sql`(unixepoch())`),
});
```

**Drizzle Kit — Migrasi Database:**
```bash
# Install
npm install drizzle-orm @libsql/client
npm install -D drizzle-kit

# drizzle.config.ts
export default {
  schema: './lib/db/schema.ts',
  out: './drizzle/migrations',
  dialect: 'turso',
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
  },
};

# Generate + push migrasi
npx drizzle-kit generate
npx drizzle-kit push  # untuk development / MVP
```

---

### 10.5 Autentikasi — Better Auth

**Mengapa Better Auth?**

Better Auth adalah library autentikasi TypeScript-native terbaru (2024) yang memiliki:
- **Adapter Turso/libSQL** bawaan — tidak perlu konfigurasi custom.
- Session management dengan database (bukan JWT stateless) — lebih aman untuk kasus ini.
- Email & password auth + email verification built-in.
- API yang mudah digunakan di Next.js App Router (Server Components + Server Actions).

**Setup:**
```bash
npm install better-auth
```

```typescript
// lib/auth/index.ts
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from '@/lib/db';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'sqlite',
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,     // Kirim email verifikasi saat daftar
    minPasswordLength: 8,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,       // 7 hari
    updateAge:  60 * 60 * 24,           // Perpanjang sesi tiap 24 jam jika aktif
  },
  rateLimit: {
    enabled: true,
    window: 15 * 60,                    // 15 menit
    max: 5,                             // Maks 5 percobaan login gagal
  },
});

// Helper untuk Server Components
export const getSession = async () => {
  const { headers } = await import('next/headers');
  return auth.api.getSession({ headers: await headers() });
};
```

```typescript
// app/api/auth/[...all]/route.ts — satu file untuk semua auth endpoint
import { auth } from '@/lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';
export const { POST, GET } = toNextJsHandler(auth);
```

---

### 10.6 Rich Text Editor — Tiptap

**Mengapa Tiptap?**

- **Headless** — tidak memaksakan style apapun, 100% dikontrol dengan Tailwind.
- Berbasis **ProseMirror** — standar industri untuk rich text editor di web.
- Output bisa berupa **JSON** (lebih fleksibel untuk search & rendering) atau HTML.
- React-friendly, TypeScript support penuh.
- Extension yang dibutuhkan untuk MVP tersedia gratis: Bold, Italic, Heading, List, Blockquote.

**Install:**
```bash
npm install @tiptap/react @tiptap/pm @tiptap/starter-kit
```

**Implementasi Editor dengan Auto-save:**
```typescript
// components/journal/JournalEditor.tsx
'use client';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useCallback } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { saveEntryAction } from '@/app/actions/journal';

export function JournalEditor({ entryId, initialContent }: Props) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent,
  });

  // Debounce: tunggu 3 detik setelah berhenti mengetik, lalu auto-save
  const debouncedContent = useDebounce(editor?.getJSON(), 3000);

  useEffect(() => {
    if (!debouncedContent || !entryId) return;
    saveEntryAction({ entryId, content: JSON.stringify(debouncedContent) });
  }, [debouncedContent, entryId]);

  return <EditorContent editor={editor} />;
}
```

**Penyimpanan konten**: Simpan output `editor.getJSON()` sebagai string JSON di kolom `content` (TEXT) di Turso. Saat render, parse kembali dan gunakan komponen Tiptap atau render manual.

---

### 10.7 Email — Resend

**Mengapa Resend?**

- Free tier: **3.000 email/bulan** — lebih dari cukup untuk MVP.
- SDK TypeScript-native, integrasi Vercel sangat mudah.
- Support React Email untuk template email yang indah.
- Dibangun untuk serverless/Edge environment.

**Setup:**
```bash
npm install resend react-email @react-email/components
```

**Contoh: Kirim Email Undangan:**
```typescript
// lib/email/sendInvite.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendInviteEmail({
  to, inviterName, inviteUrl
}: { to: string; inviterName: string; inviteUrl: string }) {
  await resend.emails.send({
    from:    'noreply@[domain-kamu].com',
    to,
    subject: `${inviterName} mengundang kamu untuk membaca jurnalnya`,
    react:   <InviteEmailTemplate inviterName={inviterName} inviteUrl={inviteUrl} />,
  });
}
```

**Environment Variable:**
```env
RESEND_API_KEY=re_xxxxxxxxxxxx
```

---

### 10.8 Full-Text Search — SQLite FTS5

Turso (libSQL) mendukung **SQLite FTS5** secara native, sehingga tidak perlu layanan pencarian eksternal seperti Algolia atau Meilisearch di MVP.

**Setup Virtual Table FTS5:**
```sql
-- Jalankan sekali saat setup (via Drizzle migration atau langsung di Turso shell)
CREATE VIRTUAL TABLE journal_entries_fts USING fts5(
  title,
  content,
  content='journal_entries',
  content_rowid='rowid'
);

-- Trigger untuk keep FTS in sync
CREATE TRIGGER entries_ai AFTER INSERT ON journal_entries BEGIN
  INSERT INTO journal_entries_fts(rowid, title, content)
  VALUES (new.rowid, new.title, new.content);
END;

CREATE TRIGGER entries_ad AFTER DELETE ON journal_entries BEGIN
  INSERT INTO journal_entries_fts(journal_entries_fts, rowid, title, content)
  VALUES ('delete', old.rowid, old.title, old.content);
END;

CREATE TRIGGER entries_au AFTER UPDATE ON journal_entries BEGIN
  INSERT INTO journal_entries_fts(journal_entries_fts, rowid, title, content)
  VALUES ('delete', old.rowid, old.title, old.content);
  INSERT INTO journal_entries_fts(rowid, title, content)
  VALUES (new.rowid, new.title, new.content);
END;
```

**Query Pencarian:**
```typescript
// lib/db/queries/search.ts
import { sql } from 'drizzle-orm';
import { db } from '@/lib/db';

export async function searchEntries(userId: string, keyword: string) {
  return db.all(sql`
    SELECT je.id, je.title, je.privacy_status, je.created_at,
           snippet(journal_entries_fts, 1, '<mark>', '</mark>', '...', 20) AS snippet
    FROM journal_entries_fts
    JOIN journal_entries je ON journal_entries_fts.rowid = je.rowid
    WHERE journal_entries_fts MATCH ${keyword}
      AND je.user_id = ${userId}           -- ← WAJIB: hanya entri milik sendiri
    ORDER BY rank
    LIMIT 20
  `);
}
```

---

### 10.9 State Management — Zustand + Server Actions

Karena kamu sudah familiar dengan Zustand, gunakan pola ini:

- **Server Actions** untuk semua **mutasi** (create, update, delete, lock/unlock, friendship) — tidak perlu Redux atau state management berat untuk ini.
- **Zustand** untuk **UI state lokal** yang kompleks: status auto-save, status editor, notifikasi toast, dan draft sementara yang belum disimpan.

```typescript
// stores/editorStore.ts
import { create } from 'zustand';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface EditorStore {
  saveStatus: SaveStatus;
  setSaveStatus: (status: SaveStatus) => void;
  localDraft: string | null;           // Fallback jika auto-save gagal
  setLocalDraft: (content: string) => void;
}

export const useEditorStore = create<EditorStore>((set) => ({
  saveStatus: 'idle',
  setSaveStatus: (status) => set({ saveStatus: status }),
  localDraft: null,
  setLocalDraft: (content) => set({ localDraft: content }),
}));
```

---

### 10.10 Struktur Folder Project (Next.js App Router)

```
jurnal-pribadi/
├── app/
│   ├── (auth)/                        # Route group: halaman autentikasi
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── (app)/                         # Route group: halaman utama (protected)
│   │   ├── layout.tsx                 # Layout dengan auth check
│   │   ├── dashboard/page.tsx         # Daftar entri jurnal milik sendiri
│   │   ├── entry/
│   │   │   ├── new/page.tsx           # Buat entri baru
│   │   │   └── [id]/
│   │   │       ├── page.tsx           # Detail entri (baca)
│   │   │       └── edit/page.tsx      # Edit entri
│   │   ├── friends/
│   │   │   ├── page.tsx               # Manajemen teman (daftar, pending)
│   │   │   └── [friendId]/page.tsx    # Lihat entri Unlocked milik teman
│   │   └── settings/page.tsx
│   ├── invite/
│   │   └── [token]/page.tsx           # Halaman penerimaan undangan (public)
│   ├── api/
│   │   └── auth/[...all]/route.ts     # Better Auth handler
│   └── layout.tsx
│
├── actions/                           # Server Actions
│   ├── journal.ts                     # saveEntry, deleteEntry, togglePrivacy
│   ├── friendship.ts                  # sendInvite, acceptInvite, removeFriend
│   └── auth.ts                        # register, login helpers
│
├── components/
│   ├── journal/
│   │   ├── JournalEditor.tsx          # Tiptap editor + auto-save
│   │   ├── EntryCard.tsx              # Kartu entri di dashboard
│   │   └── PrivacyToggle.tsx          # Tombol Lock/Unlock
│   ├── friends/
│   │   ├── FriendList.tsx
│   │   └── InviteModal.tsx
│   └── ui/                            # shadcn/ui components
│
├── lib/
│   ├── db/
│   │   ├── index.ts                   # Drizzle client + Turso connection
│   │   ├── schema.ts                  # Semua tabel (lihat Section 10.4)
│   │   └── queries/                   # Query helpers
│   │       ├── entries.ts
│   │       ├── friends.ts
│   │       └── search.ts
│   ├── auth/
│   │   └── index.ts                   # Better Auth config
│   └── email/
│       └── sendInvite.ts              # Resend helpers
│
├── hooks/
│   └── useDebounce.ts                 # Untuk auto-save
│
├── middleware.ts                      # Proteksi route (redirect jika belum login)
├── drizzle.config.ts
├── drizzle/migrations/
├── .env.local
└── next.config.ts
```

---

### 10.11 Middleware — Proteksi Route

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';

const PUBLIC_ROUTES = ['/', '/login', '/register', '/forgot-password'];
const INVITE_ROUTE_PREFIX = '/invite/';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Izinkan public routes dan invite links
  if (PUBLIC_ROUTES.includes(pathname) || pathname.startsWith(INVITE_ROUTE_PREFIX)) {
    return NextResponse.next();
  }

  // Cek session cookie
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

---

### 10.12 Deployment — Vercel + Turso

**Environment Variables di Vercel Dashboard:**
```env
# Database
TURSO_DATABASE_URL=libsql://[db-name]-[username].turso.io
TURSO_AUTH_TOKEN=your-turso-auth-token

# Auth
BETTER_AUTH_SECRET=generate-dengan-openssl-rand-base64-32
BETTER_AUTH_URL=https://[domain-kamu].vercel.app

# Email
RESEND_API_KEY=re_xxxxxxxxxxxx

# App
NEXT_PUBLIC_APP_URL=https://[domain-kamu].vercel.app
```

**Deployment Flow:**
```
Git Push ke branch main
        ↓
Vercel auto-detect Next.js
        ↓
Build: next build
        ↓
Deploy ke Vercel Edge Network
        ↓
App connect ke Turso via TURSO_DATABASE_URL
```

**Konfigurasi Build (`package.json`):**
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "db:generate": "drizzle-kit generate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio"
  }
}
```

---

### 10.13 Estimasi Biaya Infrastruktur (MVP — Skala 0–1.000 Pengguna)

| Layanan | Free Tier | Biaya Estimasi |
|---|---|---|
| **Vercel** | 100 GB bandwidth, Hobby plan | **$0/bulan** |
| **Turso** | 500 DB, 1B row reads, 25M row writes/bulan | **$0/bulan** |
| **Resend** | 3.000 email/bulan | **$0/bulan** |
| **Better Auth** | Open source, self-hosted | **$0** |
| **Domain** | Tergantung registrar | ~$10–15/tahun |
| **Total MVP** | | **~$0–$2/bulan** |

> **Kapan mulai bayar?** Turso mulai charging ketika database melebihi 500 atau row reads melebihi 1 Miliar/bulan. Vercel mulai charging ketika bandwidth melebihi 100 GB atau perlu fungsi serverless yang lebih lama. Untuk 1.000–5.000 pengguna aktif, estimasinya sekitar **$10–30/bulan**.

---

### 10.14 Dev Dependencies Lengkap

**Install semua dependencies:**
```bash
# Core
npm install next@latest react react-dom typescript
npm install @types/react @types/react-dom @types/node --save-dev

# Database
npm install drizzle-orm @libsql/client
npm install drizzle-kit --save-dev

# Auth
npm install better-auth

# Rich Text Editor
npm install @tiptap/react @tiptap/pm @tiptap/starter-kit

# Email
npm install resend react-email @react-email/components

# UI
npm install tailwindcss postcss autoprefixer --save-dev
npx shadcn@latest init

# State
npm install zustand

# Utils
npm install nanoid          # ID generation (alternatif: crypto.randomUUID())

# Code Quality
npm install --save-dev biome  # Linting + formatting sekaligus (lebih cepat dari ESLint)
```

---

*Dokumen ini akan diperbarui seiring berjalannya sesi perencanaan dan discovery. Setiap perubahan signifikan harus didiskusikan bersama tim sebelum diimplementasikan.*

**Versi Berikutnya**: v1.2 akan mencakup spesifikasi ERD visual, definisi lengkap API endpoint + response schema, dan wireframe alur utama (terutama flow Lock/Unlock dan Invite).
