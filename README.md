# Pekalongan Heritage — Website Pemrograman Web Lengkap

Website bertema **Pekalongan Heritage** (*Kota Kreatif Dunia UNESCO*) dengan file terpisah yang mencakup seluruh materi **HTML5, CSS3, Bootstrap v5.3, JavaScript & DOM, PHP, dan MySQL**.

## Struktur File

```text
Final Ass Web Program/
├── index.html                  # Beranda (HTML5 semantic, CSS Flexbox/Float/Position/Overflow, iframe lokal)
├── budaya.html                 # Budaya, Ragam Motif (ul/ol), & Tabel Menu Kuliner (table)
├── galeri.html                 # Galeri & Komponen Bootstrap v5.3 via CDN
├── interaktif.html             # Laboratorium JavaScript & DOM Session 08 (ubah h1 & To-Do List)
├── daftar-kontak.html          # Formulir Lengkap HTML5 (GET & POST, semua tipe input & validasi)
├── embed-jadwal.html           # Halaman lokal untuk <iframe> & demo aman document.write()
├── css/
│   └── style.css               # Stylesheet eksternal lengkap
├── js/
│   ├── app.js                  # Skrip global (navigasi mobile, active link, back-to-top, console.log)
│   └── interaktif.js           # Materi JS lengkap & DOM To-Do List
├── assets/images/              # 6 foto lokal bertema Pekalongan Heritage
├── database/
│   └── database.sql            # DDL & DML MySQL (test_db & tabel users dengan bcrypt hash)
└── php/
    ├── config.php              # Koneksi MySQLi, helper session, escape XSS, CSRF & flash alert
    ├── auth_check.php          # Middleware proteksi session
    ├── basic_demo.php          # PHP Dasar, array asosiatif, $_GET/$_POST & simulasi login statis
    ├── register.php            # Registrasi dengan validasi, INSERT & password_hash()
    ├── login.php               # Login MySQL (SELECT, password_verify, session & cookie demo)
    ├── dashboard.php           # Dashboard terproteksi session
    ├── users_crud.php          # CRUD Users (Create, Read, Delete, search $_GET & pagination)
    ├── user_edit.php           # Update data user
    └── logout.php              # Hapus session & redirect logout
```

## Cara Menjalankan

### 1. Halaman Frontend (HTML, CSS, Bootstrap, JS)
- Dapat langsung dibuka di browser (`index.html`) atau melalui **Live Server** / web server lokal.
- Catatan: Halaman `galeri.html` memuat **Bootstrap v5.3** dari CDN, sehingga koneksi internet diperlukan agar gaya & carousel Bootstrap tampil penuh.

### 2. Modul Backend (PHP & MySQL via Laragon / XAMPP)
1. Salin folder proyek ke web root server lokal Anda:
   - **Laragon**: `C:\laragon\www\pekalongan-heritage`
   - **XAMPP**: `C:\xampp\htdocs\pekalongan-heritage`
2. Nyalakan **Apache** dan **MySQL** di Laragon / XAMPP.
3. Buka **phpMyAdmin** (`http://localhost/phpmyadmin`).
4. Pilih tab **Import** → unggah file `database/database.sql` → klik **Go / Import**.
   - Ini akan membuat database `test_db`, tabel `users`, dan 3 akun demo dengan password bcrypt valid.
5. Jika MySQL lokal Anda memiliki password berbeda, sesuaikan konstanta `DB_USER` / `DB_PASS` di `php/config.php`.
6. Buka website melalui browser: `http://localhost/pekalongan-heritage/index.html` (atau langsung `http://localhost/pekalongan-heritage/php/login.php`).

## Akun Demo MySQL (`test_db.users`)

| Username | Email | Password | Peran |
| :--- | :--- | :--- | :--- |
| `admin` | `admin@pekalongan.id` | `admin123` | Admin |
| `kurator` | `kurator@pekalongan.id` | `pekalongan2026` | Kurator |
| `tamu` | `tamu@pekalongan.id` | `tamu123` | Pengunjung |

*(Untuk demo login statis tanpa database di `php/basic_demo.php`: username `heritage`, password `batik123`.)*

## Peta Cakupan Materi

- **HTML**: `index.html`, `budaya.html`, `daftar-kontak.html`, `embed-jadwal.html` (struktur dasar, heading/teks, `<img>`, `<a>`/anchor, `<ul>`/`<ol>`/`<li>`, `<table>`, `<form>` GET/POST & semua tipe input, Semantic HTML5, `<iframe>` lokal).
- **CSS**: `css/style.css` (selector tag/class/id/`:hover`/`:active`, tipografi & warna, box model & transition, display & overflow `hidden`/`scroll`, positioning `static`/`relative`/`absolute`/`fixed`/`z-index`, `float`/`clear`, Flexbox lengkap termasuk `order`).
- **Bootstrap v5.3**: `galeri.html` (`.container`/`.container-fluid`/`.row`/`.col-*`, Navbar, `.btn-*`, Cards, Carousel, Form `.form-control`/`.form-select`/`.form-label`/`.form-group`/`.form-inline`, Alerts, utilitas spacing/flex/warna).
- **JavaScript & DOM**: `js/app.js`, `js/interaktif.js`, `interaktif.html`, `embed-jadwal.html` (`document.write()`, `console.log()`, `innerHTML`, `alert()`, `confirm()`, `var`/`let`/`const`, tipe data, scope, operator, `typeof`, `prompt()` + array + logika diskon, `if`/`else`/`switch`/loop/`break`/`continue`, Function Declaration & Expression + default/multi-parameter, DOM ubah `<h1>` & To-Do List).
- **PHP**: `php/*.php` (variabel, `echo`, array asosiatif, `$_GET`/`$_POST`, login statis, validasi registrasi, CRUD, session, `password_hash()`, `password_verify()`, bonus demo Cookie & Pagination Sesi 12).
- **MySQL**: `database/database.sql` & query prepared statement di `php/*.php` (`CREATE DATABASE test_db`, `USE test_db`, `CREATE TABLE users`, `INSERT`, `SELECT`, `UPDATE`, `DELETE`, panduan phpMyAdmin).
