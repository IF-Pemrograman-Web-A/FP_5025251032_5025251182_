<?php
// CREATE — menambah transaksi (boleh sekaligus foto struk)
//   POST api/transactions/create.php
//   Body: multipart/form-data (FormData) ATAU JSON. Isinya:
//     wallet_id, category_id, type (income/expense), amount, transaction_date (YYYY-MM-DD),
//     description (boleh kosong), receipt (file foto, boleh kosong)

require __DIR__ . '/../../config.php';
require __DIR__ . '/../../upload.php';

$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, 'Method harus POST', null, 405);
}


// terima data
$received_data = get_request_data();

$wallet_id        = (int) ($received_data['wallet_id'] ?? 0);
$category_id      = (int) ($received_data['category_id'] ?? 0);
$type             = $received_data['type'] ?? '';
$amount           = $received_data['amount'] ?? '';
$description      = trim($received_data['description'] ?? '');
$transaction_date = trim($received_data['transaction_date'] ?? '');

// kalau tanggal nggak dikirim, pake tanggal hari ini
if ($transaction_date === '') {
    $transaction_date = date('Y-m-d');
}


// cek data sesuai ketentuan
if (!in_array($type, ['income', 'expense'])) {
    send_json(false, 'Jenis transaksi harus income atau expense', null, 422);
}

if (!is_numeric($amount) || $amount <= 0) {
    send_json(false, 'Nominal harus angka lebih dari 0', null, 422);
}

if (!is_valid_date($transaction_date)) {
    send_json(false, 'Tanggal harus berformat YYYY-MM-DD', null, 422);
}

if (strlen($description) > 255) {
    send_json(false, 'Deskripsi maksimal 255 karakter', null, 422);
}

// dompet harus sesuai milik user yang login
$wallet_query = $database->prepare('SELECT id FROM wallets WHERE id = ? AND user_id = ?');
$wallet_query->execute([$wallet_id, $logged_in_user_id]);

if (!$wallet_query->fetch()) {
    send_json(false, 'Dompet tidak ditemukan', null, 422);
}

// kategori harus milik user yang login, dan jenisnya sama dengan jenis transaksi
$category_query = $database->prepare('SELECT type FROM categories WHERE id = ? AND user_id = ?');
$category_query->execute([$category_id, $logged_in_user_id]);
$category = $category_query->fetch();

if (!$category) {
    send_json(false, 'Kategori tidak ditemukan', null, 422);
}

if ($category['type'] !== $type) {
    send_json(false, 'Jenis kategori tidak cocok dengan jenis transaksi', null, 422);
}


// simpan foto struk (kalau ada)
$receipt_path = null;

if (isset($_FILES['receipt']) && $_FILES['receipt']['error'] !== UPLOAD_ERR_NO_FILE) {
    $receipt_path = save_receipt_image($_FILES['receipt']);
}


// simpan transaksi
$insert_query = $database->prepare(
    'INSERT INTO transactions (user_id, wallet_id, category_id, type, amount, description, transaction_date, receipt_path)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
);
$insert_query->execute([
    $logged_in_user_id, $wallet_id, $category_id, $type, $amount,
    $description === '' ? null : $description,
    $transaction_date, $receipt_path,
]);

$new_transaction_id = $database->lastInsertId();


// balas ke frontend
send_json(true, 'Transaksi berhasil ditambahkan', [
    'id'               => (int) $new_transaction_id,
    'wallet_id'        => $wallet_id,
    'category_id'      => $category_id,
    'type'             => $type,
    'amount'           => $amount,
    'description'      => $description,
    'transaction_date' => $transaction_date,
    'receipt_path'     => $receipt_path,
], 201);
