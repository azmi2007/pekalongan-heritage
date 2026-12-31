<?php
/**
 * Status Session Ringkas (JSON) - Pekalongan Heritage
 * Digunakan oleh halaman HTML publik agar navigasi tetap menampilkan
 * Dashboard & Keluar selama pengguna masih login (tanpa harus logout).
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$loggedIn = !empty($_SESSION['user_id']);

if (!$loggedIn) {
    echo json_encode(['logged_in' => false]);
    exit;
}

echo json_encode([
    'logged_in' => true,
    'name' => (string)($_SESSION['user_name'] ?? ''),
    'username' => (string)($_SESSION['user_username'] ?? ''),
    'role' => (string)($_SESSION['user_role'] ?? 'Pengunjung'),
]);
exit;
