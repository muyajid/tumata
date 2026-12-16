# PRD: Tumata – Sistem Manajemen Inventaris

## 1. Ringkasan

**Tumata** adalah aplikasi web manajemen inventaris untuk mendata barang, memantau peminjaman, dan menerima laporan kerusakan dari peminjam. Tujuannya membuat pengelolaan inventaris lebih terpusat dan tertata, serta memudahkan pelacakan penanggung jawab jika barang hilang atau rusak.

## 2. Tujuan

- Mendata seluruh barang inventaris secara terpusat.
- Memantau siapa yang meminjam barang, kapan, dan statusnya.
- Menerima dan menindaklanjuti laporan kerusakan dari peminjam.
- Memudahkan penelusuran penanggung jawab saat barang hilang atau rusak.

## 3. Arsitektur & Batasan

- **Arsitektur:** Client-Server.
- **Scope project ini:** hanya **frontend web**. Backend/API **sudah tersedia**, tugas web adalah mengintegrasikan dengan API tersebut.
- Tampilan dashboard dibedakan per role (RBAC).

## 4. Role & Hak Akses

| Role | Cakupan |
|---|---|
| **Super Admin** | Akses penuh ke semua department: inventaris, peminjaman, pengguna, dan pemantauan laporan kerusakan. |
| **Admin** | Terbatas pada **department miliknya**: memantau inventaris, mengelola peminjaman, dan menangani laporan kerusakan. |
| **User** | Meminjam barang dan melaporkan kerusakan barang yang dipinjam. |

### Matriks Akses

| Fitur | Super Admin | Admin | User |
|---|:---:|:---:|:---:|
| Tambah / edit / import / export data pengguna | ✅ | ❌ | ❌ |
| Tambah department & lokasi | ✅ | ❌ | ❌ |
| Tambah / update / import barang | ✅ | ❌ | ❌ |
| Update foto & kondisi unit | ✅ | ✅ (via laporan kerusakan) | ❌ |
| Arsip unit | ✅ | ❌ | ❌ |
| Lihat data inventaris | ✅ (semua) | ✅ (department sendiri) | ✅ (untuk memilih barang) |
| Export data inventaris | ✅ | ✅ | ❌ |
| Ajukan peminjaman | ❌ | ❌ | ✅ |
| Catat peminjaman langsung | ✅ | ✅ | ❌ |
| Konfirmasi / tolak pengajuan | ❌ | ✅ | ❌ |
| Ubah status peminjaman | ✅ | ✅ | ❌ |
| Batalkan / reschedule pengajuan | ✅ | ✅ | ✅ (milik sendiri) |
| Buat laporan kerusakan | ❌ | ❌ | ✅ |
| Pantau laporan kerusakan | ✅ | ✅ | ✅ (milik sendiri) |
| Konfirmasi laporan & ubah status unit | ❌ | ✅ | ❌ |

> Matriks di atas adalah interpretasi dari scope role. Lihat bagian **Asumsi** jika ada yang perlu dikonfirmasi.

## 5. Struktur Data (Konsep)

- **Department** → memiliki banyak **Lokasi** (tempat barang disimpan).
- **Lokasi** → menyimpan banyak **Unit Barang**.
- **Barang** → memiliki banyak **Unit** (setiap unit punya foto dan status sendiri).
- **Peminjaman** → menghubungkan **User** dengan **Unit** (beserta jadwal dan status).
- **Laporan Kerusakan** → dibuat **User** terhadap **Unit** yang sedang/pernah dipinjam.

## 6. Functional Requirements

### FR-1: Autentikasi & RBAC
- Login dan logout.
- Dashboard dan menu navigasi berbeda untuk Super Admin, Admin, dan User.
- Halaman/aksi yang tidak sesuai role harus diblokir.
- Admin hanya melihat dan mengelola data department miliknya.

### FR-2: Kelola Data Pengguna *(Super Admin; Admin hanya lihat)*
- Tambah pengguna.
- Import pengguna (file).
- Edit data pengguna.
- Export data pengguna.
- Lihat data pengguna
- Activate dan Un activate pengguna

### FR-3: Kelola Inventaris *(Super Admin; Admin hanya lihat dan export; User lihat barang)*
- Tambah department.
- Tambah lokasi (wajib terhubung ke satu department).
- Tambah barang.
- Import barang (file).
- Export barang.
- Update data barang, department, dan lokasi.
- Update kondisi unit (foto dan status).
- Arsipkan unit yang sudah tidak dipakai.

### FR-4: Kelola Peminjaman
- **Pengajuan:** User mengajukan peminjaman; Admin/Super Admin juga dapat mencatat peminjaman langsung.
- **Ubah status** oleh Admin:
  - **Diterima**
  - **Ditolak** (wajib mengisi alasan)
  - **Diserahkan** (barang sudah diserahkan admin ke user)
  - **Dikembalikan** (wajib melampirkan foto kondisi unit setelah dipinjam)
- **Pembatalan:** pengajuan dapat dibatalkan selama **belum berstatus Diserahkan**.
- **Reschedule:** jadwal pengajuan dapat diubah.
- Admin hanya mengelola peminjaman barang department-nya.

### FR-5: Laporan Kerusakan
- User membuat laporan kerusakan untuk barang yang dipinjam (deskripsi + foto).
- Admin mengonfirmasi laporan.
- Jika perlu perbaikan, Admin mengubah status unit menjadi **Dalam Perawatan**, dan informasi ini tampil kepada user lain yang ingin memesan unit tersebut.
- Super Admin dapat memantau semua laporan.

## 7. Alur Utama

**Peminjaman**
```
User ajukan → Admin terima/tolak (alasan) → Admin serahkan barang → User pakai → Dikembalikan (foto kondisi)
                    ↑ User bisa batalkan / reschedule selama belum diserahkan
```

**Kerusakan**
```
User lapor (foto) → Admin konfirmasi → (jika perlu) status unit "Dalam Perawatan" → unit tidak bisa dipinjam, user lain diberi info
```

## 8. Status yang Digunakan

| Entitas | Status |
|---|---|
| Peminjaman | Diajukan, Diterima, Ditolak, Diserahkan, Dikembalikan, Dibatalkan |
| Unit Barang | Tersedia, Dipinjam, Dalam Perawatan, Diarsipkan |
| Laporan Kerusakan | Dilaporkan, Dikonfirmasi |

## 9. Aturan Bisnis

1. Unit berstatus **Dalam Perawatan** atau **Diarsipkan** tidak dapat dipinjam.
2. Pengajuan hanya bisa dibatalkan sebelum status **Diserahkan**.
3. Penolakan peminjaman wajib disertai alasan.
4. Pengembalian barang wajib melampirkan foto kondisi unit.
5. Setiap lokasi harus terhubung ke tepat satu department.
6. Setiap peminjaman harus tercatat atas nama user agar penanggung jawab dapat ditelusuri.
7. Admin tidak dapat mengakses data department lain.

## 10. Di Luar Scope

- Pengembangan backend/API (sudah tersedia).
- Fitur lain yang tidak disebutkan di dokumen ini.

## 11. Asumsi & Hal yang Perlu Dikonfirmasi

- Istilah **jurusan** dan **department** dianggap sama; di dokumen ini digunakan **department**.
- Nama status di atas adalah usulan; sesuaikan dengan nilai yang dikembalikan API.
- Admin dapat mengubah status unit hanya melalui alur laporan kerusakan.
- Detail endpoint, format request/response, dan skema autentikasi mengikuti dokumentasi API yang ada.
- Format file import/export (CSV/XLSX) mengikuti kontrak API.