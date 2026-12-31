<?php
/**
 * Redirect ke tab Anggota di Dashboard - Pekalongan Heritage
 * Seluruh fitur CRUD Anggota kini terintegrasi langsung di php/dashboard.php?tab=anggota.
 */

require_once __DIR__ . '/auth_check.php';

$params = ['tab' => 'anggota'];
if (!empty($_GET['q'])) {
    $params['q'] = trim((string)$_GET['q']);
}
if (!empty($_GET['page'])) {
    $params['page'] = max(1, (int)$_GET['page']);
}
if (!empty($_GET['role'])) {
    $params['role'] = trim((string)$_GET['role']);
}

header('Location: dashboard.php?' . http_build_query($params));
exit;
