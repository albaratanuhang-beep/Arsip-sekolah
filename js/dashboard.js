/**
 * DASHBOARD MODULE
 * Handles dashboard initialization and data display
 */

let currentUser = null;

/**
 * Initialize dashboard
 */
async function initDashboard() {
    // Check authentication
    currentUser = await checkAuth();
    if (!currentUser) return;

    // Display user info
    displayUserInfo();

    // Load statistics
    await loadDashboardStats();

    // Load recent activities
    await loadRecentActivities();

    // Initialize chart
    await initMonthlyChart();

    // Setup navigation
    setupNavigation();
}

/**
 * Display user information in sidebar
 */
function displayUserInfo() {
    const userNameEl = document.getElementById('userName');
    const userRoleEl = document.getElementById('userRole');
    const userAvatarEl = document.getElementById('userAvatar');

    if (userNameEl) userNameEl.textContent = currentUser.profile.nama;
    if (userRoleEl) userRoleEl.textContent = getRoleDisplayName(currentUser.profile.role);
    if (userAvatarEl) userAvatarEl.textContent = getInitials(currentUser.profile.nama);

    // Hide admin-only menu items if not admin
    if (currentUser.profile.role !== 'admin_arsiparis') {
        const adminMenuItems = document.querySelectorAll('.admin-only');
        adminMenuItems.forEach(item => item.style.display = 'none');
    }
}

/**
 * Load dashboard statistics
 */
async function loadDashboardStats() {
    try {
        const result = await getDashboardStats();

        if (result.success) {
            const stats = result.data;

            // Update stat cards
            document.getElementById('totalSuratMasuk').textContent = stats.totalSuratMasuk;
            document.getElementById('totalSuratKeluar').textContent = stats.totalSuratKeluar;
            document.getElementById('totalDokumen').textContent = stats.totalDokumen;
        } else {
            showError('Gagal memuat statistik');
        }
    } catch (error) {
        handleError(error, 'loadDashboardStats');
    }
}

/**
 * Load recent activities
 */
async function loadRecentActivities() {
    try {
        const result = await getRecentActivities(5);

        if (result.success) {
            const activities = result.data;
            const container = document.getElementById('activityList');

            if (!container) return;

            if (activities.length === 0) {
                container.innerHTML = '<p class="text-center" style="color: var(--gray);">Belum ada aktivitas</p>';
                return;
            }

            container.innerHTML = activities.map(activity => `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="activity-details">
                        <h4>${activity.profiles?.nama || 'User'}</h4>
                        <p>${activity.aktivitas}</p>
                        <small>${getRelativeTime(activity.waktu)}</small>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        handleError(error, 'loadRecentActivities');
    }
}

/**
 * Setup navigation highlighting
 */
function setupNavigation() {
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.sidebar-menu a');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });
}

/**
 * Logout handler
 */
async function handleLogout() {
    if (confirmDialog('Apakah Anda yakin ingin keluar?')) {
        await logout();
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initDashboard);

console.log('✅ Dashboard module loaded');
