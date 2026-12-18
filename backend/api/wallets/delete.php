<?php
// DELETE — menghapus dompet
//   DELETE api/wallets/delete.php?id=2

require __DIR__ . '/../../config.php';

// wajib login (kalau belum login, program berhenti di sini dengan pesan 401)
$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    send_json(false, 'Method harus DELETE', null, 405);
}


// ambil id dompet dari URL
if (!isset($_GET['id'])) {
    send_json(false, 'ID dompet wajib dikirim', null, 400);
}
$wallet_id = (int) $_GET['id'];


// tolak kalau dompet masih dipakai transaksi
$used_query = $database->prepare('SELECT COUNT(*) AS total FROM transactions WHERE wallet_id = ? AND user_id = ?');
$used_query->execute([$wallet_id, $logged_in_user_id]);
$used = $used_query->fetch();

if ((int) $used['total'] > 0) {
    send_json(false, 'Dompet masih dipakai oleh ' . $used['total'] . ' transaksi, hapus transaksinya dulu', null, 409);
}


// hapus dompet (hanya kalau milik user ini)
$delete_query = $database->prepare('DELETE FROM wallets WHERE id = ? AND user_id = ?');
$delete_query->execute([$wallet_id, $logged_in_user_id]);


// cek apakah ada yang terhapus
// rowCount() = jumlah baris yang terhapus. Kalau 0 berarti dompetnya nggak ada.
$deleted_count = $delete_query->rowCount();

if ($deleted_count === 0) {
    send_json(false, 'Dompet tidak ditemukan', null, 404);
}

send_json(true, 'Dompet berhasil dihapus');
