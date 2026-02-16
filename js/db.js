/**
 * DATABASE OPERATIONS MODULE
 * Handles all database CRUD operations for the application
 */

// ============================================================================
// SURAT MASUK (INCOMING MAIL) OPERATIONS
// ============================================================================

/**
 * Get all incoming mail with optional filters
 */
async function getSuratMasuk(filters = {}) {
    try {
        let query = supabase
            .from('surat_masuk')
            .select('*')
            .order('created_at', { ascending: false });

        // Apply filters
        if (filters.search) {
            query = query.or(`nomor_surat.ilike.%${filters.search}%,perihal.ilike.%${filters.search}%,pengirim.ilike.%${filters.search}%`);
        }
        if (filters.status) {
            query = query.eq('status', filters.status);
        }
        if (filters.kategori) {
            query = query.eq('kategori', filters.kategori);
        }
        if (filters.startDate) {
            query = query.gte('tanggal_surat', filters.startDate);
        }
        if (filters.endDate) {
            query = query.lte('tanggal_surat', filters.endDate);
        }

        const { data, error } = await query;

        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Get surat masuk error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get single incoming mail by ID
 */
async function getSuratMasukById(id) {
    try {
        const { data, error } = await supabase
            .from('surat_masuk')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Get surat masuk by ID error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Create new incoming mail
 */
async function createSuratMasuk(suratData) {
    try {
        const user = await getCurrentUser();

        const { data, error } = await supabase
            .from('surat_masuk')
            .insert([{
                ...suratData,
                created_by: user.id
            }])
            .select()
            .single();

        if (error) throw error;

        await logUserActivity(`Menambah surat masuk: ${suratData.nomor_surat}`);
        return { success: true, data };
    } catch (error) {
        console.error('Create surat masuk error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Update incoming mail
 */
async function updateSuratMasuk(id, suratData) {
    try {
        const { data, error } = await supabase
            .from('surat_masuk')
            .update(suratData)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        await logUserActivity(`Mengubah surat masuk: ${suratData.nomor_surat || id}`);
        return { success: true, data };
    } catch (error) {
        console.error('Update surat masuk error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Delete incoming mail
 */
async function deleteSuratMasuk(id) {
    try {
        const { error } = await supabase
            .from('surat_masuk')
            .delete()
            .eq('id', id);

        if (error) throw error;

        await logUserActivity(`Menghapus surat masuk: ${id}`);
        return { success: true };
    } catch (error) {
        console.error('Delete surat masuk error:', error);
        return { success: false, error: error.message };
    }
}

// ============================================================================
// SURAT KELUAR (OUTGOING MAIL) OPERATIONS
// ============================================================================

/**
 * Get all outgoing mail with optional filters
 */
async function getSuratKeluar(filters = {}) {
    try {
        let query = supabase
            .from('surat_keluar')
            .select('*')
            .order('created_at', { ascending: false });

        // Apply filters
        if (filters.search) {
            query = query.or(`nomor_surat.ilike.%${filters.search}%,perihal.ilike.%${filters.search}%,tujuan.ilike.%${filters.search}%`);
        }
        if (filters.kategori) {
            query = query.eq('kategori', filters.kategori);
        }
        if (filters.startDate) {
            query = query.gte('tanggal_surat', filters.startDate);
        }
        if (filters.endDate) {
            query = query.lte('tanggal_surat', filters.endDate);
        }

        const { data, error } = await query;

        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Get surat keluar error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Create new outgoing mail
 */
async function createSuratKeluar(suratData) {
    try {
        const user = await getCurrentUser();

        const { data, error } = await supabase
            .from('surat_keluar')
            .insert([{
                ...suratData,
                created_by: user.id
            }])
            .select()
            .single();

        if (error) throw error;

        await logUserActivity(`Menambah surat keluar: ${suratData.nomor_surat}`);
        return { success: true, data };
    } catch (error) {
        console.error('Create surat keluar error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Update outgoing mail
 */
async function updateSuratKeluar(id, suratData) {
    try {
        const { data, error } = await supabase
            .from('surat_keluar')
            .update(suratData)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        await logUserActivity(`Mengubah surat keluar: ${suratData.nomor_surat || id}`);
        return { success: true, data };
    } catch (error) {
        console.error('Update surat keluar error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Delete outgoing mail
 */
async function deleteSuratKeluar(id) {
    try {
        const { error } = await supabase
            .from('surat_keluar')
            .delete()
            .eq('id', id);

        if (error) throw error;

        await logUserActivity(`Menghapus surat keluar: ${id}`);
        return { success: true };
    } catch (error) {
        console.error('Delete surat keluar error:', error);
        return { success: false, error: error.message };
    }
}

// ============================================================================
// DOKUMEN (DOCUMENTS) OPERATIONS
// ============================================================================

/**
 * Get all documents with optional filters
 */
async function getDokumen(filters = {}) {
    try {
        let query = supabase
            .from('dokumen')
            .select('*')
            .order('created_at', { ascending: false });

        // Apply filters
        if (filters.search) {
            query = query.or(`nama_dokumen.ilike.%${filters.search}%,deskripsi.ilike.%${filters.search}%`);
        }
        if (filters.jenis) {
            query = query.eq('jenis', filters.jenis);
        }
        if (filters.tahun) {
            query = query.eq('tahun', filters.tahun);
        }
        if (filters.tag) {
            query = query.ilike('tag', `%${filters.tag}%`);
        }

        const { data, error } = await query;

        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Get dokumen error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Create new document
 */
async function createDokumen(dokumenData) {
    try {
        const user = await getCurrentUser();

        const { data, error } = await supabase
            .from('dokumen')
            .insert([{
                ...dokumenData,
                created_by: user.id
            }])
            .select()
            .single();

        if (error) throw error;

        await logUserActivity(`Menambah dokumen: ${dokumenData.nama_dokumen}`);
        return { success: true, data };
    } catch (error) {
        console.error('Create dokumen error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Update document
 */
async function updateDokumen(id, dokumenData) {
    try {
        const { data, error } = await supabase
            .from('dokumen')
            .update(dokumenData)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        await logUserActivity(`Mengubah dokumen: ${dokumenData.nama_dokumen || id}`);
        return { success: true, data };
    } catch (error) {
        console.error('Update dokumen error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Delete document
 */
async function deleteDokumen(id) {
    try {
        const { error } = await supabase
            .from('dokumen')
            .delete()
            .eq('id', id);

        if (error) throw error;

        await logUserActivity(`Menghapus dokumen: ${id}`);
        return { success: true };
    } catch (error) {
        console.error('Delete dokumen error:', error);
        return { success: false, error: error.message };
    }
}

// ============================================================================
// STATISTICS & DASHBOARD
// ============================================================================

/**
 * Get dashboard statistics
 */
async function getDashboardStats() {
    try {
        // Get counts
        const [suratMasukResult, suratKeluarResult, dokumenResult] = await Promise.all([
            supabase.from('surat_masuk').select('id', { count: 'exact', head: true }),
            supabase.from('surat_keluar').select('id', { count: 'exact', head: true }),
            supabase.from('dokumen').select('id', { count: 'exact', head: true })
        ]);

        return {
            success: true,
            data: {
                totalSuratMasuk: suratMasukResult.count || 0,
                totalSuratKeluar: suratKeluarResult.count || 0,
                totalDokumen: dokumenResult.count || 0
            }
        };
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get monthly archive data for chart
 */
async function getMonthlyStats() {
    try {
        const currentYear = new Date().getFullYear();

        // Get data for current year
        const { data: suratMasuk } = await supabase
            .from('surat_masuk')
            .select('tanggal_surat')
            .gte('tanggal_surat', `${currentYear}-01-01`)
            .lte('tanggal_surat', `${currentYear}-12-31`);

        const { data: suratKeluar } = await supabase
            .from('surat_keluar')
            .select('tanggal_surat')
            .gte('tanggal_surat', `${currentYear}-01-01`)
            .lte('tanggal_surat', `${currentYear}-12-31`);

        // Count by month
        const months = Array(12).fill(0).map(() => ({ masuk: 0, keluar: 0 }));

        suratMasuk?.forEach(item => {
            const month = new Date(item.tanggal_surat).getMonth();
            months[month].masuk++;
        });

        suratKeluar?.forEach(item => {
            const month = new Date(item.tanggal_surat).getMonth();
            months[month].keluar++;
        });

        return { success: true, data: months };
    } catch (error) {
        console.error('Get monthly stats error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get recent activities
 */
async function getRecentActivities(limit = 10) {
    try {
        const { data, error } = await supabase
            .from('aktivitas_log')
            .select(`
                *,
                profiles (nama)
            `)
            .order('waktu', { ascending: false })
            .limit(limit);

        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Get recent activities error:', error);
        return { success: false, error: error.message };
    }
}

// ============================================================================
// USER MANAGEMENT
// ============================================================================

/**
 * Get all users (Admin only)
 */
async function getAllUsers() {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('Get all users error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Update user role (Admin only)
 */
async function updateUserRole(userId, role) {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .update({ role })
            .eq('id', userId)
            .select()
            .single();

        if (error) throw error;

        await logUserActivity(`Mengubah role user: ${userId} menjadi ${role}`);
        return { success: true, data };
    } catch (error) {
        console.error('Update user role error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Delete user (Admin only)
 */
async function deleteUser(userId) {
    try {
        // Note: Deleting from profiles will cascade delete the auth user
        const { error } = await supabase
            .from('profiles')
            .delete()
            .eq('id', userId);

        if (error) throw error;

        await logUserActivity(`Menghapus user: ${userId}`);
        return { success: true };
    } catch (error) {
        console.error('Delete user error:', error);
        return { success: false, error: error.message };
    }
}

console.log('✅ Database module loaded');
