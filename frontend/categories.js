let categories = [];
let editingCategoryId = null;

const categoryList = document.getElementById('category-list');
const categoryDialog = document.getElementById('category-dialog');
const categoryForm = document.getElementById('category-form');
const categoryDialogTitle = document.getElementById('category-dialog-title');
const categoryName = document.getElementById('category-name');
const categoryType = document.getElementById('category-type');
const categoryTypeFilter = document.getElementById('category-type-filter');
const saveCategoryButton = document.getElementById('save-category-button');

function getCategoryTypeName(type) {
    return type === 'income' ? 'Pemasukan' : 'Pengeluaran';
}

async function loadCategories() {
    categoryList.replaceChildren();

    const loadingRow = document.createElement('tr');
    const loadingCell = document.createElement('td');

    loadingCell.colSpan = 3;
    loadingCell.className = 'empty-cell';
    loadingCell.textContent = 'Memuat kategori...';

    loadingRow.appendChild(loadingCell);
    categoryList.appendChild(loadingRow);

    try {
        const result = await callApi('/api/categories/read.php');

        if (!result.success) {
            throw new Error(result.message || 'Gagal mengambil kategori');
        }

        categories = result.data || [];
        renderCategories();

    } catch (error) {
        categoryList.replaceChildren();

        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 3;
        cell.className = 'empty-cell';
        cell.textContent = error.message;

        row.appendChild(cell);
        categoryList.appendChild(row);

        showToast(error.message, 'error');
    }
}

function renderCategories() {
    const filter = categoryTypeFilter.value;

    const filteredCategories = categories.filter(category =>
        !filter || category.type === filter
    );

    if (filteredCategories.length === 0) {
        categoryList.innerHTML =
            '<tr><td colspan="3" class="empty-cell">Belum ada kategori.</td></tr>';
        return;
    }

    categoryList.replaceChildren();

    filteredCategories.forEach(category => {
        const row = document.createElement('tr');

        const nameCell = document.createElement('td');
        nameCell.textContent = category.name;

        const typeCell = document.createElement('td');

        const typeBadge = document.createElement('span');
        typeBadge.className = category.type === 'income'
            ? 'type-badge income-badge'
            : 'type-badge expense-badge';

        typeBadge.textContent = getCategoryTypeName(category.type);
        typeCell.appendChild(typeBadge);

        const actionCell = document.createElement('td');
        actionCell.className = 'feature-actions';

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'text-button';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => openEditCategory(category));

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'text-button delete-text-button';
        deleteButton.textContent = 'Hapus';
        deleteButton.addEventListener('click', () => deleteCategory(category.id));

        actionCell.append(editButton, deleteButton);
        row.append(nameCell, typeCell, actionCell);

        categoryList.appendChild(row);
    });
}

function openAddCategory() {
    editingCategoryId = null;

    categoryDialogTitle.textContent = 'Tambah Kategori';
    categoryForm.reset();
    categoryType.value = 'expense';

    categoryDialog.classList.add('show');
    categoryName.focus();
}

function openEditCategory(category) {
    editingCategoryId = category.id;

    categoryDialogTitle.textContent = 'Ubah Kategori';
    categoryName.value = category.name;
    categoryType.value = category.type;

    categoryDialog.classList.add('show');
    categoryName.focus();
}

function closeCategoryDialog() {
    categoryDialog.classList.remove('show');
    categoryForm.reset();
    editingCategoryId = null;
}

async function saveCategory(event) {
    event.preventDefault();

    const data = {
        name: categoryName.value.trim(),
        type: categoryType.value
    };

    if (!data.name) {
        showToast('Nama kategori wajib diisi', 'error');
        return;
    }

    saveCategoryButton.disabled = true;
    saveCategoryButton.textContent = 'Menyimpan...';

    try {
        const path = editingCategoryId
            ? `/api/categories/update.php?id=${editingCategoryId}`
            : '/api/categories/create.php';

        const method = editingCategoryId ? 'PUT' : 'POST';

        const result = await callApi(path, method, data);

        if (!result.success) {
            throw new Error(result.message || 'Kategori gagal disimpan');
        }

        showToast(result.message || 'Kategori berhasil disimpan', 'success');

        closeCategoryDialog();
        await loadCategories();

    } catch (error) {
        showToast(error.message, 'error');

    } finally {
        saveCategoryButton.disabled = false;
        saveCategoryButton.textContent = 'Simpan';
    }
}

async function deleteCategory(id) {
    const category = categories.find(item => Number(item.id) === Number(id));

    if (!confirm(`Yakin ingin menghapus kategori "${category ? category.name : ''}"?`)) {
        return;
    }

    try {
        const result = await callApi(
            `/api/categories/delete.php?id=${id}`,
            'DELETE'
        );

        if (!result.success) {
            throw new Error(result.message || 'Kategori gagal dihapus');
        }

        showToast(result.message || 'Kategori berhasil dihapus', 'success');
        await loadCategories();

    } catch (error) {
        showToast(error.message, 'error');
    }
}

document.getElementById('add-category-button')
    .addEventListener('click', openAddCategory);

document.getElementById('close-category-dialog')
    .addEventListener('click', closeCategoryDialog);

document.getElementById('cancel-category-button')
    .addEventListener('click', closeCategoryDialog);

categoryForm.addEventListener('submit', saveCategory);
categoryTypeFilter.addEventListener('change', renderCategories);

categoryDialog.addEventListener('click', event => {
    if (event.target === categoryDialog) {
        closeCategoryDialog();
    }
});

document.addEventListener('DOMContentLoaded', () => {
    if (typeof requireLogin === 'function') requireLogin();

    loadCategories();
});
