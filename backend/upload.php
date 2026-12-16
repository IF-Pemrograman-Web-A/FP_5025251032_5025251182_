<?php
// upload.php
// buat foto struk (dipakai api/transactions/create.php dan update.php).
// only jpg/png/webp, max 2 MB, nama file diacak.

// Simpan foto struk. If lolos validasi bakal return path-nya (contoh "uploads/receipts/ab12cd34.jpg")
// else/kalau tidak lolos, langsung balas 422 ke frontend dan program berhenti.
function save_receipt_image($uploaded_file)
{
    $max_size_in_bytes = 2 * 1024 * 1024; // 2 MB

    // ekstensi yang dipakai untuk nama file baru
    $allowed_types = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    ];

    // 1. cek berhasil upload
    if ($uploaded_file['error'] === UPLOAD_ERR_INI_SIZE || $uploaded_file['error'] === UPLOAD_ERR_FORM_SIZE) {
        send_json(false, 'Ukuran foto struk maksimal 2 MB', null, 422);
    }
    if ($uploaded_file['error'] !== UPLOAD_ERR_OK) {
        send_json(false, 'Foto struk gagal diunggah, coba lagi', null, 422);
    }

    // 2. cek ukuran
    if ($uploaded_file['size'] > $max_size_in_bytes) {
        send_json(false, 'Ukuran foto struk maksimal 2 MB', null, 422);
    }

    // 3. cek jenis file dari isi file (kalau dari eksistensi biasanya bisa dipalsukan)
    $real_type = mime_content_type($uploaded_file['tmp_name']);

    if (!isset($allowed_types[$real_type])) {
        send_json(false, 'Foto struk harus berformat JPG, PNG, atau WEBP', null, 422);
    }

    // 4. buat nama file acak supaya foto yang namanya sama tidak ketumpukkan
    $new_file_name = bin2hex(random_bytes(8)) . '.' . $allowed_types[$real_type];

    // 5. pindah ke folder uploads/receipts/
    $folder = __DIR__ . '/uploads/receipts/';
    if (!is_dir($folder)) {
        mkdir($folder, 0755, true);
    }

    if (!move_uploaded_file($uploaded_file['tmp_name'], $folder . $new_file_name)) {
        send_json(false, 'Foto struk gagal disimpan di server', null, 500);
    }

    return 'uploads/receipts/' . $new_file_name;
}

// delete file foto struk lama dari folder (struk diganti atau transaksi dihapus)
function delete_receipt_image($receipt_path)
{
    if (!$receipt_path) {
        return;
    }

    $file_path = __DIR__ . '/uploads/receipts/' . basename($receipt_path);

    if (is_file($file_path)) {
        unlink($file_path);
    }
}
