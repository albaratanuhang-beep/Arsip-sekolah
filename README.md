# Sistem Arsip Sekolah

Aplikasi web untuk mengelola arsip surat dan dokumen sekolah berbasis Supabase.

## 🚀 Fitur Utama

- ✅ **Autentikasi & Otorisasi** - Login dengan role-based access (Admin, Operator TU, Kepala Sekolah, Guru)
- ✅ **Surat Masuk** - CRUD surat masuk dengan status tracking
- ✅ **Surat Keluar** - Manajemen surat keluar
- ✅ **Arsip Dokumen** - Penyimpanan dokumen umum dengan kategori  
- ✅ **Dashboard** - Statistik dan grafik bulanan
- ✅ **Pencarian & Filter** - Filter berdasarkan tanggal, kategori, status
- ✅ **Manajemen User** - Tambah, edit, hapus user (Admin only)
- ✅ **Laporan** - Export ke PDF dan Excel
- ✅ **Responsive Design** - Mobile-friendly interface

## 📋 Persyaratan

- Browser modern (Chrome, Firefox, Edge, Safari)
- Akun Supabase (gratis)
- Web server lokal (opsional untuk development)

## ⚙️ Setup & Instalasi

### 1. Clone/Download Project

```bash
cd c:\Users\syahr\Desktop\Arsip
```

### 2. Setup Supabase

