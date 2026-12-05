# AGENT.md – Panduan Pengembangan Tumata

Dokumen ini adalah aturan kerja untuk agent yang membangun frontend **Tumata**. Baca **PRD.md** terlebih dahulu untuk memahami produk, role, fitur, dan aturan bisnis. Jika ada konflik antara dokumen ini dan PRD, tanyakan ke pemilik project sebelum melanjutkan.

## 1. Konteks Singkat

Tumata adalah web manajemen inventaris dengan 3 role: **Super Admin**, **Admin**, dan **User**. Arsitektur Client-Server: project ini hanya **frontend**, backend/API **sudah tersedia**. Jangan membuat backend baru dan jangan mengarang endpoint. Gunakan dokumentasi API yang diberikan pemilik project. Jika dokumentasi belum ada, tanyakan.

## 2. Tech Stack

| Kebutuhan | Teknologi |
|---|---|
| Bahasa | TypeScript |
| Framework | React |
| Routing | React Router |
| Styling | Tailwind CSS |
| Icon | Lucide React (`lucide-react`) |

Jangan menambah library lain (UI kit, state manager, form library, dsb.) tanpa persetujuan.

## 3. Aturan Wajib: Minta Konfirmasi Sebelum Install

**Sebelum menjalankan install apa pun, agent HARUS meminta konfirmasi pemilik project.**

1. Cek dulu apakah paket sudah ada di `package.json` / `node_modules`:
   - `tailwindcss` (beserta konfigurasinya)
   - `lucide-react`
   - `react-router-dom`
2. Jika **sudah ada**, gunakan langsung. Jangan install ulang.
3. Jika **belum ada**, berhenti dan tanyakan, misalnya: *"Tailwind CSS belum terpasang. Boleh saya install dan konfigurasi sekarang?"*
4. Install hanya setelah mendapat jawaban setuju.
5. Aturan yang sama berlaku untuk paket tambahan apa pun di luar daftar di atas.

## 4. Struktur Project

```
src/
├── components/     # Komponen UI reusable
│   ├── common/     # Button, Input, Modal, ConfirmDialog, Loader, Badge, Table, dll.
│   └── layout/     # Sidebar, Topbar, DashboardLayout
├── pages/          # Halaman per route (dikelompokkan per fitur/role)
├── services/       # Pemanggilan API (satu file per domain)
├── hooks/          # Custom hooks (useAuth, useFetch, dll.)
├── context/        # React Context (AuthContext, dll.)
├── types/          # Definisi tipe/model data
├── constant/       # Konstanta (role, status, menu, route path)
├── utils/          # Fungsi bantu (format tanggal, validasi, dll.)
├── routes/         # Konfigurasi router dan protected route
├── App.tsx
└── main.tsx
```

Aturan struktur:
- Satu komponen satu file, nama file **PascalCase** (`ConfirmDialog.tsx`).
- Hooks diawali `use` (`useAuth.ts`).
- Logika API **hanya** di `services/`. Komponen tidak boleh memanggil `fetch`/`axios` langsung.
- Nilai yang dipakai berulang (role, status, path) disimpan di `constant/`, jangan di-hardcode.
- Project memakai **TypeScript**: komponen berekstensi `.tsx`, selain itu `.ts`. Jangan membuat file `.js`/`.jsx`.
- Semua model data (User, Item, Loan, DamageReport, dsb.), response API, dan props komponen didefinisikan tipenya di `types/` atau di file komponen terkait.

## 5. Role & Menu Sidebar

Menu sidebar **harus dibedakan per role** sesuai scope di PRD. Definisikan di `constant/menu` dan render berdasarkan role user yang login.

| Role | Menu |
|---|---|
| **Super Admin** | Dashboard, Pengguna, Inventaris (Barang, Department, Lokasi, Arsip), Peminjaman, Laporan Kerusakan |
| **Admin** | Dashboard, Inventaris (lihat & export, department sendiri), Peminjaman (department sendiri), Laporan Kerusakan |
| **User** | Dashboard, Daftar Barang, Peminjaman Saya, Laporan Kerusakan Saya |

