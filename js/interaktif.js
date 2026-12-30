/* ==========================================================================
   PEKALONGAN HERITAGE - INTERAKTIF & DOM (js/interaktif.js)
   Mencakup materi JavaScript lengkap:
   - Output: console.log(), innerHTML, alert(), confirm()
   - Variabel & tipe data: var, let, const, String, Number, Boolean, Array, Object
   - Scope: Global, Local, Block
   - Operator: aritmatika, penugasan, perbandingan, logika, typeof
   - Input dialog: prompt() + manipulasi array + logika diskon
   - Kontrol alur: if, if...else, if...else if...else, switch, for, while, do...while, for...of, for...in, break, continue
   - Fungsi: Function Declaration, Function Expression, return, default parameter, multi-parameter
   - DOM (Session 08): ubah <h1> via id & To-Do List (tambah <li> ke <ul>, hapus, update DOM)
   ========================================================================== */

// --- 1. SCOPE GLOBAL & VARIABEL (var, let, const) ---
var namaPortal = "Pekalongan Heritage";       // Global scope (var)
let jumlahKunjunganSesi = 1;                  // Global scope (let)
const tarifDasarMuseum = 7000;                // Global scope (const)
const tarifWorkshopBatik = 50000;

// Tipe Data Kompleks: Array & Object
let katalogBatik = [
    "Batik Jlamprang",
    "Batik Tujuh Rupa",
    "Batik Buketan",
    "Batik Terang Bulan",
    "Batik Liong"
];

const infoMuseum = {
    nama: "Museum Batik Pekalongan",
    lokasi: "Kawasan Jetayu, Kota Pekalongan",
    tahunBerdiri: 2006,
    bukaSetiapHari: true,
    jumlahRuangPamer: 3
};

// --- 2. FUNGSI: Declaration, Expression, Return, Default & Multi-parameter ---
// Function Declaration dengan multi-parameter & default parameter
function hitungTotalTiket(jumlahPengunjung, hargaSatuan = tarifDasarMuseum, kodeMember = "UMUM") {
    // Local Scope
    let subtotal = jumlahPengunjung * hargaSatuan;
    let persenDiskon = 0;

    // Kontrol Alur: if / else if / else
    if (kodeMember === "PELAJAR" || jumlahPengunjung >= 10) {
        persenDiskon = 0.20;
    } else if (kodeMember === "WARISAN" && subtotal >= 35000) {
        persenDiskon = 0.15;
    } else if (jumlahPengunjung >= 5) {
        persenDiskon = 0.10;
    } else {
        persenDiskon = 0;
    }

    // Operator penugasan (-=) dan aritmatika (*)
    let potongan = subtotal * persenDiskon;
    let totalAkhir = subtotal;
    totalAkhir -= potongan;

    return {
        subtotal: subtotal,
        persenDiskon: persenDiskon * 100,
        potongan: potongan,
        totalAkhir: totalAkhir
    };
}

// Function Expression
const formatRupiah = function (nominal) {
    return "Rp " + Number(nominal).toLocaleString("id-ID");
};

