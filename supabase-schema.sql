-- ============================================================================
-- SCHOOL ARCHIVE SYSTEM - SUPABASE DATABASE SCHEMA
-- ============================================================================
-- This schema includes:
-- 1. Tables for profiles, incoming mail, outgoing mail, documents, and activity logs
-- 2. Row Level Security (RLS) policies for role-based access
-- 3. Triggers for automatic profile creation
-- 4. Storage bucket configuration
-- ============================================================================

-- ============================================================================
-- 1. ENABLE REQUIRED EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 2. CREATE TABLES
-- ============================================================================

-- Profiles Table (Extended User Information)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nama VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin_arsiparis', 'operator_tu', 'kepala_sekolah', 'guru')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Surat Masuk (Incoming Mail) Table
CREATE TABLE IF NOT EXISTS surat_masuk (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nomor_surat VARCHAR(100) NOT NULL UNIQUE,
    tanggal_surat DATE NOT NULL,
    tanggal_terima DATE NOT NULL,
    pengirim VARCHAR(255) NOT NULL,
    perihal TEXT NOT NULL,
    kategori VARCHAR(100) NOT NULL,
    file_url TEXT,
    status VARCHAR(50) DEFAULT 'baru' CHECK (status IN ('baru', 'diproses', 'arsip')),
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Surat Keluar (Outgoing Mail) Table
CREATE TABLE IF NOT EXISTS surat_keluar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nomor_surat VARCHAR(100) NOT NULL UNIQUE,
    tanggal_surat DATE NOT NULL,
    tujuan VARCHAR(255) NOT NULL,
    perihal TEXT NOT NULL,
    kategori VARCHAR(100) NOT NULL,
    file_url TEXT,
    penandatangan VARCHAR(255),
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Dokumen (General Documents) Table
CREATE TABLE IF NOT EXISTS dokumen (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama_dokumen VARCHAR(255) NOT NULL,
    jenis VARCHAR(100) NOT NULL CHECK (jenis IN ('SK', 'laporan', 'ijazah', 'sertifikat', 'lainnya')),
    tahun INTEGER NOT NULL,
    deskripsi TEXT,
    file_url TEXT NOT NULL,
    tag VARCHAR(255),
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Aktivitas Log Table
CREATE TABLE IF NOT EXISTS aktivitas_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    aktivitas TEXT NOT NULL,
    waktu TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 3. CREATE INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX idx_surat_masuk_nomor ON surat_masuk(nomor_surat);
CREATE INDEX idx_surat_masuk_tanggal ON surat_masuk(tanggal_surat);
CREATE INDEX idx_surat_masuk_status ON surat_masuk(status);
CREATE INDEX idx_surat_keluar_nomor ON surat_keluar(nomor_surat);
CREATE INDEX idx_surat_keluar_tanggal ON surat_keluar(tanggal_surat);
CREATE INDEX idx_dokumen_jenis ON dokumen(jenis);
CREATE INDEX idx_dokumen_tahun ON dokumen(tahun);
CREATE INDEX idx_aktivitas_log_user ON aktivitas_log(user_id);
CREATE INDEX idx_aktivitas_log_waktu ON aktivitas_log(waktu);

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE surat_masuk ENABLE ROW LEVEL SECURITY;
ALTER TABLE surat_keluar ENABLE ROW LEVEL SECURITY;
ALTER TABLE dokumen ENABLE ROW LEVEL SECURITY;
ALTER TABLE aktivitas_log ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PROFILES TABLE POLICIES
-- ============================================================================

-- Allow users to read their own profile
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- Admin can view all profiles
CREATE POLICY "Admin can view all profiles"
    ON profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin_arsiparis'
        )
    );

-- Admin can insert new profiles
CREATE POLICY "Admin can insert profiles"
    ON profiles FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin_arsiparis'
        )
    );

-- Admin can update all profiles
CREATE POLICY "Admin can update all profiles"
    ON profiles FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin_arsiparis'
        )
    );

-- Admin can delete profiles
CREATE POLICY "Admin can delete profiles"
    ON profiles FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin_arsiparis'
        )
    );

-- ============================================================================
-- SURAT MASUK TABLE POLICIES
-- ============================================================================

-- All authenticated users can view incoming mail
CREATE POLICY "Authenticated users can view surat masuk"
    ON surat_masuk FOR SELECT
    USING (auth.uid() IS NOT NULL);

