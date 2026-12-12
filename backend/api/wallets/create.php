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

// Pastikan frontend memakai method POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, 'Method harus POST', null, 405);
}


// ---------- LANGKAH 1: terima data dari frontend ----------
$received_data = json_decode(file_get_contents('php://input'), true);

$name            = trim($received_data['name'] ?? '');   // trim = buang spasi di pinggir
$type            = $received_data['type'] ?? '';
$initial_balance = $received_data['initial_balance'] ?? 0;


// ---------- LANGKAH 2: cek data ----------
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


// ---------- LANGKAH 3: simpan ke database ----------
// Tanda ? nanti diisi nilai asli. Ini cara aman supaya tidak bisa di-hack (SQL injection).
$insert_query = $database->prepare(
    'INSERT INTO wallets (user_id, name, type, initial_balance) VALUES (?, ?, ?, ?)'
);
$insert_query->execute([$logged_in_user_id, $name, $type, $initial_balance]);


// ---------- LANGKAH 4: ambil id dompet yang baru dibuat ----------
$new_wallet_id = $database->lastInsertId();


// ---------- LANGKAH 5: balas ke frontend ----------
send_json(true, 'Dompet berhasil ditambahkan', [
    'id'              => (int) $new_wallet_id,
    'name'            => $name,
    'type'            => $type,
    'initial_balance' => $initial_balance,
], 201);