Aturan RBAC:
- Gunakan `ProtectedRoute` yang memeriksa login dan role.
- Menyembunyikan menu **tidak cukup**. Akses langsung via URL ke halaman yang bukan hak role-nya harus diblokir (redirect atau halaman 403).
- Admin hanya melihat dan mengelola data department miliknya.
- Tombol/aksi yang bukan hak role tidak ditampilkan.

## 6. Konfigurasi API (Vite Proxy)

Project memakai **proxy Vite**, sehingga frontend **tidak perlu memanggil base URL** backend. Semua request cukup memakai path relatif yang diawali `/api`.

`vite.config.ts` (sudah dikonfigurasi, jangan diubah tanpa konfirmasi):

```typescript
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: env.VITE_API_TARGET,
          changeOrigin: true,
        },
      },
    },
  }
})
```

File `.env` berisi `VITE_API_TARGET=<url backend>`. Variabel ini hanya dipakai oleh `vite.config.ts`.

Aturan:
- Di kode frontend, panggil API dengan path relatif, misalnya `fetch('/api/items')`. **Jangan** menulis base URL atau membaca `import.meta.env.VITE_API_TARGET` di komponen/services.
- Jangan membuat konstanta `BASE_URL` atau instance dengan `baseURL` absolut.
- Jika path endpoint tidak diawali `/api` di dokumentasi backend, tanyakan sebelum menyesuaikan konfigurasi.
- Jangan mengubah `.env` atau `vite.config.ts` tanpa konfirmasi.
- Proxy hanya berlaku saat development (`vite dev`). Untuk production, tanyakan cara deploy yang dipakai (mis. reverse proxy di web server).
- Satu file di `services/` memuat satu client dasar (mis. `services/api.ts`) yang menangani header autentikasi dan penanganan error, lalu dipakai oleh service per domain.

## 7. Panduan UI/UX

### Gaya Visual
- Profesional, modern, **simple**, dan terkesan **berintegritas** (rapi, konsisten, tepercaya).
- **Layout padat dan efisien: hindari white space berlebihan.** Ruang layar harus terisi oleh konten yang berguna.
- Palet warna: **putih dan biru**. Biru sebagai warna utama (tombol utama, link aktif, highlight), putih untuk latar dan kartu, abu netral untuk teks sekunder dan border.
- Warna semantik secukupnya: merah untuk aksi destruktif/error, hijau untuk sukses, kuning untuk peringatan.
- Pakai skala warna Tailwind secara konsisten (mis. `blue-600` utama, `blue-700` hover, `blue-50` latar aktif).
- Sudut membulat (`rounded-lg` / `rounded-xl`), bayangan tipis, tipografi bersih.
- Icon hanya dari **lucide-react**. Jangan campur set icon lain atau emoji sebagai icon UI.

### Kepadatan Layout (Minim White Space)
- Gunakan padding dan gap yang **ringkas**: halaman `p-3 sm:p-4 lg:p-5`, kartu `p-3` sampai `p-4`, jarak antar elemen `gap-3` sampai `gap-4`. Hindari `p-8` ke atas, `space-y-8`, atau margin besar.
- Konten memenuhi lebar area utama. Jangan memusatkan konten dalam container sempit yang menyisakan ruang kosong di kiri-kanan (hindari `max-w-3xl mx-auto` untuk halaman data).
- Dashboard dimulai dengan **kartu ringkasan** (statistik) dan langsung diikuti tabel atau daftar data, tanpa banner/hero besar.
- Tabel dan daftar memakai baris ringkas (`py-2`), ukuran teks `text-sm`.
- Header halaman ringkas: judul, deskripsi singkat, dan tombol aksi dalam satu baris (turun ke baris baru hanya di HP).
- Manfaatkan grid: kartu statistik 2 kolom di HP, 4 kolom di desktop. Form panjang dibagi 2 kolom di layar besar.
- Empty state, loading, dan error state juga ringkas (ikon kecil, satu kalimat, satu tombol), bukan area kosong besar.
- Kompak bukan berarti sesak: pertahankan hierarki visual yang jelas lewat ukuran teks, bobot font, dan border tipis.

