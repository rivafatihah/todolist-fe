# Kiroku — Frontend

Landing page dan aplikasi to-do list **Kiroku** berbasis Next.js. Terhubung ke REST API Express/MySQL dari repo backend (`todolist-project`, branch `be`).

## Teknologi

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- Fetch API + JWT Bearer token

## Struktur

```text
src/
  app/
    layout.js          # metadata & layout global
    page.js            # landing page publik
    globals.css        # tema, tipografi, animasi
    (auth)/
      layout.js        # shell halaman auth
      login/page.js
      register/page.js
    dashboard/
      layout.js        # provider + shell dashboard
      page.js          # ringkasan: KPI, grafik, jadwal hari ini
      tugas/page.js    # daftar tugas, pencarian, filter, sortir
      tugas/baru/page.js # form tambah tugas halaman penuh
      tugas/[id]/page.js # halaman detail materi & lampiran tugas
      kalender/page.js # kalender bulanan + popup detail tanggal
      profil/page.js   # nama tampilan lokal & ringkasan akun
    icon.svg
  components/
    brand/Logo.js
    dashboard/         # provider, shell, view, task item, modal, popup overdue, chart,
                       # halaman detail materi & lampiran, popup detail tanggal, form tambah tugas
    landing/           # navbar, preview produk, panel, reveal, ilustrasi hero
  lib/
    api.js             # wrapper fetch + ApiError
    session.js         # penyimpanan sesi + hook useSession
    calendar.js        # util tanggal & kalender
    todo-status.js     # konstanta, label, warna, dan helper status tugas
    local-store.js     # jadwal, waktu mulai/selesai, nama tampilan, ack overdue, pembersihan data lokal
    task-library.js    # IndexedDB: materi (termasuk gambar) dan lampiran per tugas
```

## Halaman

| Route               | Keterangan                                      |
| ------------------- | ----------------------------------------------- |
| `/`                 | Landing page publik                             |
| `/login`            | Masuk ke akun                                   |
| `/register`         | Registrasi akun baru                            |
| `/dashboard`        | Ringkasan: KPI, grafik aktivitas, jadwal hari ini |
| `/dashboard/tugas`  | Daftar tugas: cari, filter status, edit tanggal/jam, materi & lampiran, hapus |
| `/dashboard/tugas/baru` | Form tambah tugas halaman penuh (semua field, materi & lampiran); setelah simpan/batal kembali ke halaman asal |
| `/dashboard/tugas/[id]` | Halaman detail tugas: jadwal, waktu mulai/selesai aktual, tab materi & lampiran; kembali ke asal lewat `?dari=ringkasan` |
| `/dashboard/kalender` | Kalender bulanan dan tugas per tanggal/jam; klik tanggal membuka popup detail dengan CTA ke form tambah |
| `/dashboard/profil` | Nama tampilan lokal, statistik, hapus akun, keluar akun |

## Prasyarat

- Node.js 20+
- MySQL 8
- Backend `todolist-project` sudah berjalan di `http://localhost:3000`

## Setup Backend

Dari folder `todolist-project`:

```bash
# 1. Buat database lalu import skema
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS db_todolist"
mysql -u root -p db_todolist < db_todolist.sql

# 2. Siapkan environment
cp .env.example .env
# Sesuaikan DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, dan JWT_SECRET

# 3. Install dependency dan jalankan
npm install
node index.js
```

Jika `.env.example` tidak tersedia, buat `.env` manual:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=db_todolist
JWT_SECRET=ganti_dengan_secret_key
```

Backend berjalan di `http://localhost:3000`, dokumentasi Swagger di `http://localhost:3000/api-docs`.

## Setup Frontend

```bash
# 1. Install dependency
npm install

# 2. Siapkan environment
cp .env.example .env.local
# Default: NEXT_PUBLIC_API_URL=http://localhost:3000

# 3. Jalankan development server
npm run dev
```

Buka `http://localhost:3001`. Landing page ada di `/`, aplikasi to-do di `/dashboard` setelah login.

> Port frontend sudah di-pin ke `3001` karena backend memakai `3000`. Jika `NEXT_PUBLIC_API_URL` diubah, restart dev server.

## Script

| Perintah        | Keterangan                          |
| --------------- | ----------------------------------- |
| `npm run dev`   | Development server di port 3001     |
| `npm run build` | Build production                    |
| `npm run start` | Jalankan hasil build di port 3001   |
| `npm run lint`  | Jalankan ESLint                     |

## Endpoint yang Digunakan

