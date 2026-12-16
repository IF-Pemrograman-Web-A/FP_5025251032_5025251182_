# Penny – Backend (PHP + MySQL)

REST API untuk aplikasi pencatat keuangan **Penny** (tema T3 – Financial Tracker).
Backend memakai **PHP 8 + MySQL (PDO)**, satu file per aksi (contoh `api/wallets/create.php`), tanpa framework.

## Fitur
- Register, login, logout (token), data setiap akun terpisah
- CRUD **Wallets**, **Categories**, **Transactions**
- Saldo dompet dihitung otomatis (saldo awal + pemasukan − pengeluaran)
- Filter transaksi berdasarkan dompet, kategori, rentang tanggal
- Upload foto struk (JPG/PNG/WEBP, maksimal 2 MB, dicek dari isi file)
- Ringkasan dashboard: total saldo, pemasukan, pengeluaran, total per kategori, total per bulan

## ERD
![ERD](docs/erd.png)

## Struktur folder
```
backend/
├── config.php          # sambungan database, send_json(), get_logged_in_user_id(), fungsi bantu
├── upload.php          # fungsi simpan / hapus foto struk
├── .env.example        # contoh isi .env (.env asli TIDAK di-commit)
├── api/
│   ├── auth/           # register.php, login.php, logout.php
│   ├── wallets/        # create, read, update, delete
│   ├── categories/     # create, read, update, delete
│   ├── transactions/   # create, read, update, delete
│   └── dashboard/      # summary.php
├── database/           # schema.sql, seed.sql
├── uploads/receipts/   # foto struk yang diunggah
├── postman/            # koleksi Postman
├── tests/              # tes otomatis (Node)
└── docs/               # erd.png
```

## Cara menjalankan di komputer sendiri (XAMPP)
1. Nyalakan **Apache** dan **MySQL** di XAMPP.
2. Taruh repo di `htdocs` (contoh folder `htdocs/FP_PWEB`, sehingga API ada di `http://localhost/FP_PWEB/backend`).
3. Di phpMyAdmin, import `backend/database/schema.sql`, lalu `backend/database/seed.sql` (masing-masing **sekali** saja).
4. Salin `backend/.env.example` menjadi `backend/.env`, isi user dan password MySQL (di XAMPP biasanya `root` dan kosong).
5. Cek: buka `http://localhost/FP_PWEB/backend/api/wallets/read.php` → harus muncul pesan "Silakan login dulu" (JSON 401).

**Akun demo:** `demo@penny.test` / `password123` (sudah punya 3 dompet, 4 kategori, 6 transaksi).

## Cara test
**Tes otomatis (23 tes)** – butuh Node.js 18 atau lebih baru, dan XAMPP menyala. Dari folder `backend`:
```
node --test tests/api.test.mjs
```
Kalau alamat API-nya berbeda (PowerShell):
```
$env:BASE_URL="http://localhost/NAMA_FOLDER/backend"; node --test tests/api.test.mjs
```
Tes memakai email acak, jadi boleh dijalankan berulang kali.

**Postman** – import `postman/Penny.postman_collection.json`, ubah variabel `base_url` bila perlu, lalu jalankan lewat Collection Runner (urutan sudah benar: Register → Login → …).

## Format response
```json
{ "success": true, "message": "Daftar dompet", "data": [ ... ] }
```
Kode status: 200 OK, 201 dibuat, 400 data kurang, 401 belum login, 404 tidak ditemukan, 405 method salah, 409 bentrok (email kembar / data masih dipakai), 422 data tidak valid, 500 error server.

## Autentikasi
Semua endpoint selain register dan login wajib header `X-Auth-Token: <token dari login>`.

## Daftar endpoint

| Aksi | Method | URL | Data yang dikirim |
|---|---|---|---|
| Register | POST | `/api/auth/register.php` | JSON `{name, email, password}` |
| Login | POST | `/api/auth/login.php` | JSON `{email, password}` → balasan `data.token` |
| Logout | POST | `/api/auth/logout.php` | – |
| Dompet: lihat | GET | `/api/wallets/read.php` (`?id=`) | – (tiap dompet membawa `balance`) |
| Dompet: tambah | POST | `/api/wallets/create.php` | JSON `{name, type, initial_balance}` (`type`: cash/bank/e-wallet) |
| Dompet: ubah | PUT | `/api/wallets/update.php?id=` | JSON sama seperti tambah |
| Dompet: hapus | DELETE | `/api/wallets/delete.php?id=` | – (409 bila masih punya transaksi) |
| Kategori: lihat | GET | `/api/categories/read.php` (`?id=`, `?type=income\|expense`) | – |
| Kategori: tambah | POST | `/api/categories/create.php` | JSON `{name, type}` (`type`: income/expense) |
| Kategori: ubah | PUT | `/api/categories/update.php?id=` | JSON `{name, type}` |
| Kategori: hapus | DELETE | `/api/categories/delete.php?id=` | – (409 bila masih dipakai transaksi) |
| Transaksi: lihat | GET | `/api/transactions/read.php` | filter opsional: `?id=`, `?wallet_id=`, `?category_id=`, `?start_date=`, `?end_date=` (format `YYYY-MM-DD`) |
| Transaksi: tambah | POST | `/api/transactions/create.php` | **FormData** (atau JSON): `wallet_id, category_id, type, amount, transaction_date, description`, file `receipt` (opsional) |
| Transaksi: ubah | **POST** | `/api/transactions/update.php?id=` | FormData seperti tambah. `receipt` baru = ganti foto, `remove_receipt=1` = hapus foto |
| Transaksi: hapus | DELETE | `/api/transactions/delete.php?id=` | – (foto struk ikut terhapus) |
| Dashboard | GET | `/api/dashboard/summary.php` | filter opsional `wallet_id`, `start_date`, `end_date` |

Catatan penting untuk frontend:
- **Ubah transaksi memakai POST**, bukan PUT, karena PHP tidak bisa membaca file upload dari PUT.
- Saat memakai `FormData`, **jangan** menulis header `Content-Type` sendiri (browser mengisi otomatis).
- Angka uang dari MySQL datang sebagai teks (`"150000.00"`), pakai `Number(...)` sebelum dihitung.
- Foto struk ditampilkan dari `API_URL + '/' + receipt_path`.
- Balasan dashboard: `total_balance`, `total_income`, `total_expense` (angka), `per_category` (`[{name, type, total}]`, filter `type === 'expense'` untuk grafik pengeluaran), `per_month` (`[{month: '2026-12', income, expense}]`).

## Keamanan
- Password disimpan dengan `password_hash()`, dicek dengan `password_verify()`.
- Semua query memakai prepared statement, dan setiap query data memakai `AND user_id = ?` sehingga akun lain tidak bisa melihat atau mengubah data kita.
- File `.env` tidak ada di repo (ada di `.gitignore`).
- Upload struk: tipe dicek dari isi file, maksimal 2 MB, nama file diacak.
