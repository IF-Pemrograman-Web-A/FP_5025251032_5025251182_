<?php
// READ — melihat transaksi (bisa difilter)
//   GET api/transactions/read.php                       -> semua transaksi milik user
//   GET api/transactions/read.php?id=5                  -> satu transaksi
//   GET api/transactions/read.php?wallet_id=2           -> hanya dompet 2
//   GET api/transactions/read.php?start_date=2026-12-01&end_date=2026-12-31
//   GET api/transactions/read.php?category_id=3         -> hanya kategori 3
//   Semua filter boleh digabung, yang tidak dikirim diabaikan.

require __DIR__ . '/../../config.php';

$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(false, 'Method harus GET', null, 405);
}


// base query: transaksi + nama dompet + nama kategori
$base_query = '
    SELECT transactions.*,
           wallets.name    AS wallet_name,
           categories.name AS category_name
    FROM transactions
    JOIN wallets    ON wallets.id    = transactions.wallet_id
    JOIN categories ON categories.id = transactions.category_id';


// if 1 transaksi
if (isset($_GET['id'])) {

    $select_query = $database->prepare($base_query . ' WHERE transactions.id = ? AND transactions.user_id = ?');
    $select_query->execute([(int) $_GET['id'], $logged_in_user_id]);

    $one_transaction = $select_query->fetch();

    if (!$one_transaction) {
        send_json(false, 'Transaksi tidak ditemukan', null, 404);
    }

    send_json(true, 'Data transaksi', $one_transaction);
}


// if banyak transaksi, dengan filter
// $where = syarat pencarian, $values = isi tanda ? di syarat itu (urutannya harus sama)
$where  = 'transactions.user_id = ?';
$values = [$logged_in_user_id];

if (!empty($_GET['wallet_id'])) {
    $where   .= ' AND transactions.wallet_id = ?';
    $values[] = (int) $_GET['wallet_id'];
}

if (!empty($_GET['category_id'])) {
    $where   .= ' AND transactions.category_id = ?';
    $values[] = (int) $_GET['category_id'];
}

if (!empty($_GET['start_date'])) {
    if (!is_valid_date($_GET['start_date'])) {
        send_json(false, 'start_date harus berformat YYYY-MM-DD', null, 422);
    }
    $where   .= ' AND transactions.transaction_date >= ?';
    $values[] = $_GET['start_date'];
}

if (!empty($_GET['end_date'])) {
    if (!is_valid_date($_GET['end_date'])) {
        send_json(false, 'end_date harus berformat YYYY-MM-DD', null, 422);
    }
    $where   .= ' AND transactions.transaction_date <= ?';
    $values[] = $_GET['end_date'];
}

$select_query = $database->prepare(
    $base_query . ' WHERE ' . $where . ' ORDER BY transactions.transaction_date DESC, transactions.id DESC'
);
$select_query->execute($values);

$all_transactions = $select_query->fetchAll();

send_json(true, 'Daftar transaksi', $all_transactions);
