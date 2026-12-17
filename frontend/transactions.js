let transactions = [];
let wallets = [];
let categories = [];
let editingTransactionId = null;
let selectedReceiptFile = null;
let previewUrl = null;

const transactionList = document.getElementById('transaction-list');
const transactionDialog = document.getElementById('transaction-dialog');
const transactionForm = document.getElementById('transaction-form');

const transactionType = document.getElementById('transaction-type');
const transactionAmount = document.getElementById('transaction-amount');
const transactionWallet = document.getElementById('transaction-wallet');
const transactionCategory = document.getElementById('transaction-category');
const transactionDate = document.getElementById('transaction-date');
const transactionDescription = document.getElementById('transaction-description');
const transactionReceipt = document.getElementById('transaction-receipt');

const receiptPreviewContainer = document.getElementById('receipt-preview-container');
const receiptPreview = document.getElementById('receipt-preview');
const oldReceiptContainer = document.getElementById('old-receipt-container');
const oldReceiptPreview = document.getElementById('old-receipt-preview');
const removeOldReceipt = document.getElementById('remove-old-receipt');

const saveTransactionButton = document.getElementById('save-transaction-button');

async function loadWalletOptions() {
    const result = await callApi('/api/wallets/read.php');

    if (!result.success) {
        throw new Error(result.message || 'Gagal mengambil dompet');
    }

    wallets = result.data || [];

    const filterWallet = document.getElementById('filter-wallet');

    filterWallet.innerHTML = '<option value="">Semua dompet</option>';
    transactionWallet.innerHTML = '';

    wallets.forEach(wallet => {
        const filterOption = document.createElement('option');
        filterOption.value = wallet.id;
        filterOption.textContent = wallet.name;
        filterWallet.appendChild(filterOption);

        const walletOption = document.createElement('option');
        walletOption.value = wallet.id;
        walletOption.textContent = wallet.name;
        transactionWallet.appendChild(walletOption);
    });
}

async function loadCategoryOptions(type = transactionType.value) {
    const result = await callApi('/api/categories/read.php');

    if (!result.success) {
        throw new Error(result.message || 'Gagal mengambil kategori');
    }

    categories = result.data || [];

    const filteredCategories = categories.filter(category =>
        category.type === type
    );

    transactionCategory.innerHTML = '';

    if (filteredCategories.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'Belum ada kategori untuk jenis ini';
        transactionCategory.appendChild(option);
        return;
    }

    filteredCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        transactionCategory.appendChild(option);
    });
}

async function loadTransactions() {
    transactionList.replaceChildren();

    const loadingRow = document.createElement('tr');
    const loadingCell = document.createElement('td');

    loadingCell.colSpan = 8;
    loadingCell.className = 'empty-cell';
    loadingCell.textContent = 'Memuat transaksi...';

    loadingRow.appendChild(loadingCell);
    transactionList.appendChild(loadingRow);

    const params = new URLSearchParams();

    const walletId = document.getElementById('filter-wallet').value;
    const startDate = document.getElementById('filter-start-date').value;
    const endDate = document.getElementById('filter-end-date').value;

    if (walletId) params.append('wallet_id', walletId);
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);

    try {
        const query = params.toString();

        const result = await callApi(
            '/api/transactions/read.php' + (query ? '?' + query : '')
        );

        if (!result.success) {
            throw new Error(result.message || 'Gagal mengambil transaksi');
        }

        transactions = result.data || [];
        renderTransactions();

    } catch (error) {
        transactionList.replaceChildren();

        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 8;
        cell.className = 'empty-cell';
        cell.textContent = error.message;

        row.appendChild(cell);
        transactionList.appendChild(row);

        showToast(error.message, 'error');
    }
}