#### A. Buat Akun Supabase
1. Kunjungi [supabase.com](https://supabase.com)
2. Klik "Start your project" dan sign up
3. Buat project baru

#### B. Setup Database
1. Di dashboard Supabase, buka **SQL Editor**
2. Buka file `supabase-schema.sql`
3. Copy semua isi file dan paste ke SQL Editor
4. Klik "Run" untuk mengeksekusi

#### C. Setup Storage
1. Buka menu **Storage** di dashboard Supabase
2. Klik "New bucket"
3. Nama bucket: `arsip-files`
4. Set sebagai **Private**
5. Buka bucket, klik **Policies** 
6. Copy dan jalankan storage policies dari `supabase-schema.sql` (bagian Storage)

#### D. Dapatkan API Keys
1. Buka **Project Settings** > **API**
2. Copy:
   - **Project URL**
   - **anon/public key**

### 3. Konfigurasi Aplikasi

1. Buka file `js/config.js`
2. Ganti placeholder dengan credentials Supabase Anda:

```javascript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

### 4. Buat User Admin Pertama

1. Di dashboard Supabase, buka **Authentication** > **Users**
2. Klik "Add user" > "Create new user"
3. Isi:
   - Email: `admin@sekolah.com`
   - Password: `admin123` (ganti setelah login)
   - Email Confirm: ON
4. Klik "Create user"

5. Buka **Table Editor** > tabel `profiles`
6. Cari user yang barusaja dibuat
7. Edit field `role` menjadi: `admin_arsiparis`
8. Klik "Save"

### 5. Jalankan Aplikasi

#### Opsi A: Live Server (VS Code)

1. Install extension "Live Server" di VS Code
2. Klik kanan `index.html`
3. Pilih "Open with Live Server"

#### Opsi B: Python HTTP Server

```bash
# Python 3
python -m http.server 8000

# Buka browser: http://localhost:8000
```

#### Opsi C: Langsung Buka File

Cukup double-click `index.html` untuk membuka di browser

## 👥 Login

Gunakan credentials admin yang sudah dibuat:

- Email: `admin@sekolah.com`
- Password: `admin123`

**PENTING**: Segera ganti password setelah login pertama!

## 📖 Panduan Penggunaan

### Role & Hak Akses

| Role | Dashboard | Surat Masuk | Surat Keluar | Dokumen | Laporan | User Management |
|------|-----------|-------------|--------------|---------|---------|-----------------|
| **Admin Arsiparis** | ✅ | ✅ CRUD | ✅ CRUD | ✅ CRUD | ✅ | ✅ |
| **Operator TU** | ✅ | ✅ CRUD | ✅ CRUD | ✅ CRUD | ✅ | ❌ |
| **Kepala Sekolah** | ✅ | ✅ View | ✅ View | ✅ View | ✅ | ❌ |
| **Guru** | ✅ | ✅ View | ✅ View | ✅ View | ✅ | ❌ |

### Dashboard

- Lihat statistik total arsip
- Grafik arsip bulanan
- Aktivitas terbaru sistem

### Surat Masuk

1. Klik menu **Surat Masuk**
2. Klik **Tambah Surat Masuk** (Admin/Operator)
3. Isi form:
   - Nomor surat
   - Tanggal surat & tanggal diterima
   - Pengirim
   - Perihal
   - Kategori
   - File URL (link Supabase Storage atau URL eksternal)
   - Status (baru/diproses/arsip)
4. Klik **Simpan**

**Upload File ke Supabase Storage:**
1. Buka dashboard Supabase > Storage > bucket `arsip-files`
2. Upload file
3. Klik file, copy **Public URL** atau **Signed URL**
4. Paste URL ke field "File URL" di form

### Surat Keluar

Sama seperti Surat Masuk, dengan field tambahan:
- Tujuan
- Penandatangan

### Dokumen Umum

1. Klik menu **Arsip Dokumen**
2. Tambah dokumen dengan field:
   - Nama dokumen
   - Jenis (SK, Laporan, Ijazah, Sertifikat, dll)
   - Tahun
   - Deskripsi
   - File URL
   - Tag (opsional)

### Laporan

1. Klik menu **Laporan**
2. Pilih jenis laporan (Surat Masuk/Keluar/Dokumen)
3. Pilih rentang tanggal
4. Klik **Export PDF** atau **Export Excel**

### Manajemen User (Admin Only)

1. Klik menu **Manajemen User**
2. Klik **Tambah User**
3. Isi data user dan pilih role
4. User baru akan menerima email konfirmasi dari Supabase

## 🔒 Keamanan

- ✅ Row Level Security (RLS) aktif di semua tabel
- ✅ Role-based access control
- ✅ Session management otomatis
- ✅ HTTPS (via Supabase)
- ✅ Input validation & sanitization

## 🎨 Teknologi

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **Libraries**:
  - Chart.js - Grafik
  - jsPDF - Export PDF (optional)
  - SheetJS - Export Excel (optional)
  - Font Awesome - Icons

## 📁 Struktur Folder

```
Arsip/
├── index.html              # Login page
├── dashboard.html          # Dashboard
├── surat-masuk.html        # Surat Masuk
├── surat-keluar.html       # Surat Keluar
├── dokumen.html            # Dokumen
├── laporan.html            # Laporan
├── users.html              # User Management
├── css/
│   ├── style.css           # Main styles
│   ├── auth.css            # Auth styles
│   └── components.css      # Components
├── js/
│   ├── config.js           # Supabase config ⚙️
│   ├── auth.js             # Authentication
│   ├── db.js               # Database ops
│   ├── utils.js            # Utilities
│   ├── dashboard.js        # Dashboard logic
│   ├── surat-masuk.js      # Incoming mail
│   ├── surat-keluar.js     # Outgoing mail
│   ├── dokumen.js          # Documents
│   ├── users.js            # User management
│   ├── laporan.js          # Reports
│   └── charts.js           # Charts
├── assets/                 # Images/logos
├── supabase-schema.sql     # Database schema
└── README.md               # Dokumentasi
```

## 🐛 Troubleshooting

### Login Gagal

- Pastikan email sudah verified di Supabase Auth
- Cek role di tabel `profiles`
- Periksa console browser untuk error

### Data Tidak Muncul

- Cek RLS policies sudah dijalankan
- Verifikasi user memiliki role yang benar
- Periksa console untuk error Supabase

### File URL Tidak Bisa Diakses

- Pastikan URL valid
- Untuk Supabase Storage, gunakan signed URL jika bucket private
- Cek storage policies

### Supabase Not Configured Error

- Pastikan `js/config.js` sudah diupdate dengan credentials yang benar
- Clear browser cache dan reload

## 📝 Catatan Penting

1. **Backup Database**: Backup regular via Supabase dashboard
2. **Ganti Password Default**: Segera ganti password admin default
3. **HTTPS**: Untuk production, deploy dengan HTTPS
4. **Browser Support**: Gunakan browser modern untuk performa terbaik

## 📞 Support

Untuk bantuan lebih lanjut:
- Dokumentasi Supabase: [supabase.com/docs](https://supabase.com/docs)
- Chart.js Docs: [chartjs.org](https://www.chartjs.org/)

## 📄 Lisensi

Project ini dibuat untuk keperluan edukasi dan internal sekolah.

---

**Dibuat dengan ❤️ untuk Arsiparis Sekolah**
