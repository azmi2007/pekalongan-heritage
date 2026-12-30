<?php
/**
 * Middleware Proteksi Session - Pekalongan Heritage
 * Mengarahkan pengunjung yang belum login ke halaman login.php
 */

require_once __DIR__ . '/config.php';

if (empty($_SESSION['user_id'])) {
    set_flash('warning', 'Silakan login terlebih dahulu untuk mengakses halaman tersebut.');
    header('Location: login.php');
    exit;
}
