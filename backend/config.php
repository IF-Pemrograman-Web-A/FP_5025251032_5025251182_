<?php
// config.php
// dipanggil di baris paling atas all file API.
// (1) pengaturan dasar, (2) sambungan ke database, (3) fungsi send_json().


// (1) pengaturan dasar

// buat ngasih tau browser, tipe balasannya pakai JSON
header('Content-Type: application/json');

// izinkan frontend (alamat berbeda) buat manggil API ini
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Auth-Token');

// jawaban untuk request 'OPTIONS' dari browser
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}


// send_json() dipakai buat mengirim jawaban ke frontend, lalu nge stop programnya.
// answer: success, message, data.
//   $success   = true kalau berhasil, false kalau gagal
//   $message   = pesan yg bisa ditampilkan ke user
//   $data      = isi data (boleh kosong)
//   $http_code = kode status (200 OK, 201 berhasil dibuat, 404 tidak ketemu, dll)

function send_json($success, $message, $data = null, $http_code = 200)
{
    http_response_code($http_code);

    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data'    => $data,
    ]);

    exit;
}


// (2) sambungan ke database

// membaca isi file .env (host, user, password database)
$env = parse_ini_file(__DIR__ . '/.env');

try {
    // $database = buat bisa connect ke MySQL
    $database = new PDO(
        "mysql:host={$env['DB_HOST']};dbname={$env['DB_NAME']};charset=utf8mb4",
        $env['DB_USER'],
        $env['DB_PASS']
    );

    // kalau ada error SQL, program berhenti dan error bisa ditangkap
    $database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // hasil 'SELECT' dibaca pakai nama kolom: $wallet['name']
    $database->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

} catch (PDOException $error) {
    send_json(false, 'Tidak bisa terhubung ke database', null, 500);
}


// get_logged_in_user_id()
// Dipanggil di file API yang HARUS login (wallets, categories, dst).
// cara kerjanya:
//   1. Frontend mengirim token lewat header "X-Auth-Token" (token didapat saat login)
//   2. Dicari user yang punya token itu di tabel users
//   3. if ketemu : return id user tersebut, else: langsung balas 401 (belum login) dan program berhenti

function get_logged_in_user_id($database)
{
    // Header "X-Auth-Token" di PHP terbaca sebagai $_SERVER['HTTP_X_AUTH_TOKEN']
    $token = $_SERVER['HTTP_X_AUTH_TOKEN'] ?? '';

    if ($token === '') {
        send_json(false, 'Silakan login dulu', null, 401);
    }

    $select_query = $database->prepare('SELECT id FROM users WHERE api_token = ?');
    $select_query->execute([$token]);
    $user = $select_query->fetch();

    if (!$user) {
        send_json(false, 'Token tidak valid, silakan login lagi', null, 401);
    }

    return (int) $user['id'];
}


// get_request_data()
// Mengambil data kiriman frontend:
//   - JSON (dibaca dari php://input)
//   - form/FormData (dibaca dari $_POST (dipakai saat ada upload foto))
// data kirimannya selalu array, jadi bisa langsung dipakai: $data['name'] ?? ''

function get_request_data()
{
    $content_type = $_SERVER['CONTENT_TYPE'] ?? '';

    if (strpos($content_type, 'application/json') !== false) {
        $json_data = json_decode(file_get_contents('php://input'), true);
        return is_array($json_data) ? $json_data : [];
    }

    return $_POST;
}


// is_valid_date()
// true kalau teks berbentuk tanggal asli dengan format YYYY-MM-DD (misalnya 2026-12-15)

function is_valid_date($date_text)
{
    $date = DateTime::createFromFormat('Y-m-d', $date_text);
    return $date && $date->format('Y-m-d') === $date_text;
}
