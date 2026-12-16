<?php
// UPDATE — mengubah kategori
//   PUT api/categories/update.php?id=2
//   Body JSON: { "name": "Makan & Minum", "type": "expense" }

require __DIR__ . '/../../config.php';

$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    send_json(false, 'Method harus PUT', null, 405);
}


// ambil id dari URL
if (!isset($_GET['id'])) {
    send_json(false, 'ID kategori wajib dikirim', null, 400);
}
$category_id = (int) $_GET['id'];


// mastiin kategori ada dan milik user ini
$check_query = $database->prepare('SELECT id, type FROM categories WHERE id = ? AND user_id = ?');
$check_query->execute([$category_id, $logged_in_user_id]);
$old_category = $check_query->fetch();

if (!$old_category) {
    send_json(false, 'Kategori tidak ditemukan', null, 404);
}


// terima dan cek data baru
$received_data = get_request_data();

$name = trim($received_data['name'] ?? '');
$type = $received_data['type'] ?? '';

if ($name === '') {
    send_json(false, 'Nama kategori wajib diisi', null, 422);
}

if (strlen($name) > 50) {
    send_json(false, 'Nama kategori maksimal 50 karakter', null, 422);
}

if (!in_array($type, ['income', 'expense'])) {
    send_json(false, 'Jenis kategori harus income atau expense', null, 422);
}


// jenis kategori tidak boleh diubah kalau sudah dipakai transaksi
// (kalau diubah, transaksi lama jadi tidak cocok dengan jenis kategorinya)
if ($type !== $old_category['type']) {
    $used_query = $database->prepare('SELECT COUNT(*) AS total FROM transactions WHERE category_id = ?');
    $used_query->execute([$category_id]);
    $used = $used_query->fetch();

    if ((int) $used['total'] > 0) {
        send_json(false, 'Jenis kategori tidak bisa diubah karena sudah dipakai transaksi', null, 409);
    }
}


// update categories set name nya
$update_query = $database->prepare('UPDATE categories SET name = ?, type = ? WHERE id = ? AND user_id = ?');
$update_query->execute([$name, $type, $category_id, $logged_in_user_id]);

send_json(true, 'Kategori berhasil diubah', [
    'id'   => $category_id,
    'name' => $name,
    'type' => $type,
]);
