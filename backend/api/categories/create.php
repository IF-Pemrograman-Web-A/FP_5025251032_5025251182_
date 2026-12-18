<?php
// CREATE — menambah kategori baru
//   POST api/categories/create.php
//   Body JSON: { "name": "Makanan", "type": "expense" }
//   type harus "income" (pemasukan) atau "expense" (pengeluaran)

require __DIR__ . '/../../config.php';

$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, 'Method harus POST', null, 405);
}


// nerima data
$received_data = get_request_data();

$name = trim($received_data['name'] ?? '');
$type = $received_data['type'] ?? '';


// cek data 
$allowed_types = ['income', 'expense'];

if ($name === '') {
    send_json(false, 'Nama kategori wajib diisi', null, 422);
}

if (strlen($name) > 50) {
    send_json(false, 'Nama kategori maksimal 50 karakter', null, 422);
}

if (!in_array($type, $allowed_types)) {
    send_json(false, 'Jenis kategori harus income atau expense', null, 422);
}


// simpan kategorinya
$insert_query = $database->prepare('INSERT INTO categories (user_id, name, type) VALUES (?, ?, ?)');
$insert_query->execute([$logged_in_user_id, $name, $type]);

$new_category_id = $database->lastInsertId();


// balas ke frontend
send_json(true, 'Kategori berhasil ditambahkan', [
    'id'   => (int) $new_category_id,
    'name' => $name,
    'type' => $type,
], 201);
