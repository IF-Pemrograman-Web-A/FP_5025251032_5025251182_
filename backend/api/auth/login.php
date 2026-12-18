<?php
// LOGIN — masuk dengan email dan password
//   POST api/auth/login.php
//   Body JSON: {"email":"demo@penny.test","password":"password123"}
// Kalau benar, token acak dibuat, disimpan di tabel users, lalu dikirim ke frontend.
// di frontend tokennya disimpan dan dikirim ke header "X-Auth-Token" setiap request.

require __DIR__ . '/../../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, 'Method harus POST', null, 405);
}


// nerima data
$received_data = json_decode(file_get_contents('php://input'), true);

$email    = trim($received_data['email'] ?? '');
$password = $received_data['password'] ?? '';

if ($email === '' || $password === '') {
    send_json(false, 'Email dan password wajib diisi', null, 422);
}


// cari user based on email
$select_query = $database->prepare('SELECT id, name, email, password_hash FROM users WHERE email = ?');
$select_query->execute([$email]);
$user = $select_query->fetch();


// cek pw
// password_verify membandingkan password yg diketik sama hash di database.
// pesan errornya ditunjukkin keduanya (email & pw) salah, biar hacker susah buat nyoba" (biar aman)
if (!$user || !password_verify($password, $user['password_hash'])) {
    send_json(false, 'Email atau password salah', null, 401);
}


// buat token dan simpan
$token = bin2hex(random_bytes(32)); // 64 karakter acak

$update_query = $database->prepare('UPDATE users SET api_token = ? WHERE id = ?');
$update_query->execute([$token, $user['id']]);


// send token ke frontend
send_json(true, 'Login berhasil', [
    'token' => $token,
    'user'  => [
        'id'    => (int) $user['id'],
        'name'  => $user['name'],
        'email' => $user['email'],
    ],
]);
