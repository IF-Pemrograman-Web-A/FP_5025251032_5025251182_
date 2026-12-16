-- Penny - schema.sql (FINAL)
-- Isi: 4 tabel -> users, wallets, categories, transactions
-- tutoriql: import schema.sql dulu, lalu seed.sql (masing-masing sekali saja).
-- hosting: hosting biasanya melarang CREATE DATABASE dan USE.
-- jadi untuk di hosting, hapus 2 baris di bawah ini dari copy an file yang di import.

CREATE DATABASE IF NOT EXISTS FP_PWEB;
USE FP_PWEB;

-- hapus tabel lama
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS wallets;
DROP TABLE IF EXISTS users;


-- 1. users : akun pengguna
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  api_token     VARCHAR(64) NULL,          -- token login (diisi saat login, dikosongkan saat logout)
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. wallets : dompet milik user
CREATE TABLE wallets (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL,
  name            VARCHAR(50) NOT NULL,
  type            ENUM('cash', 'bank', 'e-wallet') NOT NULL,
  initial_balance DECIMAL(15,2) NOT NULL DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. categories : kategori pemasukan/pengeluaran milik user
CREATE TABLE categories (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name    VARCHAR(50) NOT NULL,
  type    ENUM('income', 'expense') NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. transactions : catatan pemasukan/pengeluaran
--    wallet dan category yang masih dipakai nggak bisa dihapus (RESTRICT)
CREATE TABLE transactions (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT NOT NULL,
  wallet_id        INT NOT NULL,
  category_id      INT NOT NULL,
  type             ENUM('income', 'expense') NOT NULL,
  amount           DECIMAL(15,2) NOT NULL,
  description      VARCHAR(255) NULL,
  transaction_date DATE NOT NULL,
  receipt_path     VARCHAR(255) NULL,        -- foto struk (misalnya uploads/receipts/a1b2c3.jpg)
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)     REFERENCES users(id)      ON DELETE CASCADE,
  FOREIGN KEY (wallet_id)   REFERENCES wallets(id)    ON DELETE RESTRICT,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
);
