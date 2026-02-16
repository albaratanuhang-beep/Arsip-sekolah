/**
 * SURAT MASUK MODULE
 * Handles incoming mail CRUD operations and display
 */

let currentUser = null;
let suratMasukData = [];
let currentFilter = {};

// Init
document.addEventListener('DOMContentLoaded', async () => {
    currentUser = await checkAuth();
    if (!currentUser) return;

    displayUserInfo();
    setupNavigation();
    await loadSuratMasuk();
    setupEventListeners();
});

// Load data
async function loadSuratMasuk(filters = {}) {
    currentFilter = filters;
    const result = await getSuratMasuk(filters);

    if (result.success) {
        suratMasukData = result.data;
        renderTable();
    } else {
        showError('Gagal memuat data');
    }
}

// Render table
function renderTable() {
    const tbody = document.getElementById('suratMasukTable');

    if (suratMasukData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">Tidak ada data</td></tr>';
        return;
    }

    tbody.innerHTML = suratMasukData.map(item => `
        <tr>
            <td>${item.nomor_surat}</td>
            <td>${formatDate(item.tanggal_surat)}</td>
            <td>${formatDate(item.tanggal_terima)}</td>
            <td>${sanitizeInput(item.pengirim)}</td>
            <td>${truncateText(sanitizeInput(item.perihal), 50)}</td>
            <td><span class="badge badge-${getStatusBadge(item.status)}">${item.status}</span></td>
            <td class="table-actions">
                <button class="btn btn-sm btn-primary" onclick="viewDetail('${item.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                ${canEdit() ? `
                    <button class="btn btn-sm btn-secondary" onclick="editItem('${item.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteItem('${item.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : ''}
            </td>
        </tr>
    `).join('');
}

// View detail
function viewDetail(id) {
    const item = suratMasukData.find(s => s.id === id);
    if (!item) return;

    document.getElementById('detailNomor').textContent = item.nomor_surat;
    document.getElementById('detailTanggal').textContent = formatDate(item.tanggal_surat);
    document.getElementById('detailTerima').textContent = formatDate(item.tanggal_terima);
    document.getElementById('detailPengirim').textContent = item.pengirim;
    document.getElementById('detailKategori').textContent = item.kategori;
    document.getElementById('detailPerihal').textContent = item.perihal;
    document.getElementById('detailStatus').innerHTML = `<span class="badge badge-${getStatusBadge(item.status)}">${item.status}</span>`;

    const fileLink = document.getElementById('detailFile');
    if (item.file_url) {
        fileLink.innerHTML = `<a href="${item.file_url}" target="_blank" class="btn btn-sm btn-primary">Lihat File</a>`;
    } else {
        fileLink.textContent = 'Tidak ada file';
    }

    openModal('detailModal');
}

// Edit item
function editItem(id) {
    const item = suratMasukData.find(s => s.id === id);
    if (!item) return;

    document.getElementById('editId').value = item.id;
    document.getElementById('editNomor').value = item.nomor_surat;
    document.getElementById('editTanggal').value = formatDateISO(item.tanggal_surat);
    document.getElementById('editTerima').value = formatDateISO(item.tanggal_terima);
    document.getElementById('editPengirim').value = item.pengirim;
    document.getElementById('editKategori').value = item.kategori;
    document.getElementById('editPerihal').value = item.perihal;
    document.getElementById('editStatus').value = item.status;
    document.getElementById('editFile').value = item.file_url || '';

    openModal('formModal');
}

// Delete item
async function deleteItem(id) {
    if (!confirmDialog('Apakah Anda yakin ingin menghapus data ini?')) return;

    const result = await deleteSuratMasuk(id);
    if (result.success) {
        showSuccess('Data berhasil dihapus');
        await loadSuratMasuk(currentFilter);
    } else {
        showError(result.error);
    }
}

// Save form
async function saveForm() {
    const id = document.getElementById('editId').value;
    const formData = {
        nomor_surat: document.getElementById('editNomor').value,
        tanggal_surat: document.getElementById('editTanggal').value,
        tanggal_terima: document.getElementById('editTerima').value,
        pengirim: document.getElementById('editPengirim').value,
        kategori: document.getElementById('editKategori').value,
        perihal: document.getElementById('editPerihal').value,
        status: document.getElementById('editStatus').value,
        file_url: document.getElementById('editFile').value || null
    };

    const result = id
        ? await updateSuratMasuk(id, formData)
        : await createSuratMasuk(formData);

    if (result.success) {
        showSuccess('Data berhasil disimpan');
        closeModal('formModal');
        await loadSuratMasuk(currentFilter);
    } else {
        showError(result.error);
    }
}

// Setup listeners
function setupEventListeners() {
    document.getElementById('searchInput').addEventListener('input', debounce((e) => {
        loadSuratMasuk({ ...currentFilter, search: e.target.value });
    }, 300));

    document.getElementById('filterStatus').addEventListener('change', (e) => {
        loadSuratMasuk({ ...currentFilter, status: e.target.value || null });
    });
}

// Helpers
function getStatusBadge(status) {
    const badges = { 'baru': 'primary', 'diproses': 'warning', 'arsip': 'success' };
    return badges[status] || 'secondary';
}

function canEdit() {
    return ['admin_arsiparis', 'operator_tu'].includes(currentUser?.profile?.role);
}

function displayUserInfo() {
    document.getElementById('userName').textContent = currentUser.profile.nama;
    document.getElementById('userRole').textContent = getRoleDisplayName(currentUser.profile.role);
    document.getElementById('userAvatar').textContent = getInitials(currentUser.profile.nama);

    if (!canEdit()) {
        document.getElementById('addBtn').style.display = 'none';
    }

    if (currentUser.profile.role !== 'admin_arsiparis') {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    }
}

function setupNavigation() {
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        if (link.getAttribute('href') === 'surat-masuk.html') {
            link.classList.add('active');
        }
    });
}

console.log('✅ Surat Masuk module loaded');
