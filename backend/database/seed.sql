-- Penny - seed.sql (data contoh)
-- Jalankan setelah schema.sql, dan hanya sekali
-- Akun buat testing: demo@penny.test  | password: password123
USE FP_PWEB;

INSERT INTO users (id, name, email, password_hash) VALUES
(1, 'Demo User', 'demo@penny.test', '$2y$10$nwu3mE1243KzK/35zbk0PeW0pSmzjb0S8GMedDyfr2tjnlNwVgYxO');

INSERT INTO wallets (id, user_id, name, type, initial_balance) VALUES
(1, 1, 'Dompet Tunai', 'cash',      500000),
(2, 1, 'BCA',          'bank',     2000000),
(3, 1, 'GoPay',        'e-wallet',  150000);

INSERT INTO categories (id, user_id, name, type) VALUES
(1, 1, 'Gaji',        'income'),
(2, 1, 'Makanan',     'expense'),
(3, 1, 'Transportasi','expense'),
(4, 1, 'Hiburan',     'expense');

INSERT INTO transactions (user_id, wallet_id, category_id, type, amount, description, transaction_date) VALUES
(1, 2, 1, 'income',  5000000, 'Gaji November',        '2026-11-25'),
(1, 1, 2, 'expense',   45000, 'Makan siang',          '2026-11-28'),
(1, 3, 3, 'expense',   20000, 'Ojek ke kampus',       '2026-12-01'),
(1, 2, 4, 'expense',  120000, 'Nonton bioskop',       '2026-12-05'),
(1, 1, 2, 'expense',   60000, 'Makan malam bersama',  '2026-12-08'),
(1, 2, 1, 'income',   750000, 'Freelance desain',     '2026-12-10');
