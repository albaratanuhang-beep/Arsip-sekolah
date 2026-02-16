# Panduan Setup Supabase - Sistem Arsip Sekolah

Panduan lengkap untuk mengkonfigurasi Supabase dari awal.

## 📋 Langkah 1: Buat Akun & Project Supabase

### 1.1 Registrasi Akun

1. Buka [supabase.com](https://supabase.com)
2. Klik **"Start your project"**
3. Sign up dengan:
   - GitHub (recommended)
   - Gmail
   - Email & password

### 1.2 Buat Project Baru

1. Setelah login, klik **"New Project"**
2. Pilih **Organization** (atau buat baru)
3. Isi detail project:
   - **Name**: `Arsip Sekolah` (atau nama lain)
   - **Database Password**: Buat password kuat (SIMPAN password ini!)
   - **Region**: Pilih yang terdekat (Southeast Asia - Singapore)
   - **Pricing Plan**: Free (cukup untuk development)
4. Klik **"Create new project"**
5. Tunggu ~2 menit hingga project ready

## 📊 Langkah 2: Setup Database

### 2.1 Jalankan SQL Schema

1. Di dashboard project, klik menu **"SQL Editor"** (sidebar kiri)
2. Klik **"New query"**
3. Buka file `supabase-schema.sql` dari project Anda
4. **Copy semua isi file** (Ctrl+A, Ctrl+C)
5. **Paste** ke SQL Editor (Ctrl+V)
6. Klik **"Run"** atau tekan `Ctrl + Enter`
7. Tunggu hingga selesai (akan muncul "Success" di bagian bawah)

### 2.2 Verifikasi Tabel

1. Klik menu **"Table Editor"** (sidebar kiri)
2. Pastikan tabel berikut ada:
   - ✅ `profiles`
   - ✅ `surat_masuk`
   - ✅ `surat_keluar`
   - ✅ `dokumen`
   - ✅ `aktivitas_log`

### 2.3 Cek Row Level Security (RLS)

1. Klik salah satu tabel (misal: `surat_masuk`)
2. Klik tab **"Policies"** di bagian atas
3. Pastikan ada beberapa policies (contoh):
   - "Authenticated users can view surat masuk"
   - "Admin and Operator can insert surat masuk"
   - dst.

## 🔐 Langkah 3: Setup Authentication

### 3.1 Konfigurasi Auth Settings

1. Klik menu **"Authentication"** > **"Settings"**
2. Scroll ke **"Email Auth"**
3. Pastikan **"Enable Email Signups"** = ON
4. **"Confirm Email"** = OFF (untuk development) atau ON (untuk production)
5. Klik **"Save"**

### 3.2 Buat Admin User Pertama

1. Klik **"Authentication"** > **"Users"**
2. Klik **"Add user"** > **"Create new user"**
3. Isi form:
   ```
   Email: admin@sekolah.com
   Password: admin123
   Auto Confirm User: ON (centang)
   ```
4. Klik **"Create user"**

### 3.3 Set Role Admin

1. Klik menu **"Table Editor"**
2. Pilih tabel **`profiles`**
3. Cari baris dengan email `admin@sekolah.com`
4. Klik baris tersebut untuk edit
5. Ubah field **`role`** menjadi: `admin_arsiparis`
6. Klik **"Save"**

## 💾 Langkah 4: Setup Storage

### 4.1 Buat Storage Bucket

1. Klik menu **"Storage"** (sidebar kiri)
2. Klik **"New bucket"**
3. Isi form:
   ```
   Name: arsip-files
   Public bucket: OFF (non-public)
   File size limit: 10MB
   Allowed MIME types: (kosongkan atau isi: application/pdf,image/*,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document)
   ```
4. Klik **"Create bucket"**

### 4.2 Set Storage Policies

1. Klik bucket **`arsip-files`** yang baru dibuat
2. Klik tab **"Policies"**
3. Klik **"New policy"**

**Policy 1: Upload Files**
```sql
CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'arsip-files' AND
    auth.uid() IS NOT NULL
);
```

**Policy 2: View Files**
```sql
CREATE POLICY "Authenticated users can view files"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'arsip-files' AND
    auth.uid() IS NOT NULL
);
```

**Policy 3: Delete Files (Admin Only)**
```sql
CREATE POLICY "Admin can delete files"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'arsip-files' AND
    EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid()
        AND role = 'admin_arsiparis'
    )
);
```

Jalankan satu per satu di **SQL Editor**.

## 🔑 Langkah 5: Dapatkan API Keys

1. Klik **"Project Settings"** (icon gear di sidebar bawah)
2. Klik **"API"** di menu settings
3. Copy dan simpan:

   **Project URL:**
   ```
   https://xxxxxxxxxxxxxx.supabase.co
   ```

   **anon/public key:**
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSI...
   ```

> ⚠️ **JANGAN SHARE** `service_role` key! Hanya gunakan `anon` key untuk aplikasi frontend.

## ⚙️ Langkah 6: Konfigurasi Aplikasi

1. Buka file `js/config.js` di project Anda
2. Ganti placeholder dengan credentials:

```javascript
const SUPABASE_URL = 'https://xxxxxxxxxxxxxx.supabase.co';  // Ganti dengan URL Anda
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR...';      // Ganti dengan anon key Anda
```

3. **Save file**

## ✅ Langkah 7: Test Koneksi

1. Buka aplikasi di browser: `index.html`
2. Buka **Developer Console** (F12)
3. Lihat console, pastikan ada:
   ```
   ✅ Supabase config loaded
   ✅ Utils loaded
   ✅ Auth module loaded
   ```
4. Login dengan:
   ```
   Email: admin@sekolah.com
   Password: admin123
   ```
5. Jika berhasil, Anda akan diarahkan ke Dashboard

## 🎯 Langkah 8: Tambah User Lain (Opsional)

### Via Aplikasi (Recommended):
1. Login sebagai Admin
2. Klik menu **"Manajemen User"**
3. Klik **"Tambah User"**
4. Isi form dan pilih role
5. User baru akan otomatis dibuat di Supabase

### Via Supabase Dashboard:
1. **Authentication** > **Users** > **Add user**
2. Setelah dibuat, set role di tabel `profiles`

## 🔧 Konfigurasi Tambahan (Opsional)

### Realtime (Live Updates)

Jika ingin data update secara realtime:

1. **Table Editor** > Pilih tabel
2. Klik **"Enable Realtime"**
3. Ulangi untuk semua tabel

### Email Templates

Customize email verification/reset password:

1. **Authentication** > **Email Templates**
2. Edit template sesuai kebutuhan

### Custom Domain (Production)

1. Upgrade ke plan berbayar
2. **Project Settings** > **Custom Domains**

## 📊 Monitoring & Maintenance

### Lihat Database Usage

- **Project Settings** > **Usage**
- Monitor:
  - Database size
  - API requests
  - Storage usage
  - Active users

### Backup Database

1. **Database** > **Backups**
2. Klik **"Create backup"**
3. Atau setup **Auto Backup** (plan Pro)

### Lihat Logs

1. **Logs** > **API Logs** - Lihat semua API requests
2. **Logs** > **Postgres Logs** - Lihat query database

## 🆘 Troubleshooting

### Error: "relation profiles does not exist"

- SQL schema belum dijalankan
- Jalankan ulang `supabase-schema.sql`

### Error: "new row violates RLS policy"

- RLS policies belum di-setup
- Jalankan semua policies di SQL schema

### User tidak bisa login

- Pastikan email confirmed (di Authentication > Users)
- Pastikan user ada di tabel `profiles`
- Pastikan role sudah di-set

### Storage upload gagal

- Pastikan storage policies sudah dibuat
- Cek file size tidak melebihi limit
- Cek MIME type allowed

## 📚 Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Storage Guide](https://supabase.com/docs/guides/storage)
- [Supabase YouTube Channel](https://www.youtube.com/c/supabase)

## ✨ Selesai!

Setup Supabase selesai! Aplikasi siap digunakan.

**Next Steps:**
- Login ke aplikasi
- Tambah data surat masuk/keluar
- Buat user untuk tim Anda
- Setup backup regular

---

💡 **Tip**: Bergabung dengan [Supabase Discord](https://discord.supabase.com) untuk bantuan komunitas!