### Micro Animation (Minimal & Standar)
Gunakan animasi **seperlunya** agar UI terasa halus dan responsif, bukan dekoratif. Cukup dengan utility Tailwind (`transition`, `duration-150`/`duration-200`, `ease-out`, `animate-spin`, `animate-pulse`). Jangan menambah library animasi.
- **Hover/focus:** transisi warna pada tombol, link, baris tabel, dan menu sidebar (`transition-colors duration-150`). Pastikan ada focus ring yang jelas (`focus:ring-2 focus:ring-blue-500`).
- **Tombol:** efek tekan ringan (`active:scale-95`) bila perlu.
- **Dialog dan modal:** fade-in overlay dan zoom/slide ringan pada panel (±150-200 ms).
- **Sidebar drawer (HP/tablet):** slide masuk-keluar dengan overlay fade.
- **Loading:** `animate-spin` untuk spinner, `animate-pulse` untuk skeleton.
- **Toast:** muncul dan hilang dengan fade/slide singkat.
- **Dilarang:** animasi berat, bounce, animasi berulang terus-menerus selain loading, parallax, atau animasi yang memperlambat interaksi. Durasi maksimal ±300 ms.
- Hormati preferensi pengguna: gunakan `motion-reduce:transition-none` / `motion-reduce:animate-none` untuk pengguna yang mengurangi gerakan.

### Responsif (Wajib)
Semua halaman harus nyaman di **desktop, tablet, dan HP**. Gunakan pendekatan **mobile-first** dengan breakpoint Tailwind (`sm`, `md`, `lg`, `xl`).
- **Sidebar:** tetap tampil di desktop (`lg` ke atas). Di tablet/HP berubah menjadi drawer yang dibuka lewat tombol menu di topbar, dengan overlay dan bisa ditutup.
- **Tabel:** bungkus dengan `overflow-x-auto`, atau ubah menjadi tampilan kartu di layar kecil.
- **Form dan grid:** satu kolom di HP, multi-kolom di layar lebih besar.
- Target sentuh minimal ±40px untuk tombol di HP.
- Uji tampilan di lebar sekitar 360px, 768px, dan 1280px.

### Loading State (Wajib)
- Setiap pengambilan data menampilkan loading (skeleton atau spinner), bukan layar kosong.
- Tombol submit menampilkan spinner dan **dinonaktifkan** saat proses berjalan untuk mencegah klik ganda.
- Sediakan komponen reusable (`Loader`, `Skeleton`) di `components/common`.
- Tangani juga **empty state** (data kosong) dan **error state** (gagal memuat, dengan opsi coba lagi).

### Dialog Konfirmasi (Wajib)
Setiap aksi penting harus memunculkan **ConfirmDialog** sebelum dieksekusi. Contoh:
- Logout
- Update/ubah data (barang, pengguna, kondisi unit)
- Hapus atau arsipkan unit
- Ubah status peminjaman (terima, tolak, serahkan, kembalikan)
- Batalkan atau reschedule peminjaman
- Konfirmasi laporan kerusakan dan ubah status unit

Ketentuan dialog:
- Satu komponen `ConfirmDialog` reusable (props: judul, pesan, teks tombol, varian `default` / `danger`, status loading).
- Aksi destruktif memakai varian merah.
- Tombol konfirmasi menampilkan loading saat proses berjalan.
- Bisa ditutup dengan tombol Batal, klik overlay, atau tombol `Esc`.
- Penolakan peminjaman wajib menyertakan input alasan di dalam dialog.
- Pengembalian barang wajib menyertakan upload foto kondisi unit.

