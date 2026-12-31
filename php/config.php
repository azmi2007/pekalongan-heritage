<?php
/**
 * Konfigurasi Database MySQL & Helper Session - Pekalongan Heritage
 * Sesuaikan kredensial DB dengan pengaturan Laragon / XAMPP / phpMyAdmin Anda.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
define('DB_PORT', (int)(getenv('DB_PORT') ?: 3307));
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') !== false ? getenv('DB_PASS') : '');
define('DB_NAME', getenv('DB_NAME') ?: 'test_db');

// Menonaktifkan exception fatal mentah agar kita bisa menampilkan pesan ramah
mysqli_report(MYSQLI_REPORT_OFF);

$conn = mysqli_init();
$db_error = null;

if ($conn) {
    // TiDB Cloud (port 4000) mewajibkan koneksi terenkripsi SSL
    if (DB_PORT === 4000) {
        mysqli_ssl_set($conn, NULL, NULL, NULL, NULL, NULL);
        $connected = @mysqli_real_connect($conn, DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT, NULL, MYSQLI_CLIENT_SSL);
    } else {
        $connected = @mysqli_real_connect($conn, DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT);
    }

    if (!$connected) {
        $db_error = mysqli_connect_error();
        $conn = null;
    } else {
        mysqli_set_charset($conn, 'utf8mb4');
    }
} else {
    $db_error = 'Gagal menginisialisasi koneksi MySQLi.';
}

/**
 * Helper escape output HTML untuk mencegah XSS
 */
function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

/**
 * Helper CSRF token sederhana untuk keamanan form CRUD
 */
function get_csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf_token(?string $token): bool
{
    return isset($_SESSION['csrf_token']) && is_string($token) && hash_equals($_SESSION['csrf_token'], $token);
}

/**
 * Helper Flash Message
 */
function set_flash(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function get_flash(): ?array
{
    if (!empty($_SESSION['flash'])) {
        $flash = $_SESSION['flash'];
        unset($_SESSION['flash']);
        return $flash;
    }
    return null;
}

/**
 * Helper navigasi HTML Bootstrap untuk seluruh halaman PHP
 */
function render_php_header(string $pageTitle, string $activeFile = ''): void
{
    $isLoggedIn = !empty($_SESSION['user_id']);
    $isDashboard = $activeFile === 'dashboard.php';
    ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= e($pageTitle) ?> — Pekalongan Heritage</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=Hanken+Grotesk:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../css/style.css">
    <?php if ($isDashboard): ?>
    <link rel="stylesheet" href="../css/signal-matrix-dashboard.css">
    <?php endif; ?>
    <link rel="stylesheet" href="../css/halftone-footer.css">
</head>
<body class="bs-archival<?= $isDashboard ? ' sm-dashboard-body' : '' ?>">
    <nav class="navbar navbar-expand-lg navbar-archival">
        <div class="container">
            <a class="navbar-brand brand-mark" href="../index.html">
                <span class="brand-badge-sm" aria-hidden="true">P</span>
                <span class="brand-title">Pekalongan</span>
                <span class="brand-sub">Heritage</span>
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#phpNav" aria-label="Toggle navigation">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="phpNav">
                <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
                    <li class="nav-item"><a class="nav-link" href="../index.html">Beranda</a></li>
                    <li class="nav-item"><a class="nav-link" href="../budaya.html">Budaya &amp; Kuliner</a></li>
                    <li class="nav-item"><a class="nav-link" href="../galeri.html">Galeri</a></li>
                    <li class="nav-item"><a class="nav-link" href="../interaktif.html">Rencana Kunjungan</a></li>
                    <li class="nav-item"><a class="nav-link" href="../daftar-kontak.html">Reservasi</a></li>
                    <li class="nav-item d-flex align-items-center"><span class="lang-switch" role="group" aria-label="Language"><button type="button" class="lang-btn is-active" data-lang="id" aria-pressed="true">ID</button><button type="button" class="lang-btn" data-lang="en" aria-pressed="false">EN</button></span></li>
                    <?php if ($isLoggedIn): ?>
                        <li class="nav-item"><a class="nav-link <?= $activeFile === 'dashboard.php' ? 'active' : '' ?>" href="dashboard.php">Dashboard</a></li>
                        <li class="nav-item"><a class="nav-link <?= $activeFile === 'users_crud.php' ? 'active' : '' ?>" href="users_crud.php">Anggota</a></li>
                        <li class="nav-item ms-lg-1"><a class="btn btn-outline-dark btn-sm" href="logout.php">Keluar</a></li>
                    <?php else: ?>
                        <li class="nav-item ms-lg-1"><a class="btn btn-dark btn-sm" href="login.php">Masuk</a></li>
                    <?php endif; ?>
                </ul>
            </div>
        </div>
    </nav>
    <main class="container<?= $isDashboard ? ' sm-main' : ' my-5' ?>">
    <?php
}

function render_php_footer(): void
{
    ?>
    </main>
    <footer class="hwf-root" data-wordmark="pekalongan" data-bg="#111A24" data-ink="#EDE5D6" data-warm="#D95F36" data-gap="6" data-crop="0.22" data-grain="0.5">
        <canvas aria-hidden="true"></canvas>
        <span class="hwf-sr">pekalongan</span>
        <div class="hwf-top">
            <div class="hwf-brand">
                <strong>Pekalongan Heritage</strong>
                <span>©2026 · Kawasan Jetayu, Pekalongan</span>
            </div>
            <nav class="hwf-col" aria-label="Jelajah">
                <h3>Jelajah</h3>
                <ul>
                    <li><a href="../index.html">Beranda</a></li>
                    <li><a href="../budaya.html">Budaya &amp; Kuliner</a></li>
                    <li><a href="../galeri.html">Galeri</a></li>
                </ul>
            </nav>
            <nav class="hwf-col" aria-label="Kunjungan">
                <h3>Kunjungan</h3>
                <ul>
                    <li><a href="../interaktif.html">Rencana Kunjungan</a></li>
                    <li><a href="../daftar-kontak.html">Reservasi</a></li>
                    <li><a href="../index.html#jadwal-kunjungan">Jadwal &amp; Tarif</a></li>
                </ul>
            </nav>
            <nav class="hwf-col" aria-label="Keanggotaan">
                <h3>Keanggotaan</h3>
                <ul>
                    <li><a href="login.php">Masuk</a></li>
                    <li><a href="register.php">Registrasi</a></li>
                    <li><a href="dashboard.php">Dashboard</a></li>
                </ul>
            </nav>
        </div>
        <div class="hwf-rule-wrap">
            <div class="hwf-rule">
                <button type="button" class="hwf-up">Kembali ke atas ↑</button>
            </div>
        </div>
    </footer>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="../js/halftone-footer.js"></script>
    <script src="../js/i18n.js"></script>
</body>
</html>
    <?php
}