function renderTransactions() {
    transactionList.replaceChildren();

    if (transactions.length === 0) {
        transactionList.innerHTML =
            '<tr><td colspan="8" class="empty-cell">Belum ada transaksi.</td></tr>';
        return;
    }

    transactions.forEach(transaction => {
        const row = document.createElement('tr');

        const dateCell = document.createElement('td');
        dateCell.textContent = transaction.transaction_date;

        const descriptionCell = document.createElement('td');
        descriptionCell.textContent = transaction.description || '-';

        const categoryCell = document.createElement('td');
        categoryCell.textContent = transaction.category_name || '-';

        const walletCell = document.createElement('td');
        walletCell.textContent = transaction.wallet_name || '-';

        const typeCell = document.createElement('td');
        const badge = document.createElement('span');

        badge.className = transaction.type === 'income'
            ? 'type-badge income-badge'
            : 'type-badge expense-badge';

        badge.textContent = transaction.type === 'income'
            ? 'Pemasukan'
            : 'Pengeluaran';

        typeCell.appendChild(badge);

        const amountCell = document.createElement('td');

        amountCell.className = transaction.type === 'income'
            ? 'income-amount'
            : 'expense-amount';

        amountCell.textContent =
            (transaction.type === 'income' ? '+ ' : '- ') +
            formatRupiah(Number(transaction.amount));

        const receiptCell = document.createElement('td');

        if (transaction.receipt_path) {
            const receiptLink = document.createElement('a');
            receiptLink.href = API_URL + '/' + transaction.receipt_path;
            receiptLink.target = '_blank';
            receiptLink.rel = 'noopener';
            receiptLink.textContent = 'Lihat';

            receiptCell.appendChild(receiptLink);
        } else {
            receiptCell.textContent = '-';
        }

        const actionCell = document.createElement('td');
        actionCell.className = 'feature-actions';

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'text-button';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () =>
            openEditTransaction(transaction)
        );

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'text-button delete-text-button';
        deleteButton.textContent = 'Hapus';
        deleteButton.addEventListener('click', () =>
            deleteTransaction(transaction.id)
        );

        actionCell.append(editButton, deleteButton);

        row.append(
            dateCell,
            descriptionCell,
            categoryCell,
            walletCell,
            typeCell,
            amountCell,
            receiptCell,
            actionCell
        );

        transactionList.appendChild(row);
    });
}

function clearPreviewUrl() {
    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
    }
}

async function openAddTransaction() {
    editingTransactionId = null;
    transactionForm.reset();

    document.getElementById('transaction-dialog-title').textContent =
        'Tambah Transaksi';

    transactionType.value = 'expense';

    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());

    transactionDate.value = now.toISOString().slice(0, 10);

    selectedReceiptFile = null;
    removeOldReceipt.checked = false;

    receiptPreviewContainer.style.display = 'none';
    oldReceiptContainer.style.display = 'none';

    clearPreviewUrl();

    try {
        await loadCategoryOptions('expense');
        transactionDialog.classList.add('show');
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function openEditTransaction(transaction) {
    editingTransactionId = transaction.id;
    transactionForm.reset();

    document.getElementById('transaction-dialog-title').textContent =
        'Ubah Transaksi';

    transactionType.value = transaction.type;
    transactionAmount.value = transaction.amount;
    transactionWallet.value = transaction.wallet_id;
    transactionDate.value = transaction.transaction_date;
    transactionDescription.value = transaction.description || '';

    selectedReceiptFile = null;
    removeOldReceipt.checked = false;

    receiptPreviewContainer.style.display = 'none';
    clearPreviewUrl();

    try {
        await loadCategoryOptions(transaction.type);
        transactionCategory.value = transaction.category_id;

        if (transaction.receipt_path) {
            oldReceiptContainer.style.display = 'block';
            oldReceiptPreview.src = API_URL + '/' + transaction.receipt_path;
        } else {
            oldReceiptContainer.style.display = 'none';
            oldReceiptPreview.removeAttribute('src');
        }

        transactionDialog.classList.add('show');

    } catch (error) {
        showToast(error.message, 'error');
    }
}

function closeTransactionDialog() {
    transactionDialog.classList.remove('show');
    transactionForm.reset();

    editingTransactionId = null;
    selectedReceiptFile = null;

    receiptPreviewContainer.style.display = 'none';
    oldReceiptContainer.style.display = 'none';

    clearPreviewUrl();
}

function previewReceipt(file) {
    clearPreviewUrl();

    if (!file) {
        selectedReceiptFile = null;
        receiptPreviewContainer.style.display = 'none';
        return;
    }

    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
        showToast('Format struk harus JPG, PNG, atau WEBP', 'error');
        transactionReceipt.value = '';
        selectedReceiptFile = null;
        receiptPreviewContainer.style.display = 'none';
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        showToast('Ukuran struk maksimal 2 MB', 'error');
        transactionReceipt.value = '';
        selectedReceiptFile = null;
        receiptPreviewContainer.style.display = 'none';
        return;
    }

    selectedReceiptFile = file;
    previewUrl = URL.createObjectURL(file);

    receiptPreview.src = previewUrl;
    receiptPreviewContainer.style.display = 'block';
}