### Umpan Balik
- Tampilkan notifikasi (toast) sukses/gagal setelah aksi.
- Validasi form dengan pesan error yang jelas di bawah field.
- Pesan dalam **Bahasa Indonesia**.

## 8. Aturan Kode

- Komponen fungsional dan hooks, tanpa class component.
- **TypeScript ketat:** hindari `any`. Gunakan `unknown` lalu persempit tipenya bila tipe belum pasti.
- Beri tipe pada props komponen, parameter dan return fungsi di `services/` dan `utils/`, nilai context, serta return custom hooks.
- Gunakan `interface`/`type` yang dideklarasikan di `types/` agar bisa dipakai ulang. Gunakan `import type` untuk import yang hanya berupa tipe.
- Role, status peminjaman, dan status unit dibuat sebagai union type atau `as const` di `constant/`, lalu tipenya diturunkan dari sana, supaya tidak ada string liar.
- Tipe response API mengikuti dokumentasi backend. Jika bentuk data belum jelas, tanyakan, jangan ditebak.
- Kode harus lolos `tsc` tanpa error dan tanpa `@ts-ignore` kecuali dengan alasan yang jelas di komentar.
- Komponen kecil dan fokus satu tugas. Pecah jika terlalu panjang.
- Gunakan Tailwind utility class, hindari CSS manual kecuali sangat perlu.
- Token autentikasi dan data sesi dikelola lewat `AuthContext` dan `services`, jangan tersebar di komponen.
- Jangan menyimpan data sensitif di kode atau commit. Konfigurasi API dijelaskan di bagian **Konfigurasi API** di atas.
- Beri nama variabel dan fungsi yang jelas. Komentar hanya untuk logika yang tidak jelas dengan sendirinya.
- Hindari duplikasi: ekstrak ke komponen, hook, atau util.

## 9. Cara Kerja Agent

1. Baca **PRD.md** dan **AGENT.md** sebelum mulai.
2. Periksa kondisi project saat ini (struktur folder, `package.json`) sebelum menambah apa pun.
3. Kerjakan **per fitur kecil**, dalam urutan: setup dan struktur → auth dan RBAC → layout dan sidebar → kelola pengguna → kelola inventaris → peminjaman → laporan kerusakan.
4. Setelah tiap fitur, pastikan: responsif, ada loading/empty/error state, ada dialog konfirmasi pada aksi penting, dan sesuai role.
5. Jika ada hal yang ambigu (API, status, aturan bisnis), **tanya**, jangan berasumsi diam-diam.
6. Jangan mengubah struktur folder atau menambah dependensi tanpa konfirmasi.
7. Ringkas hasil kerja di akhir: apa yang dibuat, file yang berubah, dan hal yang perlu dicek pemilik project.

## 10. Checklist Sebelum Dianggap Selesai

- [ ] Sesuai scope role di PRD, termasuk blokir akses via URL
- [ ] Sidebar benar per role dan responsif (drawer di HP/tablet)
- [ ] Tampilan rapi di desktop, tablet, dan HP
- [ ] Ada loading, empty, dan error state
- [ ] Setiap aksi penting memakai dialog konfirmasi
- [ ] Hanya memakai Tailwind dan lucide-react untuk styling dan icon
- [ ] Semua kode TypeScript bertipe, tanpa `any`, dan lolos pengecekan tipe (`tsc`)
- [ ] Palet putih dan biru konsisten
- [ ] Micro animation standar dan minimal (transisi hover, dialog, drawer, loading), tanpa library tambahan
- [ ] Layout padat, tidak ada white space berlebihan, konten memenuhi area utama
- [ ] API hanya dipanggil lewat `services/` dengan path relatif `/api/...` (tanpa base URL)
- [ ] Tidak ada install paket tanpa konfirmasi