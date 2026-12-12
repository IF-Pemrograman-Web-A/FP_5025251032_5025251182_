-- MochiSpend - schema.sql
-- Untuk tahap ini baru tabel users dan wallets.
-- (categories & transactions ditambahkan nanti)

CREATE DATABASE IF NOT EXISTS FP_PWEB;
USE FP_PWEB;

DROP TABLE IF EXISTS wallets;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE wallets (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  user_id         INT NOT NULL,
  name            VARCHAR(50) NOT NULL,
  type            ENUM('cash', 'bank', 'e-wallet') NOT NULL,
  initial_balance DECIMAL(15,2) NOT NULL DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
