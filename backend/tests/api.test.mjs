// tests/api.test.mjs
// tes otomatis API Penny
// Cara menjalankan (dari folder backend, XAMPP Apache + MySQL harus menyala):
//   node --test tests/
// Kalau alamat API berbeda:
//   Windows (PowerShell): $env:BASE_URL="http://localhost/FP_5025251032_5025251182_Penny/backend"; node --test tests/
// Tes dijalankan berurutan dan memakai email acak, jadi bisa diulang berkali-kali.

import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.BASE_URL || 'http://localhost/FP_5025251032_5025251182_Penny/backend';

// Data yang dipakai bersama antar tes
const unique = Date.now();
const emailA = `tesA${unique}@mail.test`;
const emailB = `tesB${unique}@mail.test`;
let tokenA = '';
let tokenB = '';
let walletId = 0;
let categoryId = 0;
let transactionId = 0;
let receiptPath = '';

// helper func: panggil API, return {status, json}
async function callApi(path, method = 'GET', body = null, token = '') {
    const headers = {};
    if (token) headers['X-Auth-Token'] = token;

    let dataToSend = body;
    if (body && !(body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
        dataToSend = JSON.stringify(body);
    }

    const response = await fetch(BASE_URL + path, { method, headers, body: dataToSend });
    const json = await response.json();
    return { status: response.status, json };
}

// foto PNG 1x1 px (valid) untuk tes upload struk
const tinyPng = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
);

function buildTransactionForm(fields, file = null) {
    const form = new FormData();
    for (const [key, value] of Object.entries(fields)) form.append(key, value);
    if (file) form.append('receipt', file.blob, file.name);
    return form;
}


// auth

test('1. register akun baru -> 201', async () => {
    const r = await callApi('/api/auth/register.php', 'POST', { name: 'Tes A', email: emailA, password: 'rahasia123' });
    assert.equal(r.status, 201);
    assert.equal(r.json.success, true);
});

test('2. register dengan email yang sama -> 409', async () => {
    const r = await callApi('/api/auth/register.php', 'POST', { name: 'Tes A', email: emailA, password: 'rahasia123' });
    assert.equal(r.status, 409);
});

test('3. login dengan password salah -> 401', async () => {
    const r = await callApi('/api/auth/login.php', 'POST', { email: emailA, password: 'salah' });
    assert.equal(r.status, 401);
});

test('4. login benar -> mendapat token', async () => {
    const r = await callApi('/api/auth/login.php', 'POST', { email: emailA, password: 'rahasia123' });
    assert.equal(r.status, 200);
    assert.ok(r.json.data.token.length >= 32);
    tokenA = r.json.data.token;

    // siapkan akun B untuk tes keamanan data
    await callApi('/api/auth/register.php', 'POST', { name: 'Tes B', email: emailB, password: 'rahasia123' });
    const loginB = await callApi('/api/auth/login.php', 'POST', { email: emailB, password: 'rahasia123' });
    tokenB = loginB.json.data.token;
});

test('5. wallets tanpa token -> 401', async () => {
    const r = await callApi('/api/wallets/read.php');
    assert.equal(r.status, 401);
});


// wallets

test('6. tambah dompet valid -> 201', async () => {
    const r = await callApi('/api/wallets/create.php', 'POST', { name: 'Dompet Tes', type: 'cash', initial_balance: 100000 }, tokenA);
    assert.equal(r.status, 201);
    walletId = r.json.data.id;
    assert.ok(walletId > 0);
});

test('7. tambah dompet dengan nama kosong -> 422', async () => {
    const r = await callApi('/api/wallets/create.php', 'POST', { name: '', type: 'cash', initial_balance: 0 }, tokenA);
    assert.equal(r.status, 422);
});

test('8. ubah dompet -> 200', async () => {
    const r = await callApi(`/api/wallets/update.php?id=${walletId}`, 'PUT', { name: 'Dompet Tes Baru', type: 'cash', initial_balance: 100000 }, tokenA);
    assert.equal(r.status, 200);
    assert.equal(r.json.data.name, 'Dompet Tes Baru');
});

test('9. akun B tidak bisa membaca dompet akun A -> 404', async () => {
    const r = await callApi(`/api/wallets/read.php?id=${walletId}`, 'GET', null, tokenB);
    assert.equal(r.status, 404);
});


// categories

test('10. tambah kategori pengeluaran -> 201', async () => {
    const r = await callApi('/api/categories/create.php', 'POST', { name: 'Makanan Tes', type: 'expense' }, tokenA);
    assert.equal(r.status, 201);
    categoryId = r.json.data.id;
});

test('11. tambah kategori dengan jenis salah -> 422', async () => {
    const r = await callApi('/api/categories/create.php', 'POST', { name: 'Aneh', type: 'lainnya' }, tokenA);
    assert.equal(r.status, 422);
});


// transaction

test('12. tambah transaksi + foto struk -> 201, foto tersimpan', async () => {
    const form = buildTransactionForm(
        { wallet_id: walletId, category_id: categoryId, type: 'expense', amount: 25000, transaction_date: '2026-12-10', description: 'Makan siang' },
        { blob: new Blob([tinyPng], { type: 'image/png' }), name: 'struk.png' }
    );
    const r = await callApi('/api/transactions/create.php', 'POST', form, tokenA);
    assert.equal(r.status, 201);
    transactionId = r.json.data.id;
    receiptPath = r.json.data.receipt_path;
    assert.match(receiptPath, /^uploads\/receipts\/[a-f0-9]+\.png$/);

    // file foto bisa dibuka lewat URL
    const photo = await fetch(`${BASE_URL}/${receiptPath}`);
    assert.equal(photo.status, 200);
});

