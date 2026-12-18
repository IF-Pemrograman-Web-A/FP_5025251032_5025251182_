<?php
// REGISTER — membuat akun baru
//   POST api/auth/register.php
//   Body JSON: {"name":"Budi","email":"budi@mail.com","password":"rahasia123"}

require __DIR__ . '/../../config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(false, 'Method harus POST', null, 405);
}


// nerima data dari frontend
$received_data = json_decode(file_get_contents('php://input'), true);

$name     = trim($received_data['name'] ?? '');
$email    = trim($received_data['email'] ?? '');
$password = $received_data['password'] ?? '';


// cek data
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    send_json(false, 'Format email tidak valid', null, 422);
}

if (strlen($password) < 6) {
    send_json(false, 'Password minimal 6 karakter', null, 422);
}

// kalau frontend nggak kirim nama, pakai awalannya email sebagai nama
if ($name === '') {
    $name = explode('@', $email)[0];
}


// cek email belum dipakai
$check_query = $database->prepare('SELECT id FROM users WHERE email = ?');
$check_query->execute([$email]);

if ($check_query->fetch()) {
    send_json(false, 'Email sudah terdaftar', null, 409);
}


// simpan user baru
// pw harus diacak dulu pakai password_hash()
$password_hash = password_hash($password, PASSWORD_DEFAULT);

$insert_query = $database->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
$insert_query->execute([$name, $email, $password_hash]);

$new_user_id = (int) $database->lastInsertId();


// balas ke frontend
send_json(true, 'Registrasi berhasil, silakan login', [
    'id'    => $new_user_id,
    'name'  => $name,
    'email' => $email,
], 201);
