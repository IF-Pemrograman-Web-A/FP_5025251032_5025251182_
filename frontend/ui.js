function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');

    if (!container) {
        alert(message);
        return;
    }

    const toast = document.createElement('div');
    toast.className = 'toast';

    if (type === 'error') {
        toast.classList.add('error');
    } else if (type === 'warning') {
        toast.classList.add('warning');
    } else {
        toast.classList.add('success');
    }

    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-hide');

        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}

function setLoading(button, isLoading, loadingText = 'Memproses...') {
    if (!button) return;

    if (isLoading) {
        if (!button.disabled) {
            button.dataset.originalText = button.textContent;
        }

        button.textContent = loadingText;
        button.disabled = true;
        button.classList.add('is-loading');
    } else {
        button.textContent = button.dataset.originalText || 'Simpan';
        button.disabled = false;
        button.classList.remove('is-loading');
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