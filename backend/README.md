# MochiSpend – Backend

API PHP + MySQL untuk MochiSpend. Tahap sekarang: **CRUD Wallets**.

## Cara menjalankan

1. Import ke phpMyAdmin: `database/schema.sql` lalu `database/seed.sql`
2. Salin `.env.example` jadi `.env`, isi user/password MySQL
3. Dari folder `backend`: `php -S localhost:8000`
   (atau taruh folder di `htdocs` XAMPP)
4. Buka `http://localhost:8000/api/wallets/read.php`

## Endpoint Wallets

| Aksi   | Method | URL                              | Body JSON |
|--------|--------|----------------------------------|-----------|
| Lihat semua | GET | `/api/wallets/read.php`        | – |
| Lihat 1     | GET | `/api/wallets/read.php?id=2`   | – |
| Tambah | POST   | `/api/wallets/create.php`        | `{"name":"OVO","type":"e-wallet","initial_balance":75000}` |
| Ubah   | PUT    | `/api/wallets/update.php?id=2`   | sama seperti tambah |
| Hapus  | DELETE | `/api/wallets/delete.php?id=2`   | – |

`type` harus salah satu: `cash`, `bank`, `e-wallet`

## Format response

```json
{ "success": true, "message": "Daftar dompet", "data": [ ... ] }
```

## Contoh dari frontend (JavaScript)

```js
// Lihat semua dompet
const res = await fetch('http://localhost:8000/api/wallets/read.php');
const json = await res.json();   // json.data = array dompet

// Tambah dompet
await fetch('http://localhost:8000/api/wallets/create.php', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'OVO', type: 'e-wallet', initial_balance: 75000 })
});
```
