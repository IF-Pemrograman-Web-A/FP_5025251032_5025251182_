# Cara test backend

## Persiapan

1. Nyalakan Apache dan MySQL di XAMPP.
2. Import `database/schema.sql`, lalu `database/seed.sql` di phpMyAdmin (masing-masing sekali).
3. Salin `.env.example` menjadi `.env`, lalu isi user dan password MySQL.
4. Cek API hidup: buka `http://localhost/NAMA_FOLDER/backend/api/wallets/read.php`. Harus muncul JSON dengan pesan "Silakan login dulu".

## Tes otomatis (23 tes)

Butuh Node.js 18 atau lebih baru. Dari folder `backend`:

```
node --test tests/api.test.mjs
```

Kalau alamat API berbeda dari bawaan, atur `BASE_URL` dulu (PowerShell):

```
$env:BASE_URL="http://localhost/NAMA_FOLDER/backend"; node --test tests/api.test.mjs
```

Semua tes harus berstatus pass. Tes memakai email acak, jadi boleh dijalankan berulang kali.

## Postman

1. Import `postman/Penny.postman_collection.json`.
2. Ubah variabel `base_url` menjadi alamat API yang berakhir `/backend`, misalnya `http://localhost/NAMA_FOLDER/backend`.
3. Jalankan lewat Collection Runner. Urutannya sudah diatur: Register, Login, lalu sisanya. Token tersimpan otomatis.
