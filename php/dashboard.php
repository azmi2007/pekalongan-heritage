<?php
/**
 * Dashboard Terproteksi Session — Pekalongan Heritage
 * Tampilan terinspirasi Signal Matrix Board: dot-matrix numbers, painterly
 * radial meshes dengan grain, tiga tab tampilan, dan data langsung dari MySQL.
 */

require_once __DIR__ . '/auth_check.php';

$totalUsers = 0;
$roleCounts = [
    'Admin' => 0,
    'Kurator' => 0,
    'Pengunjung' => 0,
];
$recentUsers = [];

if ($conn) {
    $res = mysqli_query($conn, 'SELECT COUNT(*) AS total FROM users');
    if ($res) {
        $row = mysqli_fetch_assoc($res);
        $totalUsers = (int)$row['total'];
    }

    $resRoles = mysqli_query($conn, 'SELECT role, COUNT(*) AS total FROM users GROUP BY role');
    if ($resRoles) {
        while ($r = mysqli_fetch_assoc($resRoles)) {
            $roleKey = $r['role'] ?? 'Pengunjung';
            if (!isset($roleCounts[$roleKey])) {
                $roleCounts[$roleKey] = 0;
            }
            $roleCounts[$roleKey] += (int)$r['total'];
        }
    }

    $resRecent = mysqli_query($conn, 'SELECT id, name, username, email, role, created_at FROM users ORDER BY id DESC LIMIT 5');
    if ($resRecent) {
        while ($u = mysqli_fetch_assoc($resRecent)) {
            $recentUsers[] = $u;
        }
    }
}

$managerCount = ($roleCounts['Admin'] ?? 0) + ($roleCounts['Kurator'] ?? 0);
$visitorCount = $roleCounts['Pengunjung'] ?? 0;
$dbOnline = $conn ? true : false;
$portLabel = defined('DB_PORT') ? (string)DB_PORT : '3306';

$pad2 = static fn(int $n): string => $n < 10 ? '0' . $n : (string)$n;

// Range marker helper (0..1)
$adminPos = min(0.92, max(0.08, ($roleCounts['Admin'] ?? 0) / max(1, $totalUsers)));
$kuratorPos = min(0.92, max(0.08, ($roleCounts['Kurator'] ?? 0) / max(1, $totalUsers)));
$visitorPos = min(0.92, max(0.08, $visitorCount / max(1, $totalUsers)));

// Sebaran pengunjung mingguan (data ringkas Museum, Kauman, Pasir Kencana)
$weeklyVisits = [
    ['day' => 'Sen', 'museum' => 72,  'kauman' => 112, 'pesisir' => 84],
    ['day' => 'Sel', 'museum' => 64,  'kauman' => 104, 'pesisir' => 76],
    ['day' => 'Rab', 'museum' => 88,  'kauman' => 126, 'pesisir' => 98],
    ['day' => 'Kam', 'museum' => 74,  'kauman' => 118, 'pesisir' => 92],
    ['day' => 'Jum', 'museum' => 68,  'kauman' => 108, 'pesisir' => 110],
    ['day' => 'Sab', 'museum' => 118, 'kauman' => 164, 'pesisir' => 176],
    ['day' => 'Min', 'museum' => 106, 'kauman' => 152, 'pesisir' => 162],
];
$maxWeekly = max(array_map(static fn($d) => $d['museum'] + $d['kauman'] + $d['pesisir'], $weeklyVisits));

$flash = get_flash();
$userNameFirst = explode(' ', trim($_SESSION['user_name'] ?? 'Anggota'))[0] ?: 'Anggota';
$arrowSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M7 7h10v10"/></svg>';

render_php_header('Dashboard Anggota', 'dashboard.php');
?>

<?php if ($flash): ?>
    <div class="alert alert-<?= e($flash['type']) ?> mb-4"><?= e($flash['message']) ?></div>
<?php endif; ?>