async function saveTransaction(event) {
    event.preventDefault();

    if (!transactionWallet.value || !transactionCategory.value) {
        showToast('Pilih dompet dan kategori terlebih dahulu', 'error');
        return;
    }

    const formData = new FormData();

    formData.append('wallet_id', transactionWallet.value);
    formData.append('category_id', transactionCategory.value);
    formData.append('type', transactionType.value);
    formData.append('amount', transactionAmount.value);
    formData.append('transaction_date', transactionDate.value);
    formData.append('description', transactionDescription.value.trim());

    if (selectedReceiptFile) {
        formData.append('receipt', selectedReceiptFile);
    }

    if (editingTransactionId && removeOldReceipt.checked) {
        formData.append('remove_receipt', '1');
    }

    saveTransactionButton.disabled = true;
    saveTransactionButton.textContent = 'Menyimpan...';

    try {
        const path = editingTransactionId
            ? `/api/transactions/update.php?id=${editingTransactionId}`
            : '/api/transactions/create.php';

        const result = await callApi(path, 'POST', formData);

        if (!result.success) {
            throw new Error(result.message || 'Transaksi gagal disimpan');
        }

        showToast(result.message || 'Transaksi berhasil disimpan', 'success');

        closeTransactionDialog();
        await loadTransactions();

    } catch (error) {
        showToast(error.message, 'error');

    } finally {
        saveTransactionButton.disabled = false;
        saveTransactionButton.textContent = 'Simpan';
    }
}

async function deleteTransaction(id) {
    if (!confirm('Yakin ingin menghapus transaksi ini?')) {
        return;
    }

    try {
        const result = await callApi(
            `/api/transactions/delete.php?id=${id}`,
            'DELETE'
        );

        if (!result.success) {
            throw new Error(result.message || 'Transaksi gagal dihapus');
        }

        showToast(result.message || 'Transaksi berhasil dihapus', 'success');
        await loadTransactions();

    } catch (error) {
        showToast(error.message, 'error');
    }
}

document.getElementById('add-transaction-button')
    .addEventListener('click', openAddTransaction);

document.getElementById('close-transaction-dialog')
    .addEventListener('click', closeTransactionDialog);

document.getElementById('cancel-transaction-button')
    .addEventListener('click', closeTransactionDialog);

document.getElementById('remove-receipt-button')
    .addEventListener('click', () => {
        selectedReceiptFile = null;
        transactionReceipt.value = '';
        receiptPreviewContainer.style.display = 'none';
        clearPreviewUrl();
    });

transactionReceipt.addEventListener('change', () => {
    previewReceipt(transactionReceipt.files[0]);
});

transactionType.addEventListener('change', async () => {
    try {
        await loadCategoryOptions(transactionType.value);
    } catch (error) {
        showToast(error.message, 'error');
    }
});

transactionForm.addEventListener('submit', saveTransaction);

transactionDialog.addEventListener('click', event => {
    if (event.target === transactionDialog) {
        closeTransactionDialog();
    }
});

document.getElementById('apply-filter-button')
    .addEventListener('click', loadTransactions);

document.getElementById('reset-filter-button')
    .addEventListener('click', () => {
        document.getElementById('filter-wallet').value = '';
        document.getElementById('filter-start-date').value = '';
        document.getElementById('filter-end-date').value = '';

        loadTransactions();
    });

document.addEventListener('DOMContentLoaded', async () => {
    if (typeof requireLogin === 'function') requireLogin();

    try {
        await loadWalletOptions();
        await loadCategoryOptions('expense');
        await loadTransactions();

    } catch (error) {
        showToast(error.message, 'error');
    }
});