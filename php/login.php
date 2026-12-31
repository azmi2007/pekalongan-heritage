<?php
/**
 * Login Member - Pekalongan Heritage
 * SELECT user, verifikasi password_verify(), $_SESSION, serta contoh Cookie "Ingat Username" (Sesi 12).
 */

require_once __DIR__ . '/config.php';

if (!empty($_SESSION['user_id'])) {
    header('Location: dashboard.php');
    exit;
}

$error = null;
$rememberedUser = $_COOKIE['heritage_remember_user'] ?? '';
$identifierValue = $rememberedUser;
$flash = get_flash();

if (isset($_GET['status']) && $_GET['status'] === 'logout') {
    $flash = ['type' => 'info', 'message' => 'Anda telah berhasil logout dan session telah dihapus.'];
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $identifier = trim($_POST['identifier'] ?? '');
    $identifierValue = $identifier;
    $password = $_POST['password'] ?? '';
    $remember = isset($_POST['remember']);

    if (!verify_csrf_token($_POST['csrf_token'] ?? null)) {
        $error = 'Token keamanan tidak valid. Silakan muat ulang halaman dan coba lagi.';
    } elseif ($db_error || !$conn) {
        $error = 'Koneksi MySQL gagal: ' . ($db_error ?: 'server tidak merespons') . '. Pastikan MySQL berjalan di port ' . DB_PORT . ' dan impor database/database.sql.';
    } elseif ($identifier === '' || $password === '') {
        $error = 'Username/email dan password wajib diisi.';
    } else {
        $stmt = mysqli_prepare(
            $conn,
            'SELECT id, name, username, email, password, role FROM users WHERE username = ? OR email = ? LIMIT 1'
        );
        if (!$stmt) {
            $error = 'Query login gagal disiapkan. Pastikan tabel users sudah diimpor dari database/database.sql.';
        } else {
            mysqli_stmt_bind_param($stmt, 'ss', $identifier, $identifier);
            mysqli_stmt_execute($stmt);
            $result = mysqli_stmt_get_result($stmt);
            $user = $result ? mysqli_fetch_assoc($result) : null;
            mysqli_stmt_close($stmt);

            if ($user && password_verify($password, $user['password'])) {
                session_regenerate_id(true);
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['user_name'] = $user['name'];
                $_SESSION['user_username'] = $user['username'];
                $_SESSION['user_email'] = $user['email'];
                $_SESSION['user_role'] = $user['role'];

                // Contoh Cookie sederhana (sesuai catatan review Sesi 12)
                $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
                $cookieOpts = [
                    'expires' => $remember ? time() + (7 * 24 * 60 * 60) : time() - 3600,
                    'path' => '/',
                    'secure' => $isHttps,
                    'httponly' => true,
                    'samesite' => 'Lax',
                ];
                setcookie('heritage_remember_user', $remember ? $user['email'] : '', $cookieOpts);

                header('Location: dashboard.php');
                exit;
            } else {
                $error = 'Username/email atau password salah.';
            }
        }
    }
}

$csrf = get_csrf_token();
render_php_header('Login Member', 'login.php');
?>

<div class="auth-shell">
    <aside class="auth-visual-card">
        <img src="../assets/images/hero-pekalongan.jpg" alt="" aria-hidden="true">
        <span class="auth-visual-scrim" aria-hidden="true"></span>
        <span class="auth-visual-grain" aria-hidden="true"></span>
        <div class="auth-visual-inner">
            <span class="hero-eyebrow" style="margin-bottom: 0;">
                <span class="hero-eyebrow-dot" aria-hidden="true"></span>
                Portal Anggota
            </span>
        </div>
        <div class="auth-visual-inner">
            <h2>Sugeng rawuh di <em>Pekalongan</em> Heritage.</h2>
            <p class="mb-0">Pantau data pengunjung, arsip motif batik pesisiran, dan kelola direktori anggota dari satu ruang kerja.</p>
        </div>
    </aside>

    <section class="auth-form-card">
        <div class="auth-tabs" role="tablist" aria-label="Autentikasi">
            <span class="auth-tab is-active" role="tab" aria-selected="true">Masuk</span>
            <a href="register.php" class="auth-tab" role="tab" aria-selected="false">Registrasi</a>
        </div>

        <h1 class="h2 mb-1">Masuk ke akun Anda</h1>
        <p class="small text-muted mb-4">Gunakan email atau username terdaftar untuk membuka dashboard.</p>

        <?php if ($flash): ?>
            <div class="alert alert-<?= e($flash['type']) ?>"><?= e($flash['message']) ?></div>
        <?php endif; ?>

        <?php if ($error): ?>
            <div class="alert alert-danger"><?= e($error) ?></div>
        <?php endif; ?>

        <form method="POST" action="login.php">
            <input type="hidden" name="csrf_token" value="<?= e($csrf) ?>">
            <div class="mb-3">
                <label for="identifier" class="form-label small fw-semibold">Email atau Username</label>
                <input type="text" id="identifier" name="identifier" class="form-control" value="<?= e($identifierValue) ?>" placeholder="citra@email.com atau admin" required>
            </div>
            <div class="mb-3">
                <label for="password" class="form-label small fw-semibold">Password</label>
                <input type="password" id="password" name="password" class="form-control" placeholder="Masukkan password" required>
            </div>
            <div class="form-check mb-4">
                <input class="form-check-input" type="checkbox" id="remember" name="remember" <?= $rememberedUser !== '' ? 'checked' : '' ?>>
                <label class="form-check-label small" for="remember">Ingat akun (Cookie 7 hari)</label>
            </div>
            <button type="submit" class="btn btn-dark w-100 py-2 fw-semibold">Masuk ke Dashboard</button>
        </form>

        <div class="alert alert-info small mt-4 mb-0">
            <strong>Akun demo:</strong> <code>admin@pekalongan.id</code> &nbsp;/&nbsp; <code>admin123</code>
        </div>
    </section>
</div>

<?php render_php_footer(); ?>
