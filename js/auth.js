/**
 * AUTHENTICATION MODULE
 * Handles user login, logout, session management, and role-based access
 */

// ============================================================================
// AUTHENTICATION FUNCTIONS
// ============================================================================

/**
 * Login with email and password
 */
async function login(email, password) {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        // Log activity
        await logUserActivity('Login ke sistem');

        return { success: true, user: data.user };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Logout current user
 */
async function logout() {
    try {
        // Log activity before logout
        await logUserActivity('Logout dari sistem');

        const { error } = await supabase.auth.signOut();
        if (error) throw error;

        // Redirect to login page
        window.location.href = 'index.html';
        return { success: true };
    } catch (error) {
        console.error('Logout error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Send password reset email
 */
async function resetPassword(email) {
    try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/reset-password.html`
        });

        if (error) throw error;

        return { success: true, message: 'Email reset password telah dikirim' };
    } catch (error) {
        console.error('Reset password error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Update password
 */
async function updatePassword(newPassword) {
    try {
        const { error } = await supabase.auth.updateUser({
            password: newPassword
        });

        if (error) throw error;

        await logUserActivity('Mengubah password');
        return { success: true, message: 'Password berhasil diubah' };
    } catch (error) {
        console.error('Update password error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get current logged-in user
 */
async function getCurrentUser() {
    try {
        const { data: { user }, error } = await supabase.auth.getUser();

        if (error) throw error;
        if (!user) return null;

        // Get user profile with role
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (profileError) throw profileError;

        return {
            ...user,
            profile
        };
    } catch (error) {
        console.error('Get current user error:', error);
        return null;
    }
}

/**
 * Check if user is authenticated and redirect if not
 */
async function checkAuth() {
    const user = await getCurrentUser();

    if (!user) {
        // Not authenticated, redirect to login
        window.location.href = 'index.html';
        return null;
    }

    return user;
}

/**
 * Check if user has specific role
 */
async function hasRole(requiredRole) {
    const user = await getCurrentUser();

    if (!user || !user.profile) return false;

    if (Array.isArray(requiredRole)) {
        return requiredRole.includes(user.profile.role);
    }

    return user.profile.role === requiredRole;
}

/**
 * Require specific role (redirect to dashboard if not authorized)
 */
async function requireRole(requiredRole) {
    const authorized = await hasRole(requiredRole);

    if (!authorized) {
        showError('Anda tidak memiliki akses ke halaman ini');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
        return false;
    }

    return true;
}

/**
 * Get role display name
 */
function getRoleDisplayName(role) {
    const roleNames = {
        'admin_arsiparis': 'Admin Arsiparis',
        'operator_tu': 'Operator TU',
        'kepala_sekolah': 'Kepala Sekolah',
        'guru': 'Guru'
    };
    return roleNames[role] || role;
}

/**
 * Get role badge class
 */
function getRoleBadgeClass(role) {
    const badgeClasses = {
        'admin_arsiparis': 'badge-danger',
        'operator_tu': 'badge-primary',
        'kepala_sekolah': 'badge-success',
        'guru': 'badge-info'
    };
    return badgeClasses[role] || 'badge-secondary';
}

// ============================================================================
// SESSION MANAGEMENT
// ============================================================================

/**
 * Listen to auth state changes
 */
function onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange((event, session) => {
        callback(event, session);
    });
}

/**
 * Get current session
 */
async function getSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) {
        console.error('Get session error:', error);
        return null;
    }
    return session;
}

// ============================================================================
// USER PROFILE MANAGEMENT
// ============================================================================

/**
 * Update user profile
 */
async function updateProfile(userId, profileData) {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .update(profileData)
            .eq('id', userId)
            .select()
            .single();

        if (error) throw error;

        await logUserActivity(`Mengubah profil`);
        return { success: true, data };
    } catch (error) {
        console.error('Update profile error:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Log user activity
 */
async function logUserActivity(aktivitas) {
    try {
        const user = await getCurrentUser();
        if (!user) return;

        const { error } = await supabase
            .from('aktivitas_log')
            .insert([{
                user_id: user.id,
                aktivitas
            }]);

        if (error) throw error;
    } catch (error) {
        console.error('Log activity error:', error);
    }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

// Check if on login page
const isLoginPage = window.location.pathname.includes('index.html') ||
    window.location.pathname === '/' ||
    window.location.pathname.endsWith('/Arsip/');

// Auto-redirect if already logged in and on login page
if (isLoginPage) {
    getSession().then(session => {
        if (session) {
            window.location.href = 'dashboard.html';
        }
    });
}

console.log('✅ Auth module loaded');
