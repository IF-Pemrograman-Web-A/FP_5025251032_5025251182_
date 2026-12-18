<?php
// CREATE — menambah dompet baru
//
// Alur (sesuai sketsa):
//   1. Frontend kirim: POST api/wallets/create.php  { name, type, initial_balance }
//   2. PHP cek apakah datanya benar
//   3. PHP simpan ke database  (INSERT INTO wallets)
//   4. Database kasih id dompet yang baru
//   5. PHP balas 201 + JSON dompet

require __DIR__ . '/../../config.php';

// wajib login (kalau belum login, program berhenti di sini dengan pesan 401)
$logged_in_user_id = get_logged_in_user_id($database);

// Pastikan frontend memakai method POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, 'Method harus POST', null, 405);
}


// terima data dari frontend
$received_data = json_decode(file_get_contents('php://input'), true);

$name            = trim($received_data['name'] ?? '');   // trim = buang spasi di pinggir
$type            = $received_data['type'] ?? '';
$initial_balance = $received_data['initial_balance'] ?? 0;


// cek data
$allowed_types = ['cash', 'bank', 'e-wallet'];

if ($name === '') {
    send_json(false, 'Nama dompet wajib diisi', null, 422);
}

if (!in_array($type, $allowed_types)) {
    send_json(false, 'Jenis dompet harus cash, bank, atau e-wallet', null, 422);
}

if (!is_numeric($initial_balance) || $initial_balance < 0) {
    send_json(false, 'Saldo awal harus angka dan tidak boleh negatif', null, 422);
}

//  simpan ke database
// ? nanti diisi nilai asli (supaya nggak bisa di-hack)
$insert_query = $database->prepare(
    'INSERT INTO wallets (user_id, name, type, initial_balance) VALUES (?, ?, ?, ?)'
);
$insert_query->execute([$logged_in_user_id, $name, $type, $initial_balance]);


// ambil id dompet yg baru dibuat
$new_wallet_id = $database->lastInsertId();


// balas ke frontend
send_json(true, 'Dompet berhasil ditambahkan', [
    'id'              => (int) $new_wallet_id,
    'name'            => $name,
    'type'            => $type,
    'initial_balance' => $initial_balance,
], 201);
