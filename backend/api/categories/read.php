<?php
// READ — melihat kategori
//   GET api/categories/read.php            -> semua kategori milik user
//   GET api/categories/read.php?id=2       -> satu kategori saja
//   GET api/categories/read.php?type=expense -> hanya kategori pengeluaran (atau income)

require __DIR__ . '/../../config.php';

$logged_in_user_id = get_logged_in_user_id($database);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    send_json(false, 'Method harus GET', null, 405);
}


// if 1 kategori
if (isset($_GET['id'])) {

    $category_id = (int) $_GET['id'];

    $select_query = $database->prepare('SELECT * FROM categories WHERE id = ? AND user_id = ?');
    $select_query->execute([$category_id, $logged_in_user_id]);

    $one_category = $select_query->fetch();

    if (!$one_category) {
        send_json(false, 'Kategori tidak ditemukan', null, 404);
    }

    send_json(true, 'Data kategori', $one_category);
}


// all kategori (bisa disaring dengan ?type=)
if (isset($_GET['type']) && in_array($_GET['type'], ['income', 'expense'])) {

    $select_query = $database->prepare('SELECT * FROM categories WHERE user_id = ? AND type = ? ORDER BY name');
    $select_query->execute([$logged_in_user_id, $_GET['type']]);

} else {

    $select_query = $database->prepare('SELECT * FROM categories WHERE user_id = ? ORDER BY type, name');
    $select_query->execute([$logged_in_user_id]);
}

$all_categories = $select_query->fetchAll();

send_json(true, 'Daftar kategori', $all_categories);
