<?php
// LOGOUT — keluar
//   POST api/auth/logout.php   (dengan header X-Auth-Token)
// Token dihapus dari database, jadi token lama nggak berlaku lagi.

require __DIR__ . '/../../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, 'Method harus POST', null, 405);
}

$logged_in_user_id = get_logged_in_user_id($database);

$update_query = $database->prepare('UPDATE users SET api_token = NULL WHERE id = ?');
$update_query->execute([$logged_in_user_id]);

send_json(true, 'Logout berhasil');
