<?php
// DELETE — menghapus dompet
//
//   DELETE api/wallets/delete.php?id=2

require __DIR__ . '/../../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    send_json(false, 'Method harus DELETE', null, 405);
}


// ---------- LANGKAH 1: ambil id dompet dari URL ----------
if (!isset($_GET['id'])) {
    send_json(false, 'ID dompet wajib dikirim', null, 400);
}
$wallet_id = (int) $_GET['id'];


// ---------- LANGKAH 2: hapus dompet (hanya kalau milik user ini) ----------
$delete_query = $database->prepare('DELETE FROM wallets WHERE id = ? AND user_id = ?');
$delete_query->execute([$wallet_id, $logged_in_user_id]);


// ---------- LANGKAH 3: cek apakah ada yang terhapus ----------
// rowCount() = jumlah baris yang terhapus. Kalau 0 berarti dompetnya tidak ada.
$deleted_count = $delete_query->rowCount();

if ($deleted_count === 0) {
    send_json(false, 'Dompet tidak ditemukan', null, 404);
}

send_json(true, 'Dompet berhasil dihapus');