| Method | Endpoint             | Keterangan              |
| ------ | -------------------- | ----------------------- |
| POST   | `/api/auth/register` | Registrasi akun         |
| POST   | `/api/auth/login`    | Login dan ambil token   |
| DELETE | `/api/auth/me`       | Hapus akun dan semua tugas |
| GET    | `/api/todos`         | Ambil semua todo user   |
| POST   | `/api/todos`         | Tambah todo             |
| PUT    | `/api/todos/:id`     | Update todo / status    |
| DELETE | `/api/todos/:id`     | Hapus todo              |

## Catatan

- Token JWT dan data user disimpan di `localStorage` agar sesuai dengan backend yang memakai Bearer token. Proteksi halaman di frontend hanya untuk UX; otorisasi tetap divalidasi backend.
- Landing page hanya menampilkan pratinjau interaktif; penambahan tugas dilakukan setelah login di dashboard.
- Pengguna yang sudah login diarahkan dari `/login` dan `/register` ke `/dashboard`.
- Login dan register punya tombol mata untuk menampilkan/menyembunyikan password.
- Respons `401`/`403` otomatis menghapus sesi dan mengarahkan ke halaman login.
- **Jadwal** (`kiroku:schedule:<userId>`) berisi tanggal mulai, jam mulai, tanggal selesai, dan jam selesai; disimpan di `localStorage`, per akun dan per perangkat. Data lama berbentuk satu tanggal otomatis dimigrasikan saat dibaca. **Waktu mulai aktual** tugas tanpa materi (`kiroku:started:<userId>`) dan **waktu selesai aktual** (`kiroku:completed:<userId>`) juga disimpan lokal per tugas; waktu mulai aktual materi disimpan di IndexedDB bersama materi. **Nama tampilan** (`kiroku:profile:<userId>`) disimpan lokal. Semuanya belum tersinkron antar-perangkat karena backend belum menyediakan kolom jadwal, `started_at`, `completed_at`, atau endpoint profil.
- Setiap tugas dan materi punya status `belum_dikerjakan`, `sedang_dikerjakan`, `ditunda`, atau `selesai_dikerjakan`. Jika tugas punya materi, tombol **Mulai**/**Tunda** tingkat tugas disembunyikan dan diganti tombol per materi; status tugas mengikuti agregat status materi. Tanpa materi, tombol **Mulai**/**Tunda** tugas tetap tersedia. Checkbox tugas menandai selesai lewat dialog konfirmasi setelah semua materi selesai; checkbox materi punya konfirmasi sendiri dan bisa dibuka kembali selama tugas belum selesai. Ringkasan, Tugas, dan Kalender menampilkan status (chip, filter, section, donut, dan titik kalender). Data lama tanpa `status` dibaca dari `is_done`.
- Saat pertama kali mulai mengerjakan materi atau tugas tanpa materi, muncul popup konfirmasi yang menampilkan jadwal mulai rencana dan **waktu mulai aktual** sekarang yang sudah terisi, read-only, serta peringatan bila berbeda dari jadwal. Batal tidak mengubah status; konfirmasi mencatat `startedAt`. Khusus materi, tombol **Mulai mengerjakan** ditolak lewat popup **Belum waktunya mulai** jika waktu sekarang masih sebelum tanggal/jam mulai jadwal efektif materi (jadwal materi sendiri jika ada, atau jadwal tugas); jika tidak ada jadwal, materi tetap bisa dimulai kapan saja. Tugas tanpa materi masih boleh dimulai lebih awal dengan peringatan. Menunda mempertahankan waktu mulai, melanjutkan setelah ditunda tidak memunculkan popup lagi, dan membuka kembali materi menghapus waktu mulai/selesainya sehingga mulai berikutnya memunculkan popup baru. Untuk tugas dengan materi, **Mulai aktual** di header daftar/detail mengikuti `startedAt` materi paling awal (dihitung ulang saat materi dihapus/dibuka kembali); tugas tanpa materi memakai nilai lokalnya sendiri. Tugas baru yang langsung dibuat berstatus sedang dikerjakan tanpa materi otomatis mendapat waktu mulai aktual saat dibuat.
- Tugas dengan rentang tanggal tampil di setiap tanggal dalam rentang pada Kalender dan Ringkasan. Tugas yang melewati waktu selesai dan belum selesai memunculkan popup + toast sekali per hari per tugas; status “sudah dilihat” disimpan di `kiroku:overdue:<userId>`.
- **Materi & lampiran** per tugas bisa ditambahkan langsung saat membuat tugas lewat section **Materi & lampiran (opsional)** di form tambah tugas (collapsible, mendukung banyak materi sekaligus), atau menyusul lewat tombol di baris tugas. Materi bisa berisi teks, gambar, atau keduanya (maksimal 20 materi per tugas; 5 gambar per materi dengan gambar ≤5MB), punya jadwal sendiri atau mengikuti jadwal tugas, serta status dan waktu mulai/selesai aktual. Tanggal/jam mulai materi tidak boleh sebelum tanggal/jam mulai tugas; pelanggaran ditolak lewat popup error. Jika tanggal selesai materi melewati tenggat tugas, pengguna diminta memperpanjang tenggat tugas; menolak akan membatalkan simpan. Memperpendek jadwal tugas hingga lebih sempit dari materi berjadwal sendiri juga ditolak. Lampiran menerima gambar tanpa jadwal/ceklis serta dokumen (maksimal 5 per tugas; gambar ≤5MB, file lain ≤10MB). Draft materi/lampiran baru disimpan setelah tugas berhasil dibuat; jika penyimpanan draft gagal, tugas tetap ada dan sisanya bisa dilengkapi lewat halaman detail tugas (`/dashboard/tugas/[id]`), bukan popup. Keduanya disimpan di **IndexedDB** browser (`kiroku-library`), bukan di server, sehingga hanya tersedia di perangkat ini dan ikut terhapus bila data situs dibersihkan.
- Dialog konfirmasi penyelesaian tugas/materi menampilkan tenggat, status sebelum/sesudah tenggat, serta tanggal dan jam selesai yang otomatis terisi dan bisa dikoreksi. Waktu selesai tersebut dipakai di arsip (kelompok bulan dan jam selesai) serta daftar “Baru selesai”; tugas lama tanpa data waktu selesai menampilkan `—`.
- Tugas yang sudah berstatus selesai (kapan pun, termasuk yang belum lewat jadwal) dikunci: checkbox tidak bisa dibuka kembali, tombol edit/ubah status disembunyikan dan ditolak provider, serta materi & lampiran hanya bisa dilihat/diunduh (tanpa tambah, edit, atau hapus). Tugas selesai tetap bisa dihapus. Tugas belum selesai yang lewat jadwal tetap bisa diedit atau dijadwalkan ulang. Penandaan selesai selalu melalui dialog konfirmasi karena sifatnya final. Hapus tugas memakai modal konfirmasi, lalu penghapusan ditunda ±6,5 detik agar bisa diurungkan; reload/logout sebelum batas waktu membatalkan penghapusan dan tugas beserta jadwalnya tetap utuh. Jadwal lokal, waktu mulai/selesai, dan materi/lampiran baru dihapus setelah DELETE berhasil. Hapus jadwal masih memakai modal konfirmasi.
- Form tambah tugas dibuka sebagai halaman penuh `/dashboard/tugas/baru` (dari Tugas, atau dari CTA di popup tanggal Kalender dengan `?tanggal=YYYY-MM-DD&dari=kalender`). Tombol **Batal** mempertahankan draft lewat state Activity Next.js dan kembali ke halaman asal; setelah simpan juga kembali ke halaman asal.
- Backend belum menyediakan endpoint ubah profil/password. Email dan password bersifat read-only di halaman profil. Hapus akun tersedia lewat `DELETE /api/auth/me` dengan konfirmasi mengetik **HAPUS**; setelah berhasil, data lokal user (`kiroku:schedule/started/completed/profile/overdue:<userId>`) dan materi/lampiran di IndexedDB ikut dibersihkan dan pengguna diarahkan ke halaman login.
- Grafik aktivitas memakai `created_at`; status selesai diturunkan dari `is_done`/`status` agar data lama tetap terbaca. Waktu penyelesaian disimpan lokal karena `completed_at` belum tersedia di backend; grafik aktivitas belum memakai waktu penyelesaian tersebut.
- Tema landing, auth, dan dashboard memakai token warna di `globals.css` (cream, lilac, mint) dengan font Fraunces + Geist. Animasi memakai CSS dan menghormati `prefers-reduced-motion`.
- CORS backend saat ini terbuka untuk development.
- `.env.local` tidak ikut di-commit.

## Troubleshooting

- **Gagal terhubung ke server**: pastikan backend berjalan di port `3000` dan `NEXT_PUBLIC_API_URL` benar.
- **Port bentrok**: frontend memakai `3001`, backend `3000`. Hentikan proses yang memakai port tersebut jika perlu.
- **Terlempar ke login saat membuka dashboard**: token mungkin kedaluwarsa (7 hari) atau backend di-restart dengan `JWT_SECRET` berbeda. Login ulang.
