<?php
/**
 * Demo Materi PHP Dasar:
 * - Variabel, tipe data, echo
 * - Array asosiatif
 * - Super global $_GET dan $_POST
 * - Form login sederhana dengan validasi kredensial statis (simulasi materi dasar)
 */

require_once __DIR__ . '/config.php';

// 1. Variabel & tipe data dasar
$namaKota = "Pekalongan";               // String
$tahunUnesco = 2014;                    // Integer
$hargaTiketMuseum = 7000.0;             // Float
$bukaHariIni = true;                    // Boolean

// 2. Array asosiatif profil Pekalongan Heritage
$profilWarisan = [
    "julukan" => "Kota Batik Dunia",
    "provinsi" => "Jawa Tengah",
    "motif_ikonik" => "Jlamprang & Buketan",
    "kuliner_khas" => "Nasi Megono & Soto Tauto",
    "kawasan_sejarah" => "Kota Lama Jetayu"
];

// 3. Superglobal $_GET (filter motif/kategori)
$kataKunciGet = trim($_GET['cari'] ?? '');

// 4. Form login statis sederhana via $_POST (HANYA simulasi materi dasar)
$pesanStaticLogin = null;
$tipeStaticLogin = 'info';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['aksi']) && $_POST['aksi'] === 'login_statis') {
    $userStatis = trim($_POST['static_user'] ?? '');
    $passStatis = $_POST['static_pass'] ?? '';

    if ($userStatis === 'heritage' && $passStatis === 'batik123') {
        $tipeStaticLogin = 'success';
        $pesanStaticLogin = "Login simulasi statis BERHASIL! Selamat datang, " . e($userStatis) . ". (Untuk autentikasi nyata berbasis MySQL &amp; password_hash, gunakan halaman Login Utama.)";
    } else {
        $tipeStaticLogin = 'danger';
        $pesanStaticLogin = "Login simulasi statis GAGAL. Coba username: <code>heritage</code> &amp; password: <code>batik123</code>.";
    }
}

render_php_header('Demo PHP Dasar & HTTP', 'basic_demo.php');
?>

<div class="mb-4 pb-3 border-bottom">
    <h1 class="mb-1">Latihan PHP Dasar</h1>
    <p class="text-muted mb-0">Contoh variabel, tipe data, <code>echo</code>, array asosiatif, <code>$_GET</code>, <code>$_POST</code>, dan login statis sederhana.</p>
</div>

<div class="row g-4">
    <!-- Panel 1: Variabel, tipe data & array asosiatif -->
    <div class="col-lg-6">
        <div class="card h-100">
            <div class="card-header bg-heritage-indigo text-white fw-semibold">1. Variabel, Tipe Data, echo &amp; Array Asosiatif</div>
            <div class="card-body">
                <?php
                echo "<p><strong>Kota:</strong> " . e($namaKota) . " (<code>" . gettype($namaKota) . "</code>)</p>";
                echo "<p><strong>Tahun UNESCO:</strong> " . e((string)$tahunUnesco) . " (<code>" . gettype($tahunUnesco) . "</code>)</p>";
                echo "<p><strong>Tiket Museum:</strong> Rp " . number_format($hargaTiketMuseum, 0, ',', '.') . " (<code>" . gettype($hargaTiketMuseum) . "</code>)</p>";
                echo "<p><strong>Buka Hari Ini:</strong> " . ($bukaHariIni ? 'Ya' : 'Tidak') . " (<code>" . gettype($bukaHariIni) . "</code>)</p>";
                ?>
                <hr>
                <h2 class="h6 fw-bold">Data Array Asosiatif (<code>$profilWarisan</code>)</h2>
                <ul class="list-group list-group-flush">
                    <?php foreach ($profilWarisan as $label => $nilai): ?>
                        <li class="list-group-item d-flex justify-content-between px-0">
                            <span class="text-muted"><?= e(ucwords(str_replace('_', ' ', $label))) ?></span>
                            <strong><?= e($nilai) ?></strong>
                        </li>
                    <?php endforeach; ?>
                </ul>
            </div>
        </div>
    </div>

    <!-- Panel 2: $_GET & Login Statis $_POST -->
    <div class="col-lg-6">
        <div class="card mb-4">
            <div class="card-header bg-heritage-sogan text-white fw-semibold">2. Demonstrasi Superglobal <code>$_GET</code></div>
            <div class="card-body">
                <form method="GET" action="basic_demo.php" class="d-flex gap-2">
                    <input type="text" name="cari" class="form-control" placeholder="Ketik kata kunci (mis. Jlamprang)..." value="<?= e($kataKunciGet) ?>">
                    <button type="submit" class="btn btn-primary">Kirim GET</button>
                </form>
                <?php if ($kataKunciGet !== ''): ?>
                    <div class="alert alert-info mt-3 mb-0">
                        Parameter URL diterima: <code>$_GET['cari'] = "<?= e($kataKunciGet) ?>"</code>
                    </div>
                <?php endif; ?>
            </div>
        </div>

        <div class="card">
            <div class="card-header bg-heritage-indigo text-white fw-semibold">3. Simulasi Form Login Statis (<code>$_POST</code>)</div>
            <div class="card-body">
                <p class="small text-muted">Akun demo statis: username <code>heritage</code>, password <code>batik123</code>.</p>
                <?php if ($pesanStaticLogin !== null): ?>
                    <div class="alert alert-<?= e($tipeStaticLogin) ?>"><?= $pesanStaticLogin ?></div>
                <?php endif; ?>
                <form method="POST" action="basic_demo.php">
                    <input type="hidden" name="aksi" value="login_statis">
                    <div class="mb-3">
                        <label for="static_user" class="form-label">Username</label>
                        <input type="text" id="static_user" name="static_user" class="form-control" placeholder="heritage" required>
                    </div>
                    <div class="mb-3">
                        <label for="static_pass" class="form-label">Password</label>
                        <input type="password" id="static_pass" name="static_pass" class="form-control" placeholder="batik123" required>
                    </div>
                    <button type="submit" class="btn btn-success">Uji Login Statis</button>
                    <a href="login.php" class="btn btn-outline-primary ms-2">Ke Login MySQL Asli</a>
                </form>
            </div>
        </div>
    </div>
</div>

<?php render_php_footer(); ?>