// --- 3. DEMO VARIABEL, TIPE DATA, SCOPE, OPERATOR & TYPEOF ---
function jalankanDemoVariabelOperator() {
    var hasilEl = document.getElementById("output-dasar");
    let angkaA = 10;
    let angkaB = 3;

    // Operator aritmatika: +, -, *, /, %, ++, --
    let tambah = angkaA + angkaB;
    let kurang = angkaA - angkaB;
    let kali = angkaA * angkaB;
    let bagi = (angkaA / angkaB).toFixed(2);
    let sisa = angkaA % angkaB;
    let counter = 5;
    counter++;
    let setelahInc = counter;
    counter--;
    let setelahDec = counter;

    // Operator penugasan: =, +=, -=, *=, /=, %=
    let nilai = 20;
    nilai += 10;   // 30
    nilai -= 5;    // 25
    nilai *= 2;    // 50
    nilai /= 5;    // 10
    nilai %= 4;    // 2

    // Demonstrasi Block Scope
    let statusBlock = "di luar blok";
    {
        let statusBlock = "di dalam blok { let }";
        console.log("Block Scope:", statusBlock);
    }

    // Operator perbandingan & logika
    let cekLoose = (angkaA == "10");     // true
    let cekStrict = (angkaA === "10");   // false
    let cekNotEq = (angkaA != 5);        // true
    let cekStrictNot = (angkaA !== "10");// true
    let cekBesar = (angkaA > angkaB);    // true
    let cekKecil = (angkaA < angkaB);    // false
    let cekBesarSama = (angkaA >= 10);   // true
    let cekKecilSama = (angkaB <= 3);    // true
    let logikaAND = infoMuseum.bukaSetiapHari && angkaA > 5;
    let logikaOR = infoMuseum.tahunBerdiri < 2000 || angkaA === 10;
    let logikaNOT = !false;

    jumlahKunjunganSesi++;
    console.log("Demo JS dijalankan ke-" + jumlahKunjunganSesi, infoMuseum);

    hasilEl.className = "result-box success";
    hasilEl.innerHTML =
        "<strong>1. Tipe Data &amp; <code>typeof</code>:</strong><br>" +
        "String: \"" + namaPortal + "\" (<code>" + typeof namaPortal + "</code>) | " +
        "Number: " + tarifDasarMuseum + " (<code>" + typeof tarifDasarMuseum + "</code>) | " +
        "Boolean: " + infoMuseum.bukaSetiapHari + " (<code>" + typeof infoMuseum.bukaSetiapHari + "</code>) | " +
        "Array: " + katalogBatik.length + " motif (<code>" + typeof katalogBatik + "</code>) | " +
        "Object: " + infoMuseum.nama + " (<code>" + typeof infoMuseum + "</code>)<br><br>" +
        "<strong>2. Scope:</strong> Global (<code>namaPortal</code>), Local (di dalam fungsi), Block (<code>statusBlock</code> tetap \"" + statusBlock + "\").<br><br>" +
        "<strong>3. Operator Aritmatika (10 &amp; 3):</strong> " +
        "+ = " + tambah + ", - = " + kurang + ", * = " + kali + ", / = " + bagi + ", % = " + sisa +
        ", ++ → " + setelahInc + ", -- → " + setelahDec + ".<br>" +
        "<strong>4. Operator Penugasan berantai:</strong> 20 → +=10 → -=5 → *=2 → /=5 → %=4 menghasilkan <strong>" + nilai + "</strong>.<br>" +
        "<strong>5. Perbandingan:</strong> 10==\"10\" (" + cekLoose + "), 10===\"10\" (" + cekStrict + "), != (" + cekNotEq + "), !== (" + cekStrictNot + "), > (" + cekBesar + "), < (" + cekKecil + "), >= (" + cekBesarSama + "), <= (" + cekKecilSama + ").<br>" +
        "<strong>6. Logika:</strong> AND (" + logikaAND + "), OR (" + logikaOR + "), NOT (" + logikaNOT + ").";
}

// --- 4. INPUT DIALOG prompt(), MANIPULASI ARRAY & KALKULATOR DISKON ---
function jalankanPromptDiskon() {
    let nama = prompt("Masukkan nama Anda untuk simulasi tiket Museum Batik:", "Tamu Heritage");
    if (nama === null) {
        alert("Simulasi dibatalkan.");
        return;
    }

    let inputJumlah = prompt("Halo " + nama + ", berapa jumlah tiket yang ingin dipesan? (Min 1)", "6");
    let jumlah = parseInt(inputJumlah, 10);

    if (isNaN(jumlah) || jumlah < 1) {
        alert("Jumlah tiket harus berupa angka minimal 1.");
        return;
    }

    let kode = prompt("Masukkan kode member (UMUM / PELAJAR / WARISAN):", "PELAJAR");
    kode = kode ? kode.trim().toUpperCase() : "UMUM";

    let hasil = hitungTotalTiket(jumlah, tarifDasarMuseum, kode);
    let outputEl = document.getElementById("output-diskon");
    outputEl.className = "result-box success";
    outputEl.innerHTML =
        "<strong>Ringkasan Pemesanan (via <code>prompt()</code>)</strong><br>" +
        "Nama Pemesan: <strong>" + escapeHtml(nama) + "</strong><br>" +
        "Jumlah Tiket: " + jumlah + " × " + formatRupiah(tarifDasarMuseum) + " = " + formatRupiah(hasil.subtotal) + "<br>" +
        "Kode / Diskon: <strong>" + escapeHtml(kode) + " (" + hasil.persenDiskon + "%)</strong> → Potongan " + formatRupiah(hasil.potongan) + "<br>" +
        "Total Bayar: <strong>" + formatRupiah(hasil.totalAkhir) + "</strong>";
}

function tambahMotifArray() {
    let input = document.getElementById("input-motif");
    let motifBaru = input.value.trim();
    if (!motifBaru) {
        alert("Silakan ketik nama motif Batik Pekalongan terlebih dahulu.");
        return;
    }
    katalogBatik.push(motifBaru);
    input.value = "";
    renderKatalogBatik();
}

