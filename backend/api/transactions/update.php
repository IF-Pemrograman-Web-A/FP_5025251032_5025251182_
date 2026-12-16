<?php
// UPDATE — mengubah transaksi (boleh mengganti foto struk)
//   POST api/transactions/update.php?id=5
//   (memakai POST, bukan PUT, karena PHP tidak bisa membaca file upload dari PUT)
//   Isi data sama seperti create.php. Tambahan:
//     - kirim file "receipt" baru       -> foto lama diganti
//     - kirim remove_receipt = 1        -> foto lama dihapus
//     - tidak kirim keduanya            -> foto lama dibiarkan

require __DIR__ . '/../../config.php';
require __DIR__ . '/../../upload.php';

$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'PUT') {
    send_json(false, 'Method harus POST', null, 405);
}


// ambil id dari URL dan harus transaksi milik user ini
if (!isset($_GET['id'])) {
    send_json(false, 'ID transaksi wajib dikirim', null, 400);
}
$transaction_id = (int) $_GET['id'];

$check_query = $database->prepare('SELECT id, receipt_path FROM transactions WHERE id = ? AND user_id = ?');
$check_query->execute([$transaction_id, $logged_in_user_id]);
$old_transaction = $check_query->fetch();

if (!$old_transaction) {
    send_json(false, 'Transaksi tidak ditemukan', null, 404);
}


// nerima data baru
$received_data = get_request_data();

$wallet_id        = (int) ($received_data['wallet_id'] ?? 0);
$category_id      = (int) ($received_data['category_id'] ?? 0);
$type             = $received_data['type'] ?? '';
$amount           = $received_data['amount'] ?? '';
$description      = trim($received_data['description'] ?? '');
$transaction_date = trim($received_data['transaction_date'] ?? '');
$remove_receipt   = ($received_data['remove_receipt'] ?? '') == '1';

if ($transaction_date === '') {
    $transaction_date = date('Y-m-d');
}


// cek data (sama seperti create.php)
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

$wallet_query = $database->prepare('SELECT id FROM wallets WHERE id = ? AND user_id = ?');
$wallet_query->execute([$wallet_id, $logged_in_user_id]);

if (!$wallet_query->fetch()) {
    send_json(false, 'Dompet tidak ditemukan', null, 422);
}

$category_query = $database->prepare('SELECT type FROM categories WHERE id = ? AND user_id = ?');
$category_query->execute([$category_id, $logged_in_user_id]);
$category = $category_query->fetch();

if (!$category) {
    send_json(false, 'Kategori tidak ditemukan', null, 422);
}

if ($category['type'] !== $type) {
    send_json(false, 'Jenis kategori tidak cocok dengan jenis transaksi', null, 422);
}


// nentuin foto struk yang dipakai
$receipt_path = $old_transaction['receipt_path']; // awalannya masih tetap pakai foto lama

if (isset($_FILES['receipt']) && $_FILES['receipt']['error'] !== UPLOAD_ERR_NO_FILE) {
    // ada foto baru (simpan dulu, baru hapus foto lama)
    $receipt_path = save_receipt_image($_FILES['receipt']);
    delete_receipt_image($old_transaction['receipt_path']);

} elseif ($remove_receipt) {
    delete_receipt_image($old_transaction['receipt_path']);
    $receipt_path = null;
}


// ubah di database
$update_query = $database->prepare(
    'UPDATE transactions
     SET wallet_id = ?, category_id = ?, type = ?, amount = ?, description = ?, transaction_date = ?, receipt_path = ?
     WHERE id = ? AND user_id = ?'
);
$update_query->execute([
    $wallet_id, $category_id, $type, $amount,
    $description === '' ? null : $description,
    $transaction_date, $receipt_path,
    $transaction_id, $logged_in_user_id,
]);

send_json(true, 'Transaksi berhasil diubah', [
    'id'               => $transaction_id,
    'wallet_id'        => $wallet_id,
    'category_id'      => $category_id,
    'type'             => $type,
    'amount'           => $amount,
    'description'      => $description,
    'transaction_date' => $transaction_date,
    'receipt_path'     => $receipt_path,
]);
