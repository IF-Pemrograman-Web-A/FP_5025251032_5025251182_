-- MochiSpend - seed.sql (data contoh)
-- Jalankan SETELAH schema.sql. Password akun demo: password123
USE FP_PWEB;

INSERT INTO users (id, name, email, password_hash) VALUES
(1, 'Demo User', 'demo@mochispend.test', '$2y$10$nwu3mE1243KzK/35zbk0PeW0pSmzjb0S8GMedDyfr2tjnlNwVgYxO');

INSERT INTO wallets (user_id, name, type, initial_balance) VALUES
(1, 'Dompet Tunai', 'cash',      500000),
(1, 'BCA',          'bank',     2000000),
(1, 'GoPay',        'e-wallet',  150000);