function hapusMotifTerakhir() {
    if (katalogBatik.length === 0) {
        alert("Daftar motif sudah kosong.");
        return;
    }
    let konfirmasi = confirm("Hapus motif terakhir (" + katalogBatik[katalogBatik.length - 1] + ") dari katalog?");
    if (konfirmasi) {
        katalogBatik.pop();
        renderKatalogBatik();
    }
}

function renderKatalogBatik() {
    let el = document.getElementById("output-array");
    if (!el) return;
    let html = "<strong>Daftar Motif Batik (" + katalogBatik.length + " item):</strong><ol>";
    // Kontrol alur: for...of
    for (const motif of katalogBatik) {
        html += "<li>" + escapeHtml(motif) + "</li>";
    }
    html += "</ol>";
    el.innerHTML = html;
}

// --- 5. KONTROL ALUR: switch, for, while, do...while, for...in, break, continue ---
function cekRekomendasiHari() {
    let pilihan = document.getElementById("select-hari").value;
    let outputEl = document.getElementById("output-kontrol");
    let rekomendasi = "";

    // Kontrol alur: switch
    switch (pilihan) {
        case "senin":
        case "selasa":
            rekomendasi = "Pagi hari ideal untuk mengunjungi <strong>Museum Batik Pekalongan</strong> karena ruang pamer relatif lengang.";
            break;
        case "rabu":
        case "kamis":
            rekomendasi = "Jadwalkan <strong>workshop canting di Kampung Batik Kauman</strong> lalu makan siang Nasi Megono di sekitar alun-alun.";
            break;
        case "jumat":
            rekomendasi = "Susuri <strong>Kawasan Kota Lama Jetayu</strong> di sore hari sambil singgah mencicipi Soto Tauto.";
            break;
        case "sabtu":
        case "minggu":
            rekomendasi = "Awali di Kauman, lanjut kuliner siang, lalu tutup hari menjelang senja di <strong>Pantai Pasir Kencana</strong>.";
            break;
        default:
            rekomendasi = "Pilih hari kunjungan terlebih dahulu.";
    }

    // Urutan titik singgah menggunakan for (dengan continue & break)
    let urutanFor = [];
    for (let i = 1; i <= 7; i++) {
        if (i === 3) {
            continue;
        }
        if (i === 6) {
            break;
        }
        urutanFor.push("Titik " + i);
    }

    // Ringkasan sesi menggunakan while
    let hitungWhile = 1;
    let teksWhile = [];
    while (hitungWhile <= 3) {
        teksWhile.push("Sesi " + hitungWhile);
        hitungWhile++;
    }

    // Langkah singkat menggunakan do...while
    let langkahDo = 1;
    let teksDo = [];
    do {
        teksDo.push("Tahap " + langkahDo);
        langkahDo++;
    } while (langkahDo <= 2);

    // Log detail objek infoMuseum ke console (for...in)
    let propertiObj = [];
    for (const key in infoMuseum) {
        propertiObj.push(key + ": " + infoMuseum[key]);
    }
    console.log("Rute hari " + pilihan, propertiObj);

    outputEl.className = "result-box success";
    outputEl.innerHTML =
        "<strong>Saran hari " + escapeHtml(pilihan.charAt(0).toUpperCase() + pilihan.slice(1)) + ":</strong> " + rekomendasi + "<br>" +
        "<span class=\"meta-note\" style=\"display:block; margin-top:8px;\">Rute singgah: " + urutanFor.join(" → ") +
        " · Pembagian waktu: " + teksWhile.join(", ") + " (" + teksDo.join(" & ") + ").</span>";
}

// --- 6. DOM SESSION 08: Ubah <h1> via id (Sapaan Bahasa Jawa / Indonesia) ---
let judulBerubah = false;
function ubahJudulHero() {
    let h1 = document.getElementById("main-title");
    let info = document.getElementById("status-dom-h1");
    let btn = document.querySelector('button[onclick="ubahJudulHero()"]');
    if (!h1) return;

    judulBerubah = !judulBerubah;
    if (judulBerubah) {
        h1.innerHTML = "Sugeng rawuh ing Kutha Batik Pekalongan";
        h1.style.color = "#F2DFB4";
        if (info) info.innerHTML = "Menampilkan sapaan dalam <em>Basa Jawa</em>. Tekan tombol lagi untuk kembali ke Bahasa Indonesia.";
        if (btn) btn.textContent = "Kembali ke Indonesia";
    } else {
        h1.innerHTML = "Susun rencana singgah di <em>Pekalongan</em>";
        h1.style.color = "#FFFFFF";
        if (info) info.innerHTML = "Simpan daftar tujuan Anda, perkirakan biaya tiket rombongan, catat motif incaran, dan lihat saran rute sesuai hari kunjungan.";
        if (btn) btn.textContent = "Sapaan Bahasa Jawa";
    }
}

