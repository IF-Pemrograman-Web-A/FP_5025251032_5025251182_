if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(() => {
                console.log('PENNY Service Worker berhasil didaftarkan');
            })
            .catch(error => {
                console.log('Service Worker gagal:', error);
            });
    });
}