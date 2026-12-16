<?php
// DASHBOARD — ringkasan keuangan untuk kartu angka dan grafik
//   GET api/dashboard/summary.php
//   Filter (boleh dikosongkan): ?wallet_id=2&start_date=2026-12-01&end_date=2026-12-31
// Balasan data:
//   total_balance  = saldo semua dompet saat ini (saldo awal + pemasukan - pengeluaran)
//   total_income   = total pemasukan   (ikut filter)
//   total_expense  = total pengeluaran (ikut filter)
//   per_category   = total per kategori, untuk grafik kategori (ikut filter)
//   per_month      = pemasukan dan pengeluaran per bulan, untuk grafik bulanan (ikut filter)

require __DIR__ . '/../../config.php';

$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(false, 'Method harus GET', null, 405);
}


// susun filter (cara sama seperti transactions/read.php)
$where  = 'transactions.user_id = ?';
$values = [$logged_in_user_id];

$wallet_id = (int) ($_GET['wallet_id'] ?? 0);

if ($wallet_id > 0) {
    $where   .= ' AND transactions.wallet_id = ?';
    $values[] = $wallet_id;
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


// total pemasukan dan pengeluaran (ikut filter)
$total_query = $database->prepare(
    "SELECT COALESCE(SUM(CASE WHEN transactions.type = 'income'  THEN transactions.amount END), 0) AS total_income,
            COALESCE(SUM(CASE WHEN transactions.type = 'expense' THEN transactions.amount END), 0) AS total_expense
     FROM transactions
     WHERE $where"
);
$total_query->execute($values);
$totals = $total_query->fetch();


// total saldo semua dompet saat ini (tidak ikut filter tanggal)
// Kalau filter dompet dipilih, yang dihitung hanya dompet itu.
$balance_where  = 'wallets.user_id = ?';
$balance_values = [$logged_in_user_id];

if ($wallet_id > 0) {
    $balance_where   .= ' AND wallets.id = ?';
    $balance_values[] = $wallet_id;
}

$initial_query = $database->prepare("SELECT COALESCE(SUM(initial_balance), 0) AS total FROM wallets WHERE $balance_where");
$initial_query->execute($balance_values);
$initial = $initial_query->fetch();

$movement_query = $database->prepare(
    "SELECT COALESCE(SUM(CASE WHEN transactions.type = 'income' THEN transactions.amount ELSE -transactions.amount END), 0) AS total
     FROM transactions
     WHERE transactions.user_id = ?" . ($wallet_id > 0 ? ' AND transactions.wallet_id = ?' : '')
);
$movement_query->execute($wallet_id > 0 ? [$logged_in_user_id, $wallet_id] : [$logged_in_user_id]);
$movement = $movement_query->fetch();

$total_balance = (float) $initial['total'] + (float) $movement['total'];


// total per kategori (untuk grafik kategori)
$category_query = $database->prepare(
    "SELECT categories.name AS name, categories.type AS type, SUM(transactions.amount) AS total
     FROM transactions
     JOIN categories ON categories.id = transactions.category_id
     WHERE $where
     GROUP BY categories.id, categories.name, categories.type
     ORDER BY total DESC"
);
$category_query->execute($values);
$per_category = $category_query->fetchAll();


// total per bulan (untuk grafik bulanan)
// SUBSTR(tanggal, 1, 7) mengambil 7 huruf pertama dari "2026-12-15" -> "2026-12"
$month_query = $database->prepare(
    "SELECT SUBSTR(transactions.transaction_date, 1, 7) AS month,
            SUM(CASE WHEN transactions.type = 'income'  THEN transactions.amount ELSE 0 END) AS income,
            SUM(CASE WHEN transactions.type = 'expense' THEN transactions.amount ELSE 0 END) AS expense
     FROM transactions
     WHERE $where
     GROUP BY month
     ORDER BY month"
);
$month_query->execute($values);
$per_month = $month_query->fetchAll();


// balas ke frontend
send_json(true, 'Ringkasan keuangan', [
    'total_balance' => $total_balance,
    'total_income'  => (float) $totals['total_income'],
    'total_expense' => (float) $totals['total_expense'],
    'per_category'  => $per_category,
    'per_month'     => $per_month,
]);
