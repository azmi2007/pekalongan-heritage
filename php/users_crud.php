<?php
/**
 * CRUD Data Pengguna - Pekalongan Heritage
 * Create, Read, Delete (+ link ke Update di user_edit.php), Search ($_GET), & Pagination (Sesi 12).
 */

require_once __DIR__ . '/auth_check.php';

$errors = [];

// HANDLE CREATE USER (POST)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'create') {
    if (!verify_csrf_token($_POST['csrf_token'] ?? null)) {
        $errors[] = 'Token keamanan tidak valid. Silakan muat ulang halaman.';
    } else {
        $name = trim($_POST['name'] ?? '');
        $username = trim($_POST['username'] ?? '');
        $email = trim($_POST['email'] ?? '');
        $allowedRoles = ['Pengunjung', 'Kurator', 'Admin'];
        $role = trim($_POST['role'] ?? 'Pengunjung');
        if (!in_array($role, $allowedRoles, true)) {
            $role = 'Pengunjung';
        }
        $password = $_POST['password'] ?? '';

        if ($name === '' || $username === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
            $errors[] = 'Lengkapi semua field dengan benar (password minimal 6 karakter).';
        } elseif ($conn) {
            $hashed = password_hash($password, PASSWORD_DEFAULT);
            $stmt = mysqli_prepare($conn, 'INSERT INTO users (name, username, email, password, role) VALUES (?, ?, ?, ?, ?)');
            mysqli_stmt_bind_param($stmt, 'sssss', $name, $username, $email, $hashed, $role);
            if (mysqli_stmt_execute($stmt)) {
                set_flash('success', "Pengguna baru \"$username\" berhasil ditambahkan.");
                mysqli_stmt_close($stmt);
                header('Location: users_crud.php');
                exit;
            } else {
                $errors[] = 'Gagal menambah user (pastikan username/email belum terpakai): ' . mysqli_error($conn);
                mysqli_stmt_close($stmt);
            }
        }
    }
}

// HANDLE DELETE USER (POST)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['action'] ?? '') === 'delete') {
    if (!verify_csrf_token($_POST['csrf_token'] ?? null)) {
        set_flash('danger', 'Token keamanan tidak valid.');
    } else {
        $deleteId = (int)($_POST['id'] ?? 0);
        if ($deleteId === (int)$_SESSION['user_id']) {
            set_flash('warning', 'Anda tidak dapat menghapus akun yang sedang aktif digunakan login.');
        } elseif ($deleteId > 0 && $conn) {
            $stmt = mysqli_prepare($conn, 'DELETE FROM users WHERE id = ?');
            mysqli_stmt_bind_param($stmt, 'i', $deleteId);
            if (mysqli_stmt_execute($stmt)) {
                set_flash('success', 'Data pengguna berhasil dihapus.');
            } else {
                set_flash('danger', 'Gagal menghapus data pengguna.');
            }
            mysqli_stmt_close($stmt);
        }
    }
    header('Location: users_crud.php');
    exit;
}

// READ + SEARCH ($_GET) + PAGINATION
$search = trim($_GET['q'] ?? '');
$perPage = 5;
$page = max(1, (int)($_GET['page'] ?? 1));
$offset = ($page - 1) * $perPage;
$users = [];
$totalRows = 0;

if ($conn) {
    if ($search !== '') {
        $like = '%' . $search . '%';
        $countStmt = mysqli_prepare($conn, 'SELECT COUNT(*) FROM users WHERE name LIKE ? OR username LIKE ? OR email LIKE ?');
        mysqli_stmt_bind_param($countStmt, 'sss', $like, $like, $like);
        mysqli_stmt_execute($countStmt);
        mysqli_stmt_bind_result($countStmt, $totalRows);
        mysqli_stmt_fetch($countStmt);
        mysqli_stmt_close($countStmt);

        $stmt = mysqli_prepare($conn, 'SELECT id, name, username, email, role, created_at FROM users WHERE name LIKE ? OR username LIKE ? OR email LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?');
        mysqli_stmt_bind_param($stmt, 'sssii', $like, $like, $like, $perPage, $offset);
    } else {
        $resCount = mysqli_query($conn, 'SELECT COUNT(*) AS total FROM users');
        if ($resCount) {
            $totalRows = (int)mysqli_fetch_assoc($resCount)['total'];
        }
        $stmt = mysqli_prepare($conn, 'SELECT id, name, username, email, role, created_at FROM users ORDER BY id DESC LIMIT ? OFFSET ?');
        mysqli_stmt_bind_param($stmt, 'ii', $perPage, $offset);
    }

    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    while ($row = mysqli_fetch_assoc($result)) {
        $users[] = $row;
    }
    mysqli_stmt_close($stmt);
}

$totalPages = max(1, (int)ceil($totalRows / $perPage));
$flash = get_flash();
$csrf = get_csrf_token();

render_php_header('CRUD Data Pengguna', 'users_crud.php');
?>

<div class="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-4 pb-3 border-bottom">
    <div>
        <h1 class="h2 mb-1">Kelola data pengguna</h1>
        <p class="text-muted small mb-0">Tambah, cari, perbarui, dan hapus akun anggota yang terdaftar.</p>
    </div>
    <a href="dashboard.php" class="btn btn-outline-dark btn-sm">&larr; Dashboard</a>
