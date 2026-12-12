<?php
// READ — melihat dompet
//
//   GET api/wallets/read.php        -> semua dompet milik user
//   GET api/wallets/read.php?id=2   -> satu dompet saja (id = 2)

require __DIR__ . '/../../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(false, 'Method harus GET', null, 405);
}


// ---------- Kalau di URL ada ?id= , ambil SATU dompet ----------
if (isset($_GET['id'])) {

    $wallet_id = (int) $_GET['id'];

    // "AND user_id = ?" supaya user tidak bisa melihat dompet milik orang lain
    $select_query = $database->prepare('SELECT * FROM wallets WHERE id = ? AND user_id = ?');
    $select_query->execute([$wallet_id, $logged_in_user_id]);

    $one_wallet = $select_query->fetch();

    // Kalau tidak ketemu, $one_wallet kosong (false)
    if (!$one_wallet) {
        send_json(false, 'Dompet tidak ditemukan', null, 404);
    }

    send_json(true, 'Data dompet', $one_wallet);
}


// ---------- Kalau tidak ada ?id= , ambil SEMUA dompet user ----------
$select_query = $database->prepare('SELECT * FROM wallets WHERE user_id = ? ORDER BY id DESC');
$select_query->execute([$logged_in_user_id]);

$all_wallets = $select_query->fetchAll();

send_json(true, 'Daftar dompet', $all_wallets);
