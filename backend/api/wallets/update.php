<?php
// UPDATE — mengubah dompet
//
//   PUT api/wallets/update.php?id=2
//   Body JSON: { "name": "BCA Tabungan", "type": "bank", "initial_balance": 2500000 }

require __DIR__ . '/../../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    send_json(false, 'Method harus PUT', null, 405);
}


// ---------- LANGKAH 1: ambil id dompet dari URL ----------
if (!isset($_GET['id'])) {
    send_json(false, 'ID dompet wajib dikirim', null, 400);
}
$wallet_id = (int) $_GET['id'];


// ---------- LANGKAH 2: pastikan dompetnya ada dan milik user ini ----------
$check_query = $database->prepare('SELECT id FROM wallets WHERE id = ? AND user_id = ?');
$check_query->execute([$wallet_id, $logged_in_user_id]);

if (!$check_query->fetch()) {
    send_json(false, 'Dompet tidak ditemukan', null, 404);
}


// ---------- LANGKAH 3: terima data baru dari frontend ----------
$received_data = json_decode(file_get_contents('php://input'), true);

$name            = trim($received_data['name'] ?? '');
$type            = $received_data['type'] ?? '';
$initial_balance = $received_data['initial_balance'] ?? 0;


// ---------- LANGKAH 4: cek data (sama seperti create.php) ----------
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


// ---------- LANGKAH 5: ubah data di database ----------
$update_query = $database->prepare(
    'UPDATE wallets SET name = ?, type = ?, initial_balance = ? WHERE id = ? AND user_id = ?'
);
$update_query->execute([$name, $type, $initial_balance, $wallet_id, $logged_in_user_id]);


// ---------- LANGKAH 6: balas ke frontend ----------
send_json(true, 'Dompet berhasil diubah', [
    'id'              => $wallet_id,
    'name'            => $name,
    'type'            => $type,
    'initial_balance' => $initial_balance,
]);
