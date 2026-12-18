<?php
// DELETE — menghapus transaksi (foto struknya ikut dihapus dari folder)
//
//   DELETE api/transactions/delete.php?id=5

require __DIR__ . '/../../config.php';
require __DIR__ . '/../../upload.php';

$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    send_json(false, 'Method harus DELETE', null, 405);
}

if (!isset($_GET['id'])) {
    send_json(false, 'ID transaksi wajib dikirim', null, 400);
}
$transaction_id = (int) $_GET['id'];


// nyari transaksinya (hanya milik user ini)
$select_query = $database->prepare('SELECT id, receipt_path FROM transactions WHERE id = ? AND user_id = ?');
$select_query->execute([$transaction_id, $logged_in_user_id]);
$transaction = $select_query->fetch();

if (!$transaction) {
    send_json(false, 'Transaksi tidak ditemukan', null, 404);
}


// hapus dari database, lalu hapus foto struknya
$delete_query = $database->prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?');
$delete_query->execute([$transaction_id, $logged_in_user_id]);

delete_receipt_image($transaction['receipt_path']);

send_json(true, 'Transaksi berhasil dihapus');
