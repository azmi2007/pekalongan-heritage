<?php
/**
 * Edit Data Pengguna (UPDATE) - Pekalongan Heritage
 */

require_once __DIR__ . '/auth_check.php';

$id = (int)($_GET['id'] ?? $_POST['id'] ?? 0);
$errors = [];
$user = null;

if ($id > 0 && $conn) {
    $stmt = mysqli_prepare($conn, 'SELECT id, name, username, email, role FROM users WHERE id = ? LIMIT 1');
    mysqli_stmt_bind_param($stmt, 'i', $id);
    mysqli_stmt_execute($stmt);
    $res = mysqli_stmt_get_result($stmt);
    $user = mysqli_fetch_assoc($res);
    mysqli_stmt_close($stmt);
}

if (!$user) {
    set_flash('danger', 'Data pengguna tidak ditemukan.');
    header('Location: users_crud.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verify_csrf_token($_POST['csrf_token'] ?? null)) {
        $errors[] = 'Token keamanan tidak valid.';
    } else {
        $name = trim($_POST['name'] ?? '');
        $username = trim($_POST['username'] ?? '');
        $email = trim($_POST['email'] ?? '');
        $allowedRoles = ['Pengunjung', 'Kurator', 'Admin'];
        $role = trim($_POST['role'] ?? 'Pengunjung');
        if (!in_array($role, $allowedRoles, true)) {
            $role = 'Pengunjung';
        }
        $newPassword = $_POST['new_password'] ?? '';

        if ($name === '' || $username === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors[] = 'Nama, username, dan format email harus valid.';
        } elseif ($newPassword !== '' && strlen($newPassword) < 6) {
            $errors[] = 'Password baru minimal 6 karakter (atau kosongkan jika tidak diubah).';
        } elseif ($conn) {
            if ($newPassword !== '') {
                $hashed = password_hash($newPassword, PASSWORD_DEFAULT);
                $stmt = mysqli_prepare($conn, 'UPDATE users SET name = ?, username = ?, email = ?, role = ?, password = ? WHERE id = ?');
                mysqli_stmt_bind_param($stmt, 'sssssi', $name, $username, $email, $role, $hashed, $id);
            } else {
                $stmt = mysqli_prepare($conn, 'UPDATE users SET name = ?, username = ?, email = ?, role = ? WHERE id = ?');
                mysqli_stmt_bind_param($stmt, 'ssssi', $name, $username, $email, $role, $id);
            }

            if (mysqli_stmt_execute($stmt)) {
                if ($id === (int)$_SESSION['user_id']) {
                    $_SESSION['user_name'] = $name;
                    $_SESSION['user_username'] = $username;
                    $_SESSION['user_email'] = $email;
                    $_SESSION['user_role'] = $role;
                }
                mysqli_stmt_close($stmt);
                set_flash('success', 'Data pengguna berhasil diperbarui.');
                header('Location: users_crud.php');
                exit;
            } else {
                $errors[] = 'Gagal memperbarui data: ' . mysqli_error($conn);
                mysqli_stmt_close($stmt);
            }
        }

        $user['name'] = $name;
        $user['username'] = $username;
        $user['email'] = $email;
        $user['role'] = $role;
    }
}

$csrf = get_csrf_token();
render_php_header('Edit Data Pengguna', 'users_crud.php');
?>

<div class="row justify-content-center">
    <div class="col-md-7 col-lg-6">
        <div class="card border-dark">
            <div class="card-header bg-heritage-sogan text-white py-3">
                <h1 class="h4 text-white mb-0" style="text-transform: none; letter-spacing: 0; font-family: 'Newsreader', serif;">Edit Pengguna #<?= (int)$user['id'] ?></h1>
            </div>
            <div class="card-body p-4">
                <?php if (!empty($errors)): ?>
                    <div class="alert alert-danger">
                        <ul class="mb-0 ps-3">
                            <?php foreach ($errors as $err): ?>
                                <li><?= e($err) ?></li>
                            <?php endforeach; ?>
                        </ul>
                    </div>
                <?php endif; ?>

                <form method="POST" action="user_edit.php">
                    <input type="hidden" name="id" value="<?= (int)$user['id'] ?>">
                    <input type="hidden" name="csrf_token" value="<?= e($csrf) ?>">
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Nama Lengkap</label>
                        <input type="text" name="name" class="form-control" value="<?= e($user['name']) ?>" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Username</label>
                        <input type="text" name="username" class="form-control" value="<?= e($user['username']) ?>" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Email</label>
                        <input type="email" name="email" class="form-control" value="<?= e($user['email']) ?>" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">Peran</label>
                        <select name="role" class="form-select">
                            <option value="Pengunjung" <?= $user['role'] === 'Pengunjung' ? 'selected' : '' ?>>Pengunjung</option>
                            <option value="Kurator" <?= $user['role'] === 'Kurator' ? 'selected' : '' ?>>Kurator</option>
                            <option value="Admin" <?= $user['role'] === 'Admin' ? 'selected' : '' ?>>Admin</option>
                        </select>
                    </div>
                    <div class="mb-4">
                        <label class="form-label fw-semibold">Password Baru (Opsional)</label>
                        <input type="password" name="new_password" class="form-control" placeholder="Kosongkan jika tidak ingin mengubah password">
                    </div>
                    <div class="d-flex gap-2">
                        <button type="submit" class="btn btn-primary fw-semibold">Simpan Perubahan</button>
                        <a href="users_crud.php" class="btn btn-secondary">Batal</a>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

<?php render_php_footer(); ?>
