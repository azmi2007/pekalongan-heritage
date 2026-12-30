-- ==========================================================================
-- DATABASE MYSQL: PEKALONGAN HERITAGE (database/database.sql)
-- Impor file ini melalui phpMyAdmin atau MySQL CLI.
-- ==========================================================================

CREATE DATABASE IF NOT EXISTS test_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE test_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'Pengunjung',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Data contoh awal (password sudah di-hash menggunakan PHP password_hash() bcrypt)
-- Akun demo:
--   1. admin   / admin123        (Peran: Admin)
--   2. kurator / pekalongan2026  (Peran: Kurator)
--   3. tamu    / tamu123         (Peran: Pengunjung)
INSERT INTO users (name, username, email, password, role) VALUES
    ('Administrator Heritage', 'admin', 'admin@pekalongan.id', '$2y$10$vTve3VwPmCn4e.ksI0IDW.RISRqGckf9CiWUprj.kwd1FR9MrdFAW', 'Admin'),
    ('Raden Ayu Sekar', 'kurator', 'kurator@pekalongan.id', '$2y$10$VsQ4M/mfBkpIJgv.IDVMZ.ylb9Rg4CsfdDNhqhx03sogxQ8rEBDl6', 'Kurator'),
    ('Tamu Batik Pekalongan', 'tamu', 'tamu@pekalongan.id', '$2y$10$uweFTCyCj5aWI.2JNx8QTuq9y9.SPYtzp6GKgb2nYLQWdSFK5nl9C', 'Pengunjung')
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    email = VALUES(email),
    role = VALUES(role);
