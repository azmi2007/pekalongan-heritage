<?php
/**
 * Dashboard Terproteksi Session - Pekalongan Heritage
 */

require_once __DIR__ . '/auth_check.php';

$totalUsers = 0;
if ($conn) {
    $res = mysqli_query($conn, 'SELECT COUNT(*) AS total FROM users');
    if ($res) {
        $row = mysqli_fetch_assoc($res);
        $totalUsers = (int)$row['total'];
    }
}

$flash = get_flash();
render_php_header('Dashboard Member', 'dashboard.php');
?>

<?php if ($flash): ?>
    <div class="alert alert-<?= e($flash['type']) ?>"><?= e($flash['message']) ?></div>
<?php endif; ?>

<div class="p-4 p-md-5 mb-4 rounded-3 bg-heritage-indigo text-white">
    <h1 class="text-white h2 mb-2">Sugeng rawuh, <?= e($_SESSION['user_name']) ?>.</h1>
    <p class="mb-0 text-light">
        Masuk sebagai <strong><?= e($_SESSION['user_username']) ?></strong> (<?= e($_SESSION['user_email']) ?>) — Peran: <span class="badge bg-light text-dark"><?= e($_SESSION['user_role']) ?></span>
    </p>
</div>

<div class="row g-4 mb-4">
    <div class="col-md-4">
        <div class="card h-100">
            <div class="card-body">
                <h2 class="h6 text-muted">Total Member Terdaftar</h2>
                <p class="display-6 fw-normal text-dark mb-1" style="font-family: 'Newsreader', serif;"><?= $totalUsers ?></p>
                <p class="small text-muted mb-0">Data langsung dari tabel <code>test_db.users</code>.</p>
            </div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="card h-100">
            <div class="card-body">
                <h2 class="h6 text-muted">Manajemen Data (CRUD)</h2>
                <p class="small text-muted">Tambah, cari, ubah, dan hapus data pengguna dengan prepared statement MySQLi.</p>
                <a href="users_crud.php" class="btn btn-dark btn-sm">Buka CRUD Users</a>
            </div>
        </div>
    </div>
    <div class="col-md-4">
        <div class="card h-100">
            <div class="card-body">
                <h2 class="h6 text-muted">Keamanan Akun</h2>
                <p class="small text-muted">Autentikasi menggunakan <code>password_hash()</code>, <code>password_verify()</code>, dan regenerasi session ID.</p>
                <a href="logout.php" class="btn btn-outline-danger btn-sm">Keluar &amp; Hapus Session</a>
            </div>
        </div>
    </div>
</div>

<div class="card">
    <div class="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
            <h2 class="h5 mb-1">Akses Cepat Halaman Pekalongan Heritage</h2>
            <p class="small text-muted mb-0">Jelajahi halaman frontend yang terhubung langsung dengan portal ini.</p>
        </div>
        <div class="d-flex flex-wrap gap-2">
            <a href="../index.html" class="btn btn-light border btn-sm">Beranda</a>
            <a href="../budaya.html" class="btn btn-light border btn-sm">Budaya &amp; Kuliner</a>
            <a href="../galeri.html" class="btn btn-light border btn-sm">Galeri</a>
            <a href="../interaktif.html" class="btn btn-light border btn-sm">Rencana Kunjungan</a>
            <a href="../daftar-kontak.html" class="btn btn-light border btn-sm">Reservasi</a>
            <a href="basic_demo.php" class="btn btn-secondary btn-sm">Data &amp; Uji HTTP</a>
        </div>
    </div>
</div>

<?php render_php_footer(); ?>
