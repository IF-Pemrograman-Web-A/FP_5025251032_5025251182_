requireLogin();

const walletList = document.getElementById('wallet-list');
const walletDialog = document.getElementById('wallet-dialog');
const walletForm = document.getElementById('wallet-form');
const saveWalletButton = document.getElementById('save-wallet-button');

let walletData = [];

async function loadWallets() {
    walletList.textContent = 'Memuat dompet...';

    const result = await callApi('/api/wallets/read.php');

    if (!result.success) {
        walletList.textContent = '';
        showToast(result.message || 'Gagal memuat dompet', 'error');
        return;
    }

    walletData = Array.isArray(result.data) ? result.data : [];

    renderWallets();
}

function renderWallets() {
    walletList.textContent = '';

    let totalBalance = 0;

    walletData.forEach(function (wallet) {
        totalBalance += Number(wallet.initial_balance || 0);

        const card = document.createElement('article');
        card.className = 'wallet-card';

        const top = document.createElement('div');
        top.className = 'wallet-card-top';

        const icon = document.createElement('div');
        icon.className = 'wallet-icon';
        icon.textContent = wallet.type === 'cash' ? '▣' : (wallet.type === 'bank' ? '▤' : '◈');

        const type = document.createElement('span');
        type.className = 'wallet-type';
        type.textContent = getWalletTypeName(wallet.type);

        top.appendChild(icon);
        top.appendChild(type);

        const name = document.createElement('h3');
        name.className = 'wallet-name';
        name.textContent = wallet.name;

        const balanceLabel = document.createElement('p');
        balanceLabel.className = 'wallet-balance-label';
        balanceLabel.textContent = 'Saldo awal';

        const balance = document.createElement('p');
        balance.className = 'wallet-balance';
        balance.textContent = formatRupiah(wallet.initial_balance);

        const actions = document.createElement('div');
        actions.className = 'wallet-actions';

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'text-button';
        editButton.textContent = 'Edit';

        editButton.addEventListener('click', function () {
            openEditForm(wallet.id);
        });

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'text-button delete';
        deleteButton.textContent = 'Hapus';

        deleteButton.addEventListener('click', function () {
            deleteWallet(wallet.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        card.appendChild(top);
        card.appendChild(name);
        card.appendChild(balanceLabel);
        card.appendChild(balance);
        card.appendChild(actions);

        walletList.appendChild(card);
    });

    document.getElementById('total-balance').textContent = formatRupiah(totalBalance);
    document.getElementById('wallet-count').textContent = walletData.length + ' dompet';

    if (walletData.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = 'Belum ada dompet. Yuk, tambahkan dompet pertamamu!';

        walletList.appendChild(empty);
    }
}

function openAddForm() {
    walletForm.reset();

    document.getElementById('wallet-id').value = '';
    document.getElementById('initial-balance').value = 0;
    document.getElementById('dialog-title').textContent = 'Tambah Dompet';

    saveWalletButton.textContent = 'Simpan Dompet';

    walletDialog.showModal();
}

function openEditForm(walletId) {
    const wallet = walletData.find(function (item) {
        return Number(item.id) === Number(walletId);
    });

    if (!wallet) {
        showToast('Dompet tidak ditemukan', 'error');
        return;
    }

    document.getElementById('wallet-id').value = wallet.id;
    document.getElementById('wallet-name').value = wallet.name;
    document.getElementById('wallet-type').value = wallet.type;
    document.getElementById('initial-balance').value = wallet.initial_balance;

    document.getElementById('dialog-title').textContent = 'Edit Dompet';

    saveWalletButton.textContent = 'Simpan Perubahan';

    walletDialog.showModal();
}

async function saveWallet(event) {
    event.preventDefault();

    const walletId = document.getElementById('wallet-id').value;

    const wallet = {
        name: document.getElementById('wallet-name').value.trim(),
        type: document.getElementById('wallet-type').value,
        initial_balance: document.getElementById('initial-balance').value
    };

    setLoading(saveWalletButton, true, 'Menyimpan...');

    let result;

    if (walletId) {
        result = await callApi(
            '/api/wallets/update.php?id=' + encodeURIComponent(walletId),
            'PUT',
            wallet
        );
    } else {
        result = await callApi('/api/wallets/create.php', 'POST', wallet);
    }

    setLoading(saveWalletButton, false);

    if (!result.success) {
        showToast(result.message || 'Dompet gagal disimpan', 'error');
        return;
    }

    walletDialog.close();

    showToast(result.message || 'Dompet berhasil disimpan');

    await loadWallets();
}

async function deleteWallet(walletId) {
    const wallet = walletData.find(function (item) {
        return Number(item.id) === Number(walletId);
    });

    if (!wallet) return;

    const confirmed = confirm('Yakin ingin menghapus dompet "' + wallet.name + '"?');

    if (!confirmed) return;

    const result = await callApi(
        '/api/wallets/delete.php?id=' + encodeURIComponent(walletId),
        'DELETE'
    );

    if (!result.success) {
        showToast(result.message || 'Dompet gagal dihapus', 'error');
        return;
    }

    showToast(result.message || 'Dompet berhasil dihapus');

    await loadWallets();
}

document.getElementById('add-wallet-button').addEventListener('click', openAddForm);

document.getElementById('cancel-wallet-button').addEventListener('click', function () {
    walletDialog.close();
});

walletForm.addEventListener('submit', saveWallet);

loadWallets();