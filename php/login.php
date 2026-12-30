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
$flash = get_flash();

if (isset($_GET['status']) && $_GET['status'] === 'logout') {
    $flash = ['type' => 'info', 'message' => 'Anda telah berhasil logout dan session telah dihapus.'];
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $identifier = trim($_POST['identifier'] ?? '');
    $password = $_POST['password'] ?? '';
    $remember = isset($_POST['remember']);

    if ($db_error) {
        $error = 'Koneksi MySQL gagal: ' . $db_error . '. Jalankan MySQL & impor database/database.sql melalui phpMyAdmin.';
    } elseif ($identifier === '' || $password === '') {
        $error = 'Username/email dan password wajib diisi.';
    } elseif ($conn) {
        $stmt = mysqli_prepare(
            $conn,
            'SELECT id, name, username, email, password, role FROM users WHERE username = ? OR email = ? LIMIT 1'
        );
        mysqli_stmt_bind_param($stmt, 'ss', $identifier, $identifier);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        $user = mysqli_fetch_assoc($result);
        mysqli_stmt_close($stmt);

        if ($user && password_verify($password, $user['password'])) {
            session_regenerate_id(true);
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['user_name'] = $user['name'];
            $_SESSION['user_username'] = $user['username'];
            $_SESSION['user_email'] = $user['email'];
            $_SESSION['user_role'] = $user['role'];

            // Contoh Cookie sederhana (sesuai catatan review Sesi 12)
            if ($remember) {
                setcookie('heritage_remember_user', $user['email'], time() + (7 * 24 * 60 * 60), '/');
            } else {
                setcookie('heritage_remember_user', '', time() - 3600, '/');
            }

            header('Location: dashboard.php');
            exit;
        } else {
            $error = 'Username/email atau password salah.';
        }
    }
}

render_php_header('Login Member', 'login.php');
?>

<div class="row justify-content-center">
    <div class="col-md-6 col-lg-5">
        <div class="card border-dark">
            <div class="card-header bg-white p-0 border-bottom border-dark">
                <div class="row g-0 text-center">
                    <div class="col-6 bg-heritage-indigo border-end border-dark">
                        <span class="d-block py-3 text-white fw-semibold">Masuk</span>
                    </div>
                    <div class="col-6">
                        <a href="register.php" class="d-block py-3 text-decoration-none text-muted fw-semibold">Registrasi</a>
                    </div>
                </div>
            </div>
            <div class="card-body p-4">
                <h1 class="h4 mb-1" style="font-family: 'Newsreader', serif;">Masuk portal anggota</h1>
                <p class="small text-muted mb-3">Akses dashboard dan direktori anggota Pekalongan Heritage.</p>
                <?php if ($flash): ?>
                    <div class="alert alert-<?= e($flash['type']) ?>"><?= e($flash['message']) ?></div>
                <?php endif; ?>

                <?php if ($error): ?>
                    <div class="alert alert-danger"><?= e($error) ?></div>
                <?php endif; ?>

                <form method="POST" action="login.php">
                    <div class="mb-3">
                        <label for="identifier" class="form-label fw-semibold">Email atau Username</label>
                        <input type="text" id="identifier" name="identifier" class="form-control" value="<?= e($rememberedUser) ?>" placeholder="citra@email.com atau admin" required>
                    </div>
                    <div class="mb-3">
                        <label for="password" class="form-label fw-semibold">Password</label>
                        <input type="password" id="password" name="password" class="form-control" placeholder="Masukkan password" required>
                    </div>
                    <div class="form-check mb-4">
                        <input class="form-check-input" type="checkbox" id="remember" name="remember" <?= $rememberedUser !== '' ? 'checked' : '' ?>>
                        <label class="form-check-label small" for="remember">Ingat akun (Cookie 7 hari)</label>
                    </div>
                    <button type="submit" class="btn btn-dark w-100 py-2 fw-semibold">Masuk ke Dashboard</button>
                </form>

                <div class="alert alert-info small mt-4 mb-0">
                    <strong>Akun Demo (setelah impor <code>database/database.sql</code>):</strong><br>
                    Email: <code>admin@pekalongan.id</code> | Password: <code>admin123</code>
                </div>

                <hr class="my-4">
                <p class="text-center mb-0 small">
                    Belum punya akun? <a href="register.php" class="fw-semibold">Registrasi sekarang</a>
                </p>
            </div>
        </div>
    </div>
</div>

<?php render_php_footer(); ?>