<section id="sm-board" class="sm-board" aria-label="Dashboard Pekalongan Heritage">
    <!-- HEADER -->
    <header class="sm-header">
        <div class="sm-header-main">
            <div>
                <div class="sm-brand-row">
                    <span class="sm-brand-mark" aria-hidden="true">P</span>
                    <span class="sm-brand-name">Pekalongan Heritage · Portal</span>
                </div>
                <h1 class="sm-title">Sugeng rawuh, <?= e($userNameFirst) ?>.</h1>
            </div>
            <p class="sm-intro">
                Ringkasan anggota terdaftar, kapasitas ruang pamer Jetayu, serta arus kunjungan mingguan
                dirangkum dalam satu papan kerja yang terhubung langsung dengan basis data.
            </p>
        </div>

        <div class="sm-header-actions">
            <a href="users_crud.php" class="sm-circle-action" aria-label="Tambah atau kelola anggota" title="Kelola Anggota">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
            </a>
            <button type="button" id="sm-sync-btn" class="sm-circle-action" aria-label="Muat ulang data" title="Muat ulang data DB">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 010 8.49m-8.48-.01a6 6 0 010-8.49m11.31-2.82a10 10 0 010 14.14m-14.14 0a10 10 0 010-14.14"/></svg>
            </button>
        </div>
    </header>

    <!-- VIEW TABS -->
    <div class="sm-tabs" role="tablist" aria-label="Tampilan Dashboard">
        <button type="button" class="sm-tab" role="tab" id="tab-overview" data-view="overview" aria-controls="sm-panel-overview" aria-selected="true" tabindex="0">Ringkasan</button>
        <button type="button" class="sm-tab" role="tab" id="tab-arsip" data-view="arsip" aria-controls="sm-panel-arsip" aria-selected="false" tabindex="-1">Arsip &amp; Peran</button>
        <button type="button" class="sm-tab" role="tab" id="tab-kunjungan" data-view="kunjungan" aria-controls="sm-panel-kunjungan" aria-selected="false" tabindex="-1">Kunjungan</button>
    </div>

    <!-- =====================================================================
         VIEW 1: RINGKASAN
         ===================================================================== -->
    <div id="sm-panel-overview" class="sm-view-panel is-active" role="tabpanel" aria-labelledby="tab-overview">
        <!-- Strip: Profil member + 4 metrik dot-matrix -->
        <article class="sm-card sm-card--strip sm-span-12" style="--sm-delay: 40ms;">
            <div class="sm-strip-grid">
                <div class="sm-cell">
                    <div class="sm-cell-top">
                        <div>
                            <div class="sm-cell-label">Anggota Aktif</div>
                            <div class="sm-member-name"><?= e($_SESSION['user_name']) ?></div>
                        </div>
                        <a href="users_crud.php" class="sm-round-icon" aria-label="Kelola anggota"><?= $arrowSvg ?></a>
                    </div>
                    <div class="sm-pill-row">
                        <span class="sm-pill"><?= e($_SESSION['user_role']) ?></span>
                        <span class="sm-pill"><?= e($_SESSION['user_username']) ?></span>
                        <span class="sm-pill"><?= $dbOnline ? 'DB :' . e($portLabel) : 'Offline' ?></span>
                    </div>
                </div>

                <div class="sm-cell">
                    <div class="sm-cell-top">
                        <span class="sm-cell-label">Total Member</span>
                        <span class="sm-state-dot" style="background: #D8B362;" aria-hidden="true"></span>
                    </div>
                    <div class="sm-cell-bottom">
                        <span data-dot-value="<?= e($pad2($totalUsers)) ?>" data-dot-size="sm" data-dot-delay="220"></span>
                        <span class="sm-cell-note">terdaftar</span>
                    </div>
                </div>

                <div class="sm-cell">
                    <div class="sm-cell-top">
                        <span class="sm-cell-label">Admin &amp; Kurator</span>
                        <span class="sm-state-dot" style="background: #1F3347;" aria-hidden="true"></span>
                    </div>
                    <div class="sm-cell-bottom">
                        <span data-dot-value="<?= e($pad2($managerCount)) ?>" data-dot-size="sm" data-dot-delay="280"></span>
                        <span class="sm-cell-note">pengelola</span>
                    </div>
                </div>

                <div class="sm-cell">
                    <div class="sm-cell-top">
                        <span class="sm-cell-label">Pengunjung</span>
                        <span class="sm-state-dot" style="background: #7C4221;" aria-hidden="true"></span>
                    </div>
                    <div class="sm-cell-bottom">
                        <span data-dot-value="<?= e($pad2($visitorCount)) ?>" data-dot-size="sm" data-dot-delay="340"></span>
                        <span class="sm-cell-note">anggota</span>
                    </div>
                </div>

                <div class="sm-cell">
                    <div class="sm-cell-top">
                        <span class="sm-cell-label">Destinasi Aktif</span>
                        <span class="sm-state-dot" style="background: #B84A32;" aria-hidden="true"></span>
                    </div>
                    <div class="sm-cell-bottom">
                        <span data-dot-value="04" data-dot-size="sm" data-dot-delay="400"></span>
                        <span class="sm-cell-note">buka</span>
                    </div>
                </div>
            </div>
        </article>

        <!-- Card 1: Kapasitas Museum (Indigo Mesh + Tick Scale) -->
        <article class="sm-card sm-card--dark sm-card--tall sm-span-5" style="background: var(--sm-mesh-indigo); --sm-delay: 100ms;">
            <span class="sm-card-grain" aria-hidden="true"></span>
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Museum Batik</div>
                        <div class="sm-card-title">Keterisian ruang pamer</div>
                        <p class="sm-card-sub">Perkiraan kepadatan pagi di Kawasan Jetayu hari ini.</p>
                    </div>
                    <span class="sm-status-chip">Lengang</span>
                </div>

                <div class="sm-metric-row">
                    <div class="sm-metric-group">
                        <span data-dot-value="52" data-dot-size="xl" data-dot-color="#FFFFFF" data-dot-delay="320"></span>
                        <span class="sm-unit">persen</span>
                    </div>
                </div>
                <p class="sm-card-sub" style="margin-top: 8px;">Waktu paling nyaman untuk kunjungan edukasi &amp; foto arsitektur.</p>

                <div class="sm-scale-wrap">
                    <span class="sm-scale-line" aria-hidden="true"></span>
                    <div class="sm-scale-ticks" aria-hidden="true">
                        <?php for ($i = 0; $i < 22; $i++): ?>
                            <?php $h = ($i === 11) ? 30 : (($i % 4 === 3) ? 15 : 9); ?>
                            <span class="sm-scale-tick<?= $i === 11 ? ' sm-scale-tick--active' : '' ?>" style="height: <?= $h ?>px; --tick-delay: <?= 380 + $i * 22 ?>ms;"></span>
                        <?php endfor; ?>
                    </div>
                    <div class="sm-scale-labels">
                        <span>ramai</span>
                        <span>rata-rata</span>
                        <span>lengang</span>
                    </div>
                </div>
            </div>
        </article>

        <!-- Card 2: Katalog Motif (ImageBed motif-jlamprang + Curve Family) -->
        <article class="sm-card sm-card--dark sm-card--tall sm-span-4" style="background: var(--sm-mesh-sogan); --sm-delay: 160ms;">
            <img class="sm-card-img" src="../assets/images/motif-jlamprang.jpg" alt="" aria-hidden="true">
            <span class="sm-card-scrim" style="background: linear-gradient(155deg, rgba(22, 20, 18, 0.78) 0%, rgba(28, 22, 18, 0.46) 48%, rgba(22, 18, 16, 0.78) 100%);" aria-hidden="true"></span>
            <span class="sm-card-grain" aria-hidden="true"></span>
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Katalog Kain</div>
                        <div class="sm-card-title">Arsip motif pesisiran</div>
                        <p class="sm-card-sub">Jlamprang, Buketan, Tujuh Rupa &amp; varian lawas.</p>
                    </div>
                    <a href="../budaya.html#sejarah-batik" class="sm-round-icon" aria-label="Buka katalog motif"><?= $arrowSvg ?></a>
                </div>

                <div class="sm-metric-row">
                    <div class="sm-metric-group">
                        <span data-dot-value="68" data-dot-size="lg" data-dot-color="#FFFFFF" data-dot-delay="380"></span>
                        <span class="sm-unit">motif</span>
                    </div>
                    <span class="sm-verdict">Terdata</span>
                </div>

                <div style="margin-top: auto; position: relative; height: 102px;">
                    <svg viewBox="0 0 520 200" style="width: 100%; height: 100%;" fill="none" aria-hidden="true">
                        <path class="sm-draw-path" style="--path-delay: 0.4s;" d="M18 166C72 83 133 82 190 134C238 178 266 182 302 136C339 89 379 55 426 68C469 80 488 103 501 107" stroke="rgba(255,255,255,0.88)" stroke-width="1.6" stroke-linecap="round"/>
                        <path class="sm-draw-path" style="--path-delay: 0.52s;" d="M18 166C71 102 121 96 163 140C205 184 237 184 270 145C303 104 338 70 380 83C424 98 455 119 501 107" stroke="rgba(255,255,255,0.58)" stroke-width="1.5" stroke-linecap="round"/>
                        <path class="sm-draw-path" style="--path-delay: 0.64s;" d="M18 166C66 118 109 111 145 148C180 184 214 181 245 152C277 119 306 89 346 94C389 99 430 129 501 107" stroke="rgba(255,255,255,0.38)" stroke-width="1.4" stroke-linecap="round"/>
                        <line x1="18" y1="166" x2="501" y2="107" stroke="rgba(255,255,255,0.18)"/>
                        <circle class="sm-pop-dot" style="--pop-delay: 1.1s;" cx="501" cy="107" r="7" fill="#D8B362"/>
                    </svg>
                    <span style="position: absolute; bottom: 0; left: 0; font-size: 11.5px; color: rgba(255,255,255,0.68);">Tren pencarian naik 12%</span>
                </div>
            </div>
        </article>

        <!-- Card 3: Stack 2 kartu ringkas -->
        <div class="sm-stack-col">
            <article class="sm-card sm-card--compact" style="--sm-delay: 220ms;">
                <div class="sm-card-inner">
                    <div class="sm-head">
                        <div style="font-family: 'Hanken Grotesk', sans-serif; font-size: 17px; font-weight: 500; line-height: 1.2;">
                            Kelola data<br>anggota
                        </div>
                        <a href="users_crud.php" class="sm-round-icon" style="width: 32px; height: 32px; background: #FFFFFF;" aria-label="Buka CRUD anggota">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
                        </a>
                    </div>
                    <div class="sm-doc-stack" aria-hidden="true">
                        <span class="sm-doc-sheet" style="transform: translateY(-7px) rotate(-3deg);"></span>
                        <span class="sm-doc-sheet" style="transform: translateY(-1px) rotate(2deg);"></span>
                        <span class="sm-doc-sheet" style="transform: translateY(5px);"></span>
                    </div>
                    <div style="margin-top: auto; font-size: 11.5px; color: var(--sm-muted); line-height: 1.45;">
                        Data aktif di MySQL<br>
                        <strong style="color: var(--sm-ink);"><?= $totalUsers ?> akun terdaftar</strong>
                    </div>
                </div>
            </article>

            <article class="sm-card sm-card--dark sm-card--compact" style="background: var(--sm-mesh-bata); --sm-delay: 280ms;">
                <span class="sm-card-grain" aria-hidden="true"></span>
                <div class="sm-card-inner">
                    <div class="sm-head">
                        <div style="font-family: 'Hanken Grotesk', sans-serif; font-size: 17px; font-weight: 500; line-height: 1.2;">
                            Status<br>database
                        </div>
                        <span class="sm-status-chip" style="padding: 4px 10px; font-size: 11px; background: rgba(255,255,255,0.18);">
                            <span class="sm-live-blink" aria-hidden="true"></span>
                            <?= $dbOnline ? 'Terhubung' : 'Terputus' ?>
                        </span>
                    </div>

                    <div class="sm-pulse-stage" aria-hidden="true">
                        <span class="sm-pulse-ring"></span>
                        <span class="sm-pulse-ring"></span>
                        <span class="sm-pulse-ring"></span>
                        <span class="sm-pulse-static" style="width: 62px; height: 62px;"></span>
                        <span class="sm-pulse-static" style="width: 96px; height: 96px; border-color: rgba(255,255,255,0.1);"></span>
                        <span class="sm-pulse-core"></span>
                    </div>

                    <div style="margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between; font-size: 11.5px; color: rgba(255,255,255,0.82);">
                        <span>Port MySQL</span>
                        <span data-dot-value="<?= e($portLabel) ?>" data-dot-size="sm" data-dot-color="#FFFFFF" data-dot-delay="480"></span>
                    </div>
                </div>
            </article>
        </div>

        <!-- Card 4: Workshop Canting (ImageBed kampung-batik) -->
        <article class="sm-card sm-card--dark sm-card--tall sm-span-5" style="background: var(--sm-mesh-clay); --sm-delay: 320ms;">
            <img class="sm-card-img" src="../assets/images/kampung-batik.jpg" alt="" aria-hidden="true">
            <span class="sm-card-scrim" style="background: linear-gradient(155deg, rgba(20, 22, 26, 0.8) 0%, rgba(28, 22, 18, 0.48) 46%, rgba(20, 22, 26, 0.82) 100%);" aria-hidden="true"></span>
            <span class="sm-card-grain" aria-hidden="true"></span>
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Kampung Kauman</div>
                        <div class="sm-card-title">Durasi lokakarya canting</div>
                        <p class="sm-card-sub">Dari menggambar pola dasar hingga pewarnaan kain.</p>
                    </div>
                    <span class="sm-status-chip"><span class="sm-status-dot" aria-hidden="true"></span>Aktif</span>
                </div>

                <div class="sm-metric-row">
                    <div class="sm-metric-group">
                        <span data-dot-value="2.5" data-dot-size="lg" data-dot-color="#FFFFFF" data-dot-delay="420"></span>
                        <span class="sm-unit">jam</span>
                    </div>
                </div>

                <div style="margin-top: auto;">
                    <svg viewBox="0 0 560 120" style="width: 100%; height: auto;" fill="none" aria-hidden="true">
                        <g transform="scale(1, 0.8)">
                            <path class="sm-draw-path" style="--path-delay: 0.48s;" d="M40 136.2C65 92.8 112 64.9 171 61.2C227 57.4 273 74.8 292 101.5C304 118.2 298 134.3 263 139.9" stroke="rgba(255,255,255,0.88)" stroke-width="1.7" stroke-linecap="round"/>
                            <path class="sm-draw-path" style="--path-delay: 0.6s;" d="M40 136.2C75 69.8 152 41.9 244 45C334 48.1 397 81 405 115.1C409 129.4 400 137.4 378 141.1" stroke="rgba(255,255,255,0.6)" stroke-width="1.5" stroke-linecap="round"/>
                            <path class="sm-draw-path" style="--path-delay: 0.72s;" d="M40 136.2C92 48.1 206 26.4 332 37.6C441 47.5 511 83.5 516 118.2C518 130.6 509 139.3 490 143" stroke="rgba(255,255,255,0.4)" stroke-width="1.4" stroke-linecap="round"/>
                        </g>
                        <circle class="sm-pop-dot" style="--pop-delay: 1.05s;" cx="40" cy="109" r="7" fill="#D8B362"/>
                        <circle class="sm-pop-dot" style="--pop-delay: 1.15s;" cx="263" cy="112" r="5" fill="#FFFFFF"/>
                        <circle class="sm-pop-dot" style="--pop-delay: 1.25s;" cx="378" cy="113" r="6" fill="#FFFFFF"/>
                        <circle class="sm-pop-dot" style="--pop-delay: 1.35s;" cx="490" cy="114.4" r="6" fill="#FFFFFF"/>
                    </svg>
                    <div style="display: grid; grid-template-columns: repeat(4, 1fr); font-size: 11.5px; color: rgba(255,255,255,0.68);">
                        <span>Pola</span>
                        <span style="text-align: center;">Canting</span>
                        <span style="text-align: center;">Celup</span>
                        <span style="text-align: right;">Lorod</span>
                    </div>
                </div>
            </div>
        </article>

        <!-- Card 5: Riwayat Pencatatan (Gold-Sogan Mesh + Orbits SVG) -->
        <article class="sm-card sm-card--dark sm-card--tall sm-span-7" style="background: var(--sm-mesh-gold); --sm-delay: 380ms;">
            <span class="sm-card-grain" aria-hidden="true"></span>
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Arsip Tahunan</div>
                        <div class="sm-card-title">Koleksi &amp; catatan tercatat</div>
                    </div>
                    <a href="../galeri.html" class="sm-round-icon" aria-label="Buka galeri dokumentasi"><?= $arrowSvg ?></a>
                </div>

                <div class="sm-orbits-body">
                    <div class="sm-orbits-left">
                        <span data-dot-value="+1240" data-dot-size="lg" data-dot-color="#FFFFFF" data-dot-delay="440"></span>
                        <p class="sm-card-sub" style="margin-top: 14px; max-width: 36ch;">
                            Gabungan arsip kain batik pesisir, foto cagar budaya Jetayu, menu kuliner, serta riwayat registrasi pengunjung.
                        </p>
                    </div>
                    <div class="sm-orbits-visual">
                        <svg viewBox="0 0 760 230" preserveAspectRatio="xMidYMid meet" style="width: 100%; height: 100%;" fill="none" aria-hidden="true">
                            <ellipse class="sm-draw-path" style="--path-delay: 0.45s;" cx="302" cy="125" rx="157" ry="42" transform="rotate(-25 302 125)" stroke="rgba(255,255,255,0.68)" stroke-width="1.2"/>
                            <ellipse class="sm-draw-path" style="--path-delay: 0.54s;" cx="302" cy="125" rx="138" ry="60" transform="rotate(-17 302 125)" stroke="rgba(255,255,255,0.52)" stroke-width="1.2"/>
                            <ellipse class="sm-draw-path" style="--path-delay: 0.62s;" cx="302" cy="125" rx="116" ry="77" transform="rotate(-7 302 125)" stroke="rgba(255,255,255,0.4)" stroke-width="1.2"/>
                            <ellipse class="sm-draw-path" style="--path-delay: 0.7s;" cx="302" cy="125" rx="94" ry="92" transform="rotate(8 302 125)" stroke="rgba(255,255,255,0.3)" stroke-width="1.2"/>
                            <ellipse class="sm-draw-path" style="--path-delay: 0.78s;" cx="302" cy="125" rx="72" ry="104" transform="rotate(22 302 125)" stroke="rgba(255,255,255,0.2)" stroke-width="1.2"/>
                            <line x1="145" y1="156" x2="625" y2="88" stroke="rgba(255,255,255,0.16)"/>
                            <circle class="sm-pop-dot" style="--pop-delay: 1.15s;" cx="213" cy="150" r="8" fill="#D8B362"/>
                            <circle cx="213" cy="150" r="15" fill="none" stroke="rgba(216,179,98,0.28)"/>
                            <circle cx="467" cy="99" r="4" fill="rgba(255,255,255,0.75)"/>
                            <circle cx="550" cy="86" r="3" fill="rgba(255,255,255,0.45)"/>
                        </svg>
                    </div>
                </div>
            </div>
        </article>
    </div>

    <!-- =====================================================================
         VIEW 2: ARSIP & PERAN
         ===================================================================== -->
    <div id="sm-panel-arsip" class="sm-view-panel" role="tabpanel" aria-labelledby="tab-arsip">
        <article class="sm-card sm-card--dark sm-card--hero sm-span-7" style="background: var(--sm-mesh-mist); --sm-delay: 40ms;">
            <img class="sm-card-img" src="../assets/images/museum-batik.jpg" alt="" aria-hidden="true">
            <span class="sm-card-scrim" style="background: linear-gradient(155deg, rgba(18, 24, 32, 0.78) 0%, rgba(18, 24, 32, 0.46) 48%, rgba(18, 24, 32, 0.78) 100%);" aria-hidden="true"></span>
            <span class="sm-card-grain" aria-hidden="true"></span>
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Direktori Database</div>
                        <div class="sm-card-title">Akun tersimpan di test_db.users</div>
                        <p class="sm-card-sub">Terenkripsi bcrypt dan diakses lewat prepared statement MySQLi.</p>
                    </div>
                    <span class="sm-status-chip"><span class="sm-status-dot" aria-hidden="true"></span><?= $dbOnline ? 'Tersinkron' : 'Offline' ?></span>
                </div>

                <div style="margin-top: auto; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px; padding-top: 28px;">
                    <div class="sm-metric-group">
                        <span data-dot-value="<?= e($pad2($totalUsers)) ?>" data-dot-size="xl" data-dot-color="#FFFFFF" data-dot-delay="240"></span>
                        <span class="sm-unit">anggota</span>
                    </div>
                    <div class="sm-pill-row">
                        <span class="sm-pill sm-pill--glass">Admin: <?= (int)($roleCounts['Admin'] ?? 0) ?></span>
                        <span class="sm-pill sm-pill--glass">Kurator: <?= (int)($roleCounts['Kurator'] ?? 0) ?></span>
                        <span class="sm-pill sm-pill--glass">Pengunjung: <?= (int)$visitorCount ?></span>
                    </div>
                </div>
            </div>
        </article>

        <article class="sm-card sm-card--dark sm-card--hero sm-span-5" style="background: var(--sm-mesh-indigo); --sm-delay: 100ms;">
            <img class="sm-card-img" src="../assets/images/hero-pekalongan.jpg" alt="" aria-hidden="true">
            <span class="sm-card-scrim" style="background: linear-gradient(155deg, rgba(19, 32, 46, 0.8) 0%, rgba(19, 32, 46, 0.42) 48%, rgba(19, 32, 46, 0.82) 100%);" aria-hidden="true"></span>
            <span class="sm-card-grain" aria-hidden="true"></span>
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Minat Budaya</div>
                        <div class="sm-card-title">Tren kunjungan tahunan</div>
                        <p class="sm-card-sub">Kenaikan stabil pengunjung museum dan kampung batik.</p>
                    </div>
                    <a href="users_crud.php" class="sm-round-icon" aria-label="Buka manajemen pengguna"><?= $arrowSvg ?></a>
                </div>

                <div style="margin-top: auto;">
                    <div class="sm-metric-group">
                        <span data-dot-value="1.4" data-dot-size="lg" data-dot-color="#FFFFFF" data-dot-delay="300"></span>
                        <span class="sm-unit">rb / bln</span>
                    </div>
                    <svg viewBox="0 0 520 90" style="width: 100%; height: 68px; margin-top: 12px;" fill="none" aria-hidden="true">
                        <path class="sm-draw-path" style="--path-delay: 0.35s;" d="M10 68C60 66 96 63 140 64C186 65 214 22 246 26C280 30 300 66 344 68C392 70 452 62 510 60" stroke="rgba(255,255,255,0.9)" stroke-width="1.8" stroke-linecap="round"/>
                        <circle class="sm-pop-dot" style="--pop-delay: 0.95s;" cx="510" cy="60" r="6" fill="#D8B362"/>
                    </svg>
                    <div style="display: flex; justify-content: space-between; font-size: 11.5px; color: rgba(255,255,255,0.68);">
                        <span>2023</span>
                        <span>2024</span>
                        <span>2025</span>
                        <span>hari ini</span>
                    </div>
                </div>
            </div>
        </article>

        <article class="sm-card sm-span-12" style="--sm-delay: 160ms;">
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Proporsi &amp; Referensi</div>
                        <div class="sm-card-title">Sebaran peran &amp; kelengkapan arsip</div>
                        <p class="sm-card-sub">Titik menunjukkan posisi data saat ini dibandingkan rentang ideal pengelolaan.</p>
                    </div>
                    <a href="users_crud.php" class="sm-round-icon" aria-label="Buka CRUD Users"><?= $arrowSvg ?></a>
                </div>

                <div class="sm-range-grid">
                    <div class="sm-range-row">
                        <div class="sm-range-top">
                            <span class="sm-range-name">Admin</span>
                            <span class="sm-range-val"><strong><?= (int)($roleCounts['Admin'] ?? 0) ?></strong> akun</span>
                        </div>
                        <div class="sm-range-track">
                            <span class="sm-range-band" style="left: 10%; width: 35%;"></span>
                            <span class="sm-range-marker" style="left: <?= round($adminPos * 100) ?>%; --range-delay: 0.25s;"></span>
                        </div>
                        <span class="sm-range-note">Hak penuh pengelolaan direktori &amp; akun</span>
                    </div>

                    <div class="sm-range-row">
                        <div class="sm-range-top">
                            <span class="sm-range-name">Kurator</span>
                            <span class="sm-range-val"><strong><?= (int)($roleCounts['Kurator'] ?? 0) ?></strong> akun</span>
                        </div>
                        <div class="sm-range-track">
                            <span class="sm-range-band" style="left: 15%; width: 45%;"></span>
                            <span class="sm-range-marker" style="left: <?= round($kuratorPos * 100) ?>%; --range-delay: 0.31s;"></span>
                        </div>
                        <span class="sm-range-note">Bertugas pada arsip motif &amp; narasi sejarah</span>
                    </div>

                    <div class="sm-range-row">
                        <div class="sm-range-top">
                            <span class="sm-range-name">Pengunjung</span>
                            <span class="sm-range-val"><strong><?= (int)$visitorCount ?></strong> akun</span>
                        </div>
                        <div class="sm-range-track">
                            <span class="sm-range-band" style="left: 25%; width: 60%;"></span>
                            <span class="sm-range-marker" style="left: <?= round($visitorPos * 100) ?>%; --range-delay: 0.37s;"></span>
                        </div>
                        <span class="sm-range-note">Anggota terdaftar dari halaman registrasi</span>
                    </div>

                    <div class="sm-range-row">
                        <div class="sm-range-top">
                            <span class="sm-range-name">Koleksi Museum</span>
                            <span class="sm-range-val"><strong>1.042</strong> helai</span>
                        </div>
                        <div class="sm-range-track">
                            <span class="sm-range-band" style="left: 20%; width: 65%;"></span>
                            <span class="sm-range-marker" style="left: 74%; --range-delay: 0.43s;"></span>
                        </div>
                        <span class="sm-range-note">Tersebar di tiga ruang pamer utama Jetayu</span>
                    </div>

                    <div class="sm-range-row">
                        <div class="sm-range-top">
                            <span class="sm-range-name">Menu Kuliner</span>
                            <span class="sm-range-val"><strong>6</strong> sajian</span>
                        </div>
                        <div class="sm-range-track">
                            <span class="sm-range-band" style="left: 30%; width: 55%;"></span>
                            <span class="sm-range-marker" style="left: 62%; --range-delay: 0.49s;"></span>
                        </div>
                        <span class="sm-range-note">Terdokumentasi dalam tiga kategori</span>
                    </div>

                    <div class="sm-range-row">
                        <div class="sm-range-top">
                            <span class="sm-range-name">Jadwal Terverifikasi</span>
                            <span class="sm-range-val"><strong>4</strong> lokasi</span>
                        </div>
                        <div class="sm-range-track">
                            <span class="sm-range-band" style="left: 25%; width: 60%;"></span>
                            <span class="sm-range-marker<?= $dbOnline ? '' : ' sm-range-marker--warn' ?>" style="left: 80%; --range-delay: 0.55s;"></span>
                        </div>
                        <span class="sm-range-note">Museum, Kauman, Jetayu &amp; Pasir Kencana</span>
                    </div>
                </div>

                <div class="sm-member-list">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <strong style="font-size: 13px;">Pendaftar terbaru</strong>
                        <a href="users_crud.php" class="text-decoration-none small fw-semibold" style="color: var(--sm-indigo);">Lihat semua &rarr;</a>
                    </div>
                    <?php if (empty($recentUsers)): ?>
                        <p class="small text-muted mb-0">Belum ada data anggota yang dapat ditampilkan.</p>
                    <?php else: ?>
                        <?php foreach ($recentUsers as $u): ?>
                            <div class="sm-member-item">
                                <div>
                                    <strong><?= e($u['name']) ?></strong>
                                    <span class="text-muted ms-1 small"><?= e($u['email']) ?></span>
                                </div>
                                <div class="d-flex align-items-center gap-2">
                                    <span class="sm-pill"><?= e($u['role']) ?></span>
                                    <a href="user_edit.php?id=<?= (int)$u['id'] ?>" class="text-decoration-none small fw-semibold" style="color: var(--sm-sogan);">Edit</a>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </div>
            </div>
        </article>
    </div>

    <!-- =====================================================================
         VIEW 3: KUNJUNGAN
         ===================================================================== -->
    <div id="sm-panel-kunjungan" class="sm-view-panel" role="tabpanel" aria-labelledby="tab-kunjungan">
        <article class="sm-card sm-card--dark sm-card--hero sm-span-7" style="background: var(--sm-mesh-indigo); --sm-delay: 40ms;">
            <img class="sm-card-img" src="../assets/images/pantai-pasir-kencana.jpg" alt="" aria-hidden="true">
            <span class="sm-card-scrim" style="background: linear-gradient(155deg, rgba(16, 22, 32, 0.8) 0%, rgba(16, 22, 32, 0.42) 48%, rgba(16, 22, 32, 0.78) 100%);" aria-hidden="true"></span>
            <span class="sm-card-grain" aria-hidden="true"></span>
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Operasional Harian</div>
                        <div class="sm-card-title">Tujuh jam layanan Museum Batik</div>
                        <p class="sm-card-sub">Buka pukul 08.00 hingga 15.00 WIB, diikuti agenda sore di kawasan pesisir.</p>
                    </div>
                    <span class="sm-status-chip"><span class="sm-status-dot" aria-hidden="true"></span>Aktif</span>
                </div>

                <div style="margin-top: auto; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px; padding-top: 28px;">
                    <div class="sm-metric-group">
                        <span data-dot-value="7.0" data-dot-size="xl" data-dot-color="#FFFFFF" data-dot-delay="240"></span>
                        <span class="sm-unit">jam</span>
                    </div>
                    <div class="sm-pill-row">
                        <span class="sm-pill sm-pill--glass">08.00 buka</span>
                        <span class="sm-pill sm-pill--glass">11.00 puncak</span>
                        <span class="sm-pill sm-pill--glass">15.00 tutup</span>
                    </div>
                </div>
            </div>
        </article>

        <article class="sm-card sm-card--dark sm-card--hero sm-span-5" style="background: var(--sm-mesh-sogan); --sm-delay: 100ms;">
            <img class="sm-card-img" src="../assets/images/kuliner-pekalongan.jpg" alt="" aria-hidden="true">
            <span class="sm-card-scrim" style="background: linear-gradient(155deg, rgba(22, 20, 18, 0.78) 0%, rgba(22, 20, 18, 0.48) 46%, rgba(22, 20, 18, 0.8) 100%);" aria-hidden="true"></span>
            <span class="sm-card-grain" aria-hidden="true"></span>
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Hari Ini</div>
                        <div class="sm-card-title">Kesiapan rute wisata</div>
                        <p class="sm-card-sub">Kombinasi jalur museum, bengkel batik, dan kuliner setempat.</p>
                    </div>
                    <a href="../interaktif.html" class="sm-round-icon" aria-label="Susun rencana kunjungan"><?= $arrowSvg ?></a>
                </div>

                <div class="sm-ring-wrap">
                    <div>
                        <span data-dot-value="84" data-dot-size="lg" data-dot-color="#FFFFFF" data-dot-delay="300"></span>
                        <p class="sm-card-sub" style="margin-top: 12px; max-width: 22ch;">
                            Sangat nyaman untuk tur jalan kaki pagi dan makan siang Soto Tauto.
                        </p>
                    </div>
                    <div class="sm-ring-meter" aria-label="84 persen siap">
                        <span class="sm-ring-hole">84 %</span>
                    </div>
                </div>
            </div>
        </article>

        <article class="sm-card sm-span-7" style="min-height: 300px; --sm-delay: 160ms;">
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Tujuh Hari</div>
                        <div class="sm-card-title">Sebaran pengunjung per destinasi</div>
                        <p class="sm-card-sub">Akhir pekan menunjukkan lonjakan tertinggi di Pantai Pasir Kencana.</p>
                    </div>
                    <a href="../galeri.html" class="sm-round-icon" aria-label="Buka galeri"><?= $arrowSvg ?></a>
                </div>

                <div class="sm-bars-chart">
                    <?php foreach ($weeklyVisits as $idx => $d): ?>
                        <?php
                        $sum = $d['museum'] + $d['kauman'] + $d['pesisir'];
                        $barH = round(($sum / $maxWeekly) * 168);
                        $hPesisir = round(($d['pesisir'] / $sum) * $barH);
                        $hKauman = round(($d['kauman'] / $sum) * $barH);
                        $hMuseum = max(4, $barH - $hPesisir - $hKauman);
                        ?>
                        <div class="sm-bar-col">
                            <div class="sm-bar-stack" style="height: <?= $barH ?>px;" title="<?= e($d['day']) ?>: <?= $sum ?> pengunjung">
                                <span class="sm-bar-seg" style="height: <?= $hPesisir ?>px; background: #D8B362; --bar-delay: <?= 260 + $idx * 55 ?>ms;"></span>
                                <span class="sm-bar-seg" style="height: <?= $hKauman ?>px; background: #8B5A34; --bar-delay: <?= 300 + $idx * 55 ?>ms;"></span>
                                <span class="sm-bar-seg" style="height: <?= $hMuseum ?>px; background: #1F3347; --bar-delay: <?= 340 + $idx * 55 ?>ms;"></span>
                            </div>
                            <span class="sm-bar-day"><?= e($d['day']) ?></span>
                        </div>
                    <?php endforeach; ?>
                </div>

                <div class="sm-legend">
                    <span class="sm-legend-item"><span class="sm-legend-dot" style="background: #1F3347;"></span>Museum Batik</span>
                    <span class="sm-legend-item"><span class="sm-legend-dot" style="background: #8B5A34;"></span>Kampung Kauman</span>
                    <span class="sm-legend-item"><span class="sm-legend-dot" style="background: #D8B362;"></span>Pasir Kencana</span>
                </div>
            </div>
        </article>

        <article class="sm-card sm-card--dark sm-span-5" style="min-height: 300px; background: var(--sm-mesh-clay); --sm-delay: 220ms;">
            <span class="sm-card-grain" aria-hidden="true"></span>
            <div class="sm-card-inner">
                <div class="sm-head">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Pesisir Utara</div>
                        <div class="sm-card-title">Jam puncak matahari terbenam</div>
                        <p class="sm-card-sub">Berdasarkan kebiasaan kunjungan warga di dermaga kayu.</p>
                    </div>
                    <span class="sm-status-chip">Stabil</span>
                </div>

                <div style="margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between; gap: 16px;">
                    <div class="sm-metric-group">
                        <span data-dot-value="5.5" data-dot-size="lg" data-dot-color="#FFFFFF" data-dot-delay="360"></span>
                        <span class="sm-unit">sore</span>
                    </div>
                    <span style="font-size: 12.5px; text-align: right; color: rgba(255,255,255,0.78); line-height: 1.45;">
                        Paling ramai pada<br><strong style="color: #FFFFFF;">Sabtu &amp; Minggu</strong>
                    </span>
                </div>
            </div>
        </article>

        <article class="sm-card sm-card--dark sm-span-12" style="background: var(--sm-mesh-gold); --sm-delay: 280ms;">
            <img class="sm-card-img" src="../assets/images/hero-pekalongan.jpg" alt="" aria-hidden="true">
            <span class="sm-card-scrim" style="background: linear-gradient(120deg, rgba(19, 32, 46, 0.86) 0%, rgba(19, 32, 46, 0.6) 60%, rgba(124, 66, 33, 0.68) 100%);" aria-hidden="true"></span>
            <span class="sm-card-grain" aria-hidden="true"></span>
            <div class="sm-card-inner">
                <div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 20px;">
                    <div class="sm-head-copy">
                        <div class="sm-kicker">Langkah Berikutnya</div>
                        <div class="sm-card-title" style="font-size: 23px;">Atur reservasi rombongan atau perbarui direktori anggota</div>
                        <p class="sm-card-sub" style="max-width: 52ch;">Cetak struk reservasi baru untuk tamu atau kelola akun melalui tabel CRUD.</p>
                    </div>
                    <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                        <a href="../daftar-kontak.html" class="sm-cta-btn">Buat Reservasi <?= $arrowSvg ?></a>
                        <a href="users_crud.php" class="sm-cta-btn sm-cta-btn--ghost">Kelola Anggota <?= $arrowSvg ?></a>
                    </div>
                </div>
            </div>
        </article>
    </div>

    <!-- Compact Navigation Bar -->
    <div class="sm-quick-bar">
        <span>Navigasi cepat portal:</span>
        <div class="sm-quick-links">
            <a href="../index.html">Beranda</a>
            <a href="../budaya.html">Budaya &amp; Kuliner</a>
            <a href="../galeri.html">Galeri</a>
            <a href="../interaktif.html">Rencana Kunjungan</a>
            <a href="users_crud.php">CRUD Anggota</a>
            <a href="basic_demo.php">Data &amp; Uji HTTP</a>
            <a href="logout.php">Keluar</a>
        </div>
    </div>
</section>

<script src="../js/signal-matrix-dashboard.js"></script>

<?php render_php_footer(); ?>