</div>

<?php if ($flash): ?>
    <div class="alert alert-<?= e($flash['type']) ?>"><?= e($flash['message']) ?></div>
<?php endif; ?>

<?php if (!empty($errors)): ?>
    <div class="alert alert-danger">
        <ul class="mb-0 ps-3">
            <?php foreach ($errors as $err): ?>
                <li><?= e($err) ?></li>
            <?php endforeach; ?>
        </ul>
    </div>
<?php endif; ?>

<!-- FORM CREATE -->
<div class="card mb-4">
    <div class="card-header bg-heritage-indigo text-white fw-semibold">+ Tambah Pengguna Baru (Create)</div>
    <div class="card-body">
        <form method="POST" action="users_crud.php" class="row g-3 align-items-end">
            <input type="hidden" name="action" value="create">
            <input type="hidden" name="csrf_token" value="<?= e($csrf) ?>">
            <div class="col-md-3">
                <label class="form-label small fw-semibold">Nama Lengkap</label>
                <input type="text" name="name" class="form-control" placeholder="Nama lengkap" required>
            </div>
            <div class="col-md-2">
                <label class="form-label small fw-semibold">Username</label>
                <input type="text" name="username" class="form-control" placeholder="username" required>
            </div>
            <div class="col-md-3">
                <label class="form-label small fw-semibold">Email</label>
                <input type="email" name="email" class="form-control" placeholder="email@domain.com" required>
            </div>
            <div class="col-md-2">
                <label class="form-label small fw-semibold">Password</label>
                <input type="password" name="password" class="form-control" placeholder="Min 6 char" required>
            </div>
            <div class="col-md-2">
                <label class="form-label small fw-semibold">Peran</label>
                <select name="role" class="form-select">
                    <option value="Pengunjung">Pengunjung</option>
                    <option value="Kurator">Kurator</option>
                    <option value="Admin">Admin</option>
                </select>
            </div>
            <div class="col-12">
                <button type="submit" class="btn btn-success btn-sm fw-semibold">Simpan Pengguna</button>
            </div>
        </form>
    </div>
</div>

<!-- SEARCH & TABLE READ -->
<div class="card">
    <div class="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
        <span class="fw-semibold">Daftar Pengguna (<?= $totalRows ?> data)</span>
        <form method="GET" action="users_crud.php" class="d-flex gap-2">
            <input type="text" name="q" class="form-control form-control-sm" placeholder="Cari nama / username / email..." value="<?= e($search) ?>">
            <button type="submit" class="btn btn-primary btn-sm">Cari</button>
            <?php if ($search !== ''): ?>
                <a href="users_crud.php" class="btn btn-secondary btn-sm">Reset</a>
            <?php endif; ?>
        </form>
    </div>
    <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
                <tr>
                    <th>ID</th>
                    <th>Nama Lengkap</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Peran</th>
                    <th>Terdaftar</th>
                    <th class="text-end">Aksi</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($users)): ?>
                    <tr><td colspan="7" class="text-center text-muted py-4">Belum ada data pengguna yang cocok.</td></tr>
                <?php else: ?>
                    <?php foreach ($users as $u): ?>
                        <tr>
                            <td><?= (int)$u['id'] ?></td>
                            <td><strong><?= e($u['name']) ?></strong></td>
                            <td><code><?= e($u['username']) ?></code></td>
                            <td><?= e($u['email']) ?></td>
                            <td><span class="badge bg-secondary"><?= e($u['role']) ?></span></td>
                            <td class="small text-muted"><?= e($u['created_at']) ?></td>
                            <td class="text-end">
                                <a href="user_edit.php?id=<?= (int)$u['id'] ?>" class="btn btn-warning btn-sm">Edit</a>
                                <?php if ((int)$u['id'] !== (int)$_SESSION['user_id']): ?>
                                    <form method="POST" action="users_crud.php" class="d-inline" onsubmit="return confirm('Yakin ingin menghapus pengguna ini?');">
                                        <input type="hidden" name="action" value="delete">
                                        <input type="hidden" name="id" value="<?= (int)$u['id'] ?>">
                                        <input type="hidden" name="csrf_token" value="<?= e($csrf) ?>">
                                        <button type="submit" class="btn btn-danger btn-sm">Hapus</button>
                                    </form>
                                <?php endif; ?>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
    <?php if ($totalPages > 1): ?>
        <div class="card-footer bg-white d-flex justify-content-center">
            <nav aria-label="Pagination Pengguna">
                <ul class="pagination pagination-sm mb-0">
                    <?php for ($p = 1; $p <= $totalPages; $p++): ?>
                        <li class="page-item <?= $p === $page ? 'active' : '' ?>">
                            <a class="page-link" href="users_crud.php?page=<?= $p ?><?= $search !== '' ? '&q=' . urlencode($search) : '' ?>"><?= $p ?></a>
                        </li>
                    <?php endfor; ?>
                </ul>
            </nav>
        </div>
    <?php endif; ?>
</div>

<?php render_php_footer(); ?>