-- Admin and Operator TU can insert
CREATE POLICY "Admin and Operator can insert surat masuk"
    ON surat_masuk FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('admin_arsiparis', 'operator_tu')
        )
    );

-- Admin and Operator TU can update
CREATE POLICY "Admin and Operator can update surat masuk"
    ON surat_masuk FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('admin_arsiparis', 'operator_tu')
        )
    );

-- Admin can delete
CREATE POLICY "Admin can delete surat masuk"
    ON surat_masuk FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin_arsiparis'
        )
    );

-- ============================================================================
-- SURAT KELUAR TABLE POLICIES
-- ============================================================================

-- All authenticated users can view outgoing mail
CREATE POLICY "Authenticated users can view surat keluar"
    ON surat_keluar FOR SELECT
    USING (auth.uid() IS NOT NULL);

-- Admin and Operator TU can insert
CREATE POLICY "Admin and Operator can insert surat keluar"
    ON surat_keluar FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('admin_arsiparis', 'operator_tu')
        )
    );

-- Admin and Operator TU can update
CREATE POLICY "Admin and Operator can update surat keluar"
    ON surat_keluar FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('admin_arsiparis', 'operator_tu')
        )
    );

-- Admin can delete
CREATE POLICY "Admin can delete surat keluar"
    ON surat_keluar FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin_arsiparis'
        )
    );

-- ============================================================================
-- DOKUMEN TABLE POLICIES
-- ============================================================================

-- All authenticated users can view documents
CREATE POLICY "Authenticated users can view dokumen"
    ON dokumen FOR SELECT
    USING (auth.uid() IS NOT NULL);

-- Admin and Operator TU can insert
CREATE POLICY "Admin and Operator can insert dokumen"
    ON dokumen FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('admin_arsiparis', 'operator_tu')
        )
    );

-- Admin and Operator TU can update
CREATE POLICY "Admin and Operator can update dokumen"
    ON dokumen FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('admin_arsiparis', 'operator_tu')
        )
    );

-- Admin can delete
CREATE POLICY "Admin can delete dokumen"
    ON dokumen FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin_arsiparis'
        )
    );

-- ============================================================================
-- AKTIVITAS LOG TABLE POLICIES
-- ============================================================================

-- Users can view their own activity
CREATE POLICY "Users can view own activity"
    ON aktivitas_log FOR SELECT
    USING (auth.uid() = user_id);

-- Admin can view all activity
CREATE POLICY "Admin can view all activity"
    ON aktivitas_log FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin_arsiparis'
        )
    );

-- All authenticated users can insert activity logs
CREATE POLICY "Authenticated users can insert activity"
    ON aktivitas_log FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 5. FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, nama, email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'nama', 'New User'),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'role', 'guru')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER set_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_surat_masuk_updated_at
    BEFORE UPDATE ON surat_masuk
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_surat_keluar_updated_at
    BEFORE UPDATE ON surat_keluar
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_dokumen_updated_at
    BEFORE UPDATE ON dokumen
    FOR EACH ROW
    EXECUTE FUNCTION handle_updated_at();

-- ============================================================================
-- 6. STORAGE BUCKET SETUP
-- ============================================================================
-- Note: Storage buckets must be created via Supabase Dashboard or API
-- Bucket name: 'arsip-files'
-- Public access: false (files accessed via authenticated URLs)
-- File size limit: 10MB
-- Allowed MIME types: application/pdf, image/jpeg, image/png, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document

-- Storage policy for authenticated users to upload
-- Run this after creating the bucket:
/*
CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'arsip-files' AND
    auth.uid() IS NOT NULL
);

CREATE POLICY "Authenticated users can view files"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'arsip-files' AND
    auth.uid() IS NOT NULL
);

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
*/

-- ============================================================================
-- 7. SAMPLE DATA (OPTIONAL - FOR TESTING)
-- ============================================================================

-- Insert sample admin user (you'll need to create this user in Supabase Auth first)
-- Then update the profile with admin role
/*
UPDATE profiles
SET role = 'admin_arsiparis'
WHERE email = 'admin@sekolah.com';
*/

-- ============================================================================
-- SETUP COMPLETE
-- ============================================================================
-- Next steps:
-- 1. Create a user in Supabase Authentication Dashboard
-- 2. Set their role to 'admin_arsiparis' in the profiles table
-- 3. Create storage bucket 'arsip-files' in Supabase Storage
-- 4. Apply storage policies (commented above)
-- 5. Configure your application with Supabase URL and anon key
-- ============================================================================
