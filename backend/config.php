<?php
// config.php
// File ini dipanggil di baris paling atas SETIAP file API.
// Isinya: (1) pengaturan dasar, (2) sambungan ke database, (3) fungsi send_json().


// ---------- 1. PENGATURAN DASAR ----------

// Beritahu browser bahwa balasan kita berbentuk JSON
header('Content-Type: application/json');

// Izinkan frontend (alamat berbeda) untuk memanggil API ini
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Sebelum PUT/DELETE, browser kadang "mengetuk pintu" dulu pakai OPTIONS.
// Cukup stop di sini, tidak perlu jawaban apa-apa.
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}


// ---------- 2. FUNGSI send_json() ----------
// Dipakai untuk mengirim jawaban ke frontend, lalu menghentikan program.
// Bentuk jawaban selalu sama: success, message, data.
//   $success   = true kalau berhasil, false kalau gagal
//   $message   = pesan yang bisa ditampilkan ke pengguna
//   $data      = isi data (boleh kosong)
//   $http_code = kode status: 200 OK, 201 berhasil dibuat, 404 tidak ketemu, dst.

function send_json($success, $message, $data = null, $http_code = 200)
{
    http_response_code($http_code);

    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data'    => $data,
    ]);

    exit; // berhenti, jangan jalankan baris berikutnya
}


// ---------- 3. SAMBUNGAN KE DATABASE ----------

// Baca isi file .env (host, user, password database)
$env = parse_ini_file(__DIR__ . '/.env');

try {
    // $database = "jembatan" untuk bicara dengan MySQL
    $database = new PDO(
        "mysql:host={$env['DB_HOST']};dbname={$env['DB_NAME']};charset=utf8mb4",
        $env['DB_USER'],
        $env['DB_PASS']
    );

    // Kalau ada error SQL, program berhenti dan error bisa ditangkap
    $database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Hasil SELECT berupa array dengan nama kolom, contoh: $wallet['name']
    $database->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

} catch (PDOException $error) {
    send_json(false, 'Tidak bisa terhubung ke database', null, 500);
}


// ---------- 4. USER YANG SEDANG LOGIN ----------
// SEMENTARA dibuat 1 (Demo User di seed.sql) karena fitur login belum ada.
// Nanti kalau login sudah jadi, baris ini diganti dengan id user yang login.
$logged_in_user_id = 1;