test('13. transaksi dengan nominal 0 -> 422', async () => {
    const r = await callApi('/api/transactions/create.php', 'POST',
        { wallet_id: walletId, category_id: categoryId, type: 'expense', amount: 0, transaction_date: '2026-12-10' }, tokenA);
    assert.equal(r.status, 422);
});

test('14. jenis kategori tidak cocok dengan jenis transaksi -> 422', async () => {
    const r = await callApi('/api/transactions/create.php', 'POST',
        { wallet_id: walletId, category_id: categoryId, type: 'income', amount: 1000, transaction_date: '2026-12-10' }, tokenA);
    assert.equal(r.status, 422);
});

test('15. upload file bukan gambar -> 422', async () => {
    const form = buildTransactionForm(
        { wallet_id: walletId, category_id: categoryId, type: 'expense', amount: 1000, transaction_date: '2026-12-10' },
        { blob: new Blob(['ini bukan gambar'], { type: 'image/png' }), name: 'palsu.png' }
    );
    const r = await callApi('/api/transactions/create.php', 'POST', form, tokenA);
    assert.equal(r.status, 422);
});

test('16. saldo dompet = saldo awal - pengeluaran (100000 - 25000)', async () => {
    const r = await callApi(`/api/wallets/read.php?id=${walletId}`, 'GET', null, tokenA);
    assert.equal(Number(r.json.data.balance), 75000);
});

test('17. filter transaksi berdasarkan dompet dan tanggal', async () => {
    const dalamRentang = await callApi(`/api/transactions/read.php?wallet_id=${walletId}&start_date=2026-12-01&end_date=2026-12-31`, 'GET', null, tokenA);
    assert.equal(dalamRentang.json.data.length, 1);

    const luarRentang = await callApi(`/api/transactions/read.php?wallet_id=${walletId}&start_date=2027-01-01`, 'GET', null, tokenA);
    assert.equal(luarRentang.json.data.length, 0);
});

test('18. ubah transaksi (POST + update.php) -> saldo ikut berubah', async () => {
    const form = buildTransactionForm(
        { wallet_id: walletId, category_id: categoryId, type: 'expense', amount: 40000, transaction_date: '2026-12-10', description: 'Makan siang (diubah)' }
    );
    const r = await callApi(`/api/transactions/update.php?id=${transactionId}`, 'POST', form, tokenA);
    assert.equal(r.status, 200);
    assert.equal(r.json.data.receipt_path, receiptPath); // foto lama tetap ada

    const wallet = await callApi(`/api/wallets/read.php?id=${walletId}`, 'GET', null, tokenA);
    assert.equal(Number(wallet.json.data.balance), 60000);
});

test('19. akun B tidak bisa menghapus transaksi akun A -> 404', async () => {
    const r = await callApi(`/api/transactions/delete.php?id=${transactionId}`, 'DELETE', null, tokenB);
    assert.equal(r.status, 404);
});

test('20. dashboard summary menghitung total dengan benar', async () => {
    const r = await callApi('/api/dashboard/summary.php', 'GET', null, tokenA);
    assert.equal(r.status, 200);
    assert.equal(r.json.data.total_expense, 40000);
    assert.equal(r.json.data.total_income, 0);
    assert.equal(r.json.data.total_balance, 60000);
    assert.equal(r.json.data.per_category[0].name, 'Makanan Tes');
    assert.equal(r.json.data.per_month[0].month, '2026-12');
});


// aturan delete

test('21. hapus dompet / kategori yang masih dipakai transaksi -> 409', async () => {
    const wallet = await callApi(`/api/wallets/delete.php?id=${walletId}`, 'DELETE', null, tokenA);
    assert.equal(wallet.status, 409);

    const category = await callApi(`/api/categories/delete.php?id=${categoryId}`, 'DELETE', null, tokenA);
    assert.equal(category.status, 409);
});

test('22. hapus transaksi -> foto struk ikut terhapus, lalu dompet dan kategori bisa dihapus', async () => {
    const del = await callApi(`/api/transactions/delete.php?id=${transactionId}`, 'DELETE', null, tokenA);
    assert.equal(del.status, 200);

    const photo = await fetch(`${BASE_URL}/${receiptPath}`);
    assert.equal(photo.status, 404);

    const wallet = await callApi(`/api/wallets/delete.php?id=${walletId}`, 'DELETE', null, tokenA);
    assert.equal(wallet.status, 200);

    const category = await callApi(`/api/categories/delete.php?id=${categoryId}`, 'DELETE', null, tokenA);
    assert.equal(category.status, 200);
});

// logout
test('23. logout -> token lama tidak berlaku lagi', async () => {
    const logout = await callApi('/api/auth/logout.php', 'POST', null, tokenA);
    assert.equal(logout.status, 200);

    const r = await callApi('/api/wallets/read.php', 'GET', null, tokenA);
    assert.equal(r.status, 401);
});
