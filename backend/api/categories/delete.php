<?php
// DELETE — menghapus kategori
//   DELETE api/categories/delete.php?id=2
// Kategori yang masih dipakai transaksi nggak boleh dihapus (balas 409).

require __DIR__ . '/../../config.php';

$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    send_json(false, 'Method harus DELETE', null, 405);
}

if (!isset($_GET['id'])) {
    send_json(false, 'ID kategori wajib dikirim', null, 400);
}
$category_id = (int) $_GET['id'];


// mastiin kategori ada dan milik user ini
$check_query = $database->prepare('SELECT id FROM categories WHERE id = ? AND user_id = ?');
$check_query->execute([$category_id, $logged_in_user_id]);

if (!$check_query->fetch()) {
    send_json(false, 'Kategori tidak ditemukan', null, 404);
}


// tolak kalau masih dipakai transaksi
$used_query = $database->prepare('SELECT COUNT(*) AS total FROM transactions WHERE category_id = ?');
$used_query->execute([$category_id]);
$used = $used_query->fetch();

if ((int) $used['total'] > 0) {
    send_json(false, 'Kategori masih dipakai oleh ' . $used['total'] . ' transaksi, hapus transaksinya dulu', null, 409);
}


// hapus kategorinya
$delete_query = $database->prepare('DELETE FROM categories WHERE id = ? AND user_id = ?');
$delete_query->execute([$category_id, $logged_in_user_id]);

send_json(true, 'Kategori berhasil dihapus');
