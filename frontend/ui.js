function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');

    if (!container) {
        alert(message);
        return;
    }

    const toast = document.createElement('div');
    toast.className = type === 'error' ? 'toast error' : 'toast';
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(function () {
        toast.remove();
    }, 3500);
}

function setLoading(button, isLoading, loadingText = 'Memproses...') {
    if (!button) return;

    if (isLoading) {
        button.dataset.originalText = button.textContent;
        button.textContent = loadingText;
        button.disabled = true;
    } else {
        button.textContent = button.dataset.originalText || 'Simpan';
        button.disabled = false;
    }
}

function formatRupiah(number) {
    return 'Rp' + Number(number || 0).toLocaleString('id-ID', {
        maximumFractionDigits: 2
    });
}

function getWalletTypeName(type) {
    if (type === 'cash') return 'Tunai';
    if (type === 'bank') return 'Bank';
    if (type === 'e-wallet') return 'E-wallet';

    return type;
}