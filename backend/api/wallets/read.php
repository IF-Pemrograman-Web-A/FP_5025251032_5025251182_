<?php
// READ — melihat dompet
//   GET api/wallets/read.php        -> semua dompet milik user
//   GET api/wallets/read.php?id=2   -> satu dompet saja (id = 2)

require __DIR__ . '/../../config.php';

// wajib login (kalau belum login, program berhenti di sini dengan pesan 401)
$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(false, 'Method harus GET', null, 405);
}


// query balance = dompet + (saldo saat ini)
// balance = saldo awal + total pemasukan - total pengeluaran
// Saldo nggak disimpan di database, selalu dihitung ulang, jadi tambah/ubah/hapus
// transaksi otomatis membuat saldo benar
// LEFT JOIN = tetap nampilin dompet yg belum punya transaksi
$balance_query = "
    SELECT wallets.*,
           wallets.initial_balance + COALESCE(SUM(
               CASE WHEN transactions.type = 'income'  THEN transactions.amount
                    WHEN transactions.type = 'expense' THEN -transactions.amount
               END
           ), 0) AS balance
    FROM wallets
    LEFT JOIN transactions ON transactions.wallet_id = wallets.id
    WHERE wallets.user_id = ?";


// kalau di URL ada ?id= , ambil 1 dompet yg ber id itu
if (isset($_GET['id'])) {

    $wallet_id = (int) $_GET['id'];

    // "AND user_id = ?" supaya user nggak bisa melihat dompet milik orang lain
    $select_query = $database->prepare($balance_query . ' AND wallets.id = ? GROUP BY wallets.id');
    $select_query->execute([$logged_in_user_id, $wallet_id]);

    $one_wallet = $select_query->fetch();

    // kalau nggak ketemu, $one_wallet kosong (false)
    if (!$one_wallet) {
        send_json(false, 'Dompet tidak ditemukan', null, 404);
    }

    send_json(true, 'Data dompet', $one_wallet);
}


// kalau nggak ada ?id= , ambil all dompet user
$select_query = $database->prepare($balance_query . ' GROUP BY wallets.id ORDER BY wallets.id DESC');
$select_query->execute([$logged_in_user_id]);

$all_wallets = $select_query->fetchAll();

send_json(true, 'Daftar dompet', $all_wallets);
