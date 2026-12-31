<?php
/**
 * Registrasi Akun Member - Pekalongan Heritage
 * Input: Nama Lengkap, Email, Password, Konfirmasi Password (tanpa input username manual).
 * Kolom `username` di MySQL dibuat otomatis unik dari prefix email agar skema `test_db.users` tetap kompatibel.
 */

require_once __DIR__ . '/config.php';

$errors = [];
$old = [
    'name' => '',
    'email' => ''
];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $old['name'] = trim($_POST['name'] ?? '');
    $old['email'] = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';
    $confirmPassword = $_POST['confirm_password'] ?? '';
    $nameLen = function_exists('mb_strlen') ? mb_strlen($old['name'], 'UTF-8') : strlen($old['name']);

    if (!verify_csrf_token($_POST['csrf_token'] ?? null)) {
        $errors[] = 'Token keamanan tidak valid. Silakan muat ulang halaman dan coba lagi.';
    }
    if ($db_error || !$conn) {
        $errors[] = 'Koneksi database MySQL gagal: ' . ($db_error ?: 'server tidak merespons') . '. Pastikan MySQL berjalan di port ' . DB_PORT . ' dan database test_db sudah diimpor.';
    }

    if ($old['name'] === '' || $nameLen < 2) {
        $errors[] = 'Nama lengkap minimal 2 karakter.';
    }
    if (!filter_var($old['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Format alamat email tidak valid.';
    }
    if (strlen($password) < 6) {
        $errors[] = 'Password minimal 6 karakter.';
    }
    if ($password !== $confirmPassword) {
        $errors[] = 'Konfirmasi password tidak cocok.';
    }

    // Cek duplikasi email di MySQL
    if (empty($errors) && $conn) {
        $checkStmt = mysqli_prepare($conn, 'SELECT id FROM users WHERE email = ? LIMIT 1');
        if (!$checkStmt) {
            $errors[] = 'Query verifikasi email gagal disiapkan. Pastikan tabel users sudah diimpor.';
        } else {
            mysqli_stmt_bind_param($checkStmt, 's', $old['email']);
            mysqli_stmt_execute($checkStmt);
            mysqli_stmt_store_result($checkStmt);

            if (mysqli_stmt_num_rows($checkStmt) > 0) {
                $errors[] = 'Alamat email sudah terdaftar. Silakan masuk atau gunakan email lain.';
            }
            mysqli_stmt_close($checkStmt);
        }
    }

    // Buat username unik otomatis dari prefix email & simpan ke tabel users
    if (empty($errors) && $conn) {
        $emailPrefix = strstr($old['email'], '@', true) ?: 'member';
        $baseUsername = preg_replace('/[^a-zA-Z0-9_]/', '_', strtolower($emailPrefix));
        $baseUsername = trim($baseUsername, '_') ?: 'member';
        $baseUsername = substr($baseUsername, 0, 40);

        $generatedUsername = $baseUsername;
        $suffix = 1;
        $attempts = 0;
        while ($attempts < 25) {
            $attempts++;
            $uStmt = mysqli_prepare($conn, 'SELECT id FROM users WHERE username = ? LIMIT 1');
            if (!$uStmt) {
                $errors[] = 'Gagal memeriksa ketersediaan username otomatis.';
                break;
            }
            mysqli_stmt_bind_param($uStmt, 's', $generatedUsername);
            mysqli_stmt_execute($uStmt);
            mysqli_stmt_store_result($uStmt);
            $exists = mysqli_stmt_num_rows($uStmt) > 0;
            mysqli_stmt_close($uStmt);

            if (!$exists) {
                break;
            }
            $suffix++;
            $generatedUsername = $attempts < 20
                ? substr($baseUsername, 0, 38) . '_' . $suffix
                : substr($baseUsername, 0, 35) . '_' . bin2hex(random_bytes(3));
        }

        if (empty($errors)) {
            $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
            $defaultRole = 'Pengunjung';

            $insertStmt = mysqli_prepare(
                $conn,
                'INSERT INTO users (name, username, email, password, role) VALUES (?, ?, ?, ?, ?)'
            );
            if (!$insertStmt) {
                $errors[] = 'Query pendaftaran gagal disiapkan. Pastikan tabel users sudah diimpor.';
            } else {
                mysqli_stmt_bind_param(
                    $insertStmt,
                    'sssss',
                    $old['name'],
                    $generatedUsername,
                    $old['email'],
                    $hashedPassword,
                    $defaultRole
                );

                if (mysqli_stmt_execute($insertStmt)) {
                    mysqli_stmt_close($insertStmt);
                    set_flash('success', 'Registrasi berhasil! Silakan masuk menggunakan email dan password Anda.');
                    header('Location: login.php');
                    exit;
                } else {
                    $errno = mysqli_errno($conn);
                    if ($errno === 1062) {
                        $errors[] = 'Alamat email sudah terdaftar. Silakan masuk atau gunakan email lain.';
                    } else {
                        $errors[] = 'Gagal menyimpan data pengguna. Silakan coba lagi beberapa saat.';
                    }
                    mysqli_stmt_close($insertStmt);
                }
            }
        }
    }
}

$csrf = get_csrf_token();
render_php_header('Registrasi Anggota', 'register.php');
?>

<div class="auth-shell">
    <aside class="auth-visual-card" style="background: var(--mesh-sogan);">
        <img src="../assets/images/kampung-batik.jpg" alt="" aria-hidden="true">
        <span class="auth-visual-scrim" aria-hidden="true"></span>
        <span class="auth-visual-grain" aria-hidden="true"></span>
        <div class="auth-visual-inner">
            <span class="hero-eyebrow" style="margin-bottom: 0;">
                <span class="hero-eyebrow-dot" aria-hidden="true"></span>
                Keanggotaan Baru
            </span>
        </div>
        <div class="auth-visual-inner">
            <h2>Ikut menjaga jejak <em>batik</em> pesisiran.</h2>
            <p class="mb-0">Buat akun dalam hitungan detik menggunakan nama lengkap, alamat email, dan password.</p>
        </div>
    </aside>

    <section class="auth-form-card">
        <div class="auth-tabs" role="tablist" aria-label="Autentikasi">
            <a href="login.php" class="auth-tab" role="tab" aria-selected="false">Masuk</a>
            <span class="auth-tab is-active" role="tab" aria-selected="true">Registrasi</span>
        </div>

        <h1 class="h2 mb-1">Daftar akun anggota</h1>
        <p class="small text-muted mb-4">Cukup isi data di bawah ini untuk langsung bergabung.</p>

        <?php if (!empty($errors)): ?>
            <div class="alert alert-danger">
                <ul class="mb-0 ps-3">
                    <?php foreach ($errors as $err): ?>
                        <li><?= e($err) ?></li>
                    <?php endforeach; ?>
                </ul>
            </div>
        <?php endif; ?>

        <form method="POST" action="register.php" novalidate>
            <input type="hidden" name="csrf_token" value="<?= e($csrf) ?>">
            <div class="mb-3">
                <label for="name" class="form-label small fw-semibold">Nama Lengkap</label>
                <input type="text" id="name" name="name" class="form-control" value="<?= e($old['name']) ?>" placeholder="Contoh: Dewi Kartika" required>
            </div>
            <div class="mb-3">
                <label for="email" class="form-label small fw-semibold">Email</label>
                <input type="email" id="email" name="email" class="form-control" value="<?= e($old['email']) ?>" placeholder="dewi@pekalongan.id" required>
            </div>
            <div class="mb-3">
                <label for="password" class="form-label small fw-semibold">Password</label>
                <input type="password" id="password" name="password" class="form-control" placeholder="Minimal 6 karakter" required>
            </div>
            <div class="mb-4">
                <label for="confirm_password" class="form-label small fw-semibold">Konfirmasi Password</label>
                <input type="password" id="confirm_password" name="confirm_password" class="form-control" placeholder="Ulangi password" required>
            </div>
            <button type="submit" class="btn btn-dark w-100 py-2 fw-semibold">Buat Akun</button>
        </form>
    </section>
</div>

<?php render_php_footer(); ?>