// --- 7. DOM SESSION 08: To-Do List Rencana Kunjungan ---
let daftarRencana = [
    { teks: "Kunjungi Museum Batik di Kawasan Jetayu", selesai: true },
    { teks: "Workshop canting di Kampung Batik Kauman", selesai: false },
    { teks: "Kuliner Nasi Megono &amp; Soto Tauto", selesai: false }
];

function simpanDanRenderTodo() {
    try {
        localStorage.setItem("pekalongan_todo_v1", JSON.stringify(daftarRencana));
    } catch (e) {
        // Abaikan jika storage diblokir browser
    }
    renderTodoList();
}

function renderTodoList() {
    let ul = document.getElementById("todo-ul");
    let counterEl = document.getElementById("todo-counter");
    if (!ul) return;

    ul.innerHTML = "";
    let jumlahSelesai = 0;

    daftarRencana.forEach(function (item, index) {
        if (item.selesai) jumlahSelesai++;

        let li = document.createElement("li");
        li.className = "todo-item" + (item.selesai ? " done" : "");

        let span = document.createElement("span");
        span.className = "todo-text";
        span.innerHTML = item.teks;
        span.title = "Klik untuk menandai selesai / belum selesai";
        span.addEventListener("click", function () {
            daftarRencana[index].selesai = !daftarRencana[index].selesai;
            simpanDanRenderTodo();
        });

        let actions = document.createElement("div");
        actions.className = "todo-actions";

        let btnToggle = document.createElement("button");
        btnToggle.type = "button";
        btnToggle.className = "btn-mini";
        btnToggle.textContent = item.selesai ? "Batal" : "Selesai";
        btnToggle.addEventListener("click", function () {
            daftarRencana[index].selesai = !daftarRencana[index].selesai;
            simpanDanRenderTodo();
        });

        let btnHapus = document.createElement("button");
        btnHapus.type = "button";
        btnHapus.className = "btn-mini btn-mini-danger";
        btnHapus.textContent = "Hapus";
        btnHapus.addEventListener("click", function () {
            if (confirm("Hapus agenda ini dari daftar kunjungan?")) {
                daftarRencana.splice(index, 1);
                simpanDanRenderTodo();
            }
        });

        actions.appendChild(btnToggle);
        actions.appendChild(btnHapus);
        li.appendChild(span);
        li.appendChild(actions);
        ul.appendChild(li);
    });

    if (counterEl) {
        counterEl.textContent = jumlahSelesai + " / " + daftarRencana.length + " agenda selesai";
    }
}

function tambahTodoItem(event) {
    if (event) event.preventDefault();
    let input = document.getElementById("todo-input");
    if (!input) return;

    let nilai = input.value.trim();
    if (!nilai) {
        alert("Masukkan nama agenda kunjungan terlebih dahulu.");
        return;
    }

    daftarRencana.push({ teks: escapeHtml(nilai), selesai: false });
    input.value = "";
    simpanDanRenderTodo();
}

// Helper keamanan output HTML
function escapeHtml(teks) {
    return String(teks)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Inisialisasi saat halaman interaktif dimuat
document.addEventListener("DOMContentLoaded", function () {
    // Load localStorage jika ada
    try {
        let tersimpan = localStorage.getItem("pekalongan_todo_v1");
        if (tersimpan) {
            let parsed = JSON.parse(tersimpan);
            if (Array.isArray(parsed)) {
                daftarRencana = parsed;
            }
        }
    } catch (e) {
        // Gunakan default array
    }

    renderKatalogBatik();
    renderTodoList();

    let formTodo = document.getElementById("todo-form");
    if (formTodo) {
        formTodo.addEventListener("submit", tambahTodoItem);
    }

    let formKalkulator = document.getElementById("form-kalkulator");
    if (formKalkulator) {
        formKalkulator.addEventListener("submit", function (e) {
            e.preventDefault();
            let qty = parseInt(document.getElementById("calc-qty").value, 10) || 1;
            let harga = parseInt(document.getElementById("calc-paket").value, 10) || tarifDasarMuseum;
            let member = document.getElementById("calc-member").value;
            let res = hitungTotalTiket(qty, harga, member);
            let box = document.getElementById("output-diskon");
            box.className = "result-box success";
            box.innerHTML =
                "<strong>Estimasi Biaya Kunjungan:</strong> " +
                qty + " pax × " + formatRupiah(harga) + " = " + formatRupiah(res.subtotal) +
                " | Diskon (" + res.persenDiskon + "%): -" + formatRupiah(res.potongan) +
                " | <strong>Total: " + formatRupiah(res.totalAkhir) + "</strong>";
        });
    }
});
