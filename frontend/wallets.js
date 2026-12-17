
let wallets = [];

const walletList = document.getElementById('wallet-list');
const walletDialog = document.getElementById('wallet-dialog');
const walletForm = document.getElementById('wallet-form');
const saveWalletButton = document.getElementById('save-wallet-button');

async function loadWallets() {
    walletList.textContent = 'Memuat dompet...';

    try {
        const result = await callApi('/api/wallets/read.php');

        if (!result.success) {
            throw new Error(result.message || 'Gagal mengambil data dompet');
        }

        wallets = result.data || [];
        renderWallets();
    } catch (error) {
        walletList.textContent = error.message;
        showToast(error.message, 'error');
    }
}

function renderWallets() {
    walletList.innerHTML = '';

    const totalBalance = wallets.reduce((total, wallet) => {
        return total + Number(wallet.balance || 0);
    }, 0);

    document.getElementById('total-balance').textContent =
        formatRupiah(totalBalance);

    document.getElementById('wallet-count').textContent =
        wallets.length + ' dompet';

    if (wallets.length === 0) {
        walletList.textContent =
            'Belum ada dompet. Tambahkan dompet pertamamu.';
        return;
    }

    wallets.forEach(wallet => {
        const card = document.createElement('div');
        card.className = 'wallet-card';

        const icon = document.createElement('div');
        icon.className = 'wallet-icon';
        icon.textContent = wallet.type === 'cash' ? '💵' :
            wallet.type === 'bank' ? '🏦' : '📱';

        const type = document.createElement('p');
        type.className = 'wallet-type';
        type.textContent = getWalletTypeName(wallet.type);

        const name = document.createElement('h3');
        name.className = 'wallet-name';
        name.textContent = wallet.name;

        const balanceLabel = document.createElement('p');
        balanceLabel.className = 'wallet-balance-label';
        balanceLabel.textContent = 'Saldo saat ini';

        const balance = document.createElement('p');
        balance.className = 'wallet-balance';
        balance.textContent = formatRupiah(Number(wallet.balance || 0));

        const actions = document.createElement('div');
        actions.className = 'wallet-actions';

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'text-button';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => openEditForm(wallet));

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'text-button delete-text-button';
        deleteButton.textContent = 'Hapus';
        deleteButton.addEventListener('click', () => deleteWallet(wallet.id));

        actions.append(editButton, deleteButton);
        card.append(icon, type, name, balanceLabel, balance, actions);

        walletList.appendChild(card);
    });
}

function openAddForm() {
    walletForm.reset();

    document.getElementById('dialog-title').textContent = 'Tambah Dompet';
    document.getElementById('wallet-id').value = '';
    document.getElementById('initial-balance').value = 0;

    walletDialog.showModal();
}

function openEditForm(wallet) {
    document.getElementById('dialog-title').textContent = 'Ubah Dompet';
    document.getElementById('wallet-id').value = wallet.id;
    document.getElementById('wallet-name').value = wallet.name;
    document.getElementById('wallet-type').value = wallet.type;
    document.getElementById('initial-balance').value =
        wallet.initial_balance || 0;

    walletDialog.showModal();
}

function closeWalletDialog() {
    walletDialog.close();
    walletForm.reset();
}

async function saveWallet(event) {
    event.preventDefault();

    const walletId = document.getElementById('wallet-id').value;

    const data = {
        name: document.getElementById('wallet-name').value.trim(),
        type: document.getElementById('wallet-type').value,
        initial_balance: Number(
            document.getElementById('initial-balance').value
        )
    };

    saveWalletButton.disabled = true;
    saveWalletButton.textContent = 'Menyimpan...';

    try {
        const path = walletId
            ? `/api/wallets/update.php?id=${walletId}`
            : '/api/wallets/create.php';

        const method = walletId ? 'PUT' : 'POST';

        const result = await callApi(path, method, data);

        if (!result.success) {
            throw new Error(result.message || 'Dompet gagal disimpan');
        }

        showToast(result.message || 'Dompet berhasil disimpan', 'success');
        closeWalletDialog();
        await loadWallets();

    } catch (error) {
        showToast(error.message, 'error');

    } finally {
        saveWalletButton.disabled = false;
        saveWalletButton.textContent = 'Save Wallet';
    }
}

async function deleteWallet(id) {
    if (!confirm('Yakin ingin menghapus dompet ini?')) {
        return;
    }

    try {
        const result = await callApi(
            `/api/wallets/delete.php?id=${id}`,
            'DELETE'
        );

        if (!result.success) {
            throw new Error(result.message || 'Dompet gagal dihapus');
        }

        showToast(result.message || 'Dompet berhasil dihapus', 'success');
        await loadWallets();

    } catch (error) {
        showToast(error.message, 'error');
    }
}

document.getElementById('add-wallet-button')
    .addEventListener('click', openAddForm);

document.getElementById('close-dialog')
    .addEventListener('click', closeWalletDialog);

document.getElementById('cancel-wallet-button')
    .addEventListener('click', closeWalletDialog);

walletForm.addEventListener('submit', saveWallet);

document.addEventListener('DOMContentLoaded', () => {
    if (typeof requireLogin === 'function') requireLogin();

    loadWallets();
});