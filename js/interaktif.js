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
    // Local Scope & sanitasi input numerik
    let qty = Math.max(1, Math.floor(Number(jumlahPengunjung) || 1));
    let harga = Math.max(0, Number(hargaSatuan) || 0);
    let member = String(kodeMember || "UMUM").trim().toUpperCase();
    let subtotal = qty * harga;
    let persenDiskon = 0;

    // Kontrol Alur: if / else if / else (selaras dengan label dropdown UI)
    if (member === "PELAJAR" || qty >= 10) {
        persenDiskon = 0.20;
    } else if (member === "WARISAN") {
        persenDiskon = 0.15;
    } else if (qty >= 5) {
        persenDiskon = 0.10;
    } else {
        persenDiskon = 0;
    }

    // Operator penugasan (-=) dan aritmatika (*)
    let potongan = Math.round(subtotal * persenDiskon);
    let totalAkhir = subtotal;
    totalAkhir -= potongan;

    return {
        qty: qty,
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
    nama = nama.trim() || "Tamu Heritage";

    let inputJumlah = prompt("Halo " + nama + ", berapa jumlah tiket yang ingin dipesan? (1–100)", "6");
    if (inputJumlah === null) {
        alert("Simulasi dibatalkan.");
        return;
    }
    let jumlah = parseInt(inputJumlah, 10);

    if (isNaN(jumlah) || jumlah < 1 || jumlah > 100) {
        alert("Jumlah tiket harus berupa angka antara 1 sampai 100.");
        return;
    }

    let inputKode = prompt("Masukkan kode member (UMUM / PELAJAR / WARISAN):", "PELAJAR");
    if (inputKode === null) {
        alert("Simulasi dibatalkan.");
        return;
    }
    let kode = inputKode.trim().toUpperCase() || "UMUM";

    let hasil = hitungTotalTiket(jumlah, tarifDasarMuseum, kode);
    let outputEl = document.getElementById("output-diskon");
    outputEl.className = "result-box success";
    outputEl.innerHTML =
        "<strong>Ringkasan Pemesanan (via <code>prompt()</code>)</strong><br>" +
        "Nama Pemesan: <strong>" + escapeHtml(nama) + "</strong><br>" +
        "Jumlah Tiket: " + hasil.qty + " × " + formatRupiah(tarifDasarMuseum) + " = " + formatRupiah(hasil.subtotal) + "<br>" +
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
    let sudahAda = katalogBatik.some(function (m) {
        return m.toLowerCase() === motifBaru.toLowerCase();
    });
    if (sudahAda) {
        alert("Motif \"" + motifBaru + "\" sudah ada di daftar.");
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
let activeHariRute = null;

function getLangAktif() {
    if (window.PekalonganI18n && typeof window.PekalonganI18n.getLang === "function") {
        return window.PekalonganI18n.getLang() === "en" ? "en" : "id";
    }
    try {
        return localStorage.getItem("pekalongan_lang") === "en" ? "en" : "id";
    } catch (e) {
        return "id";
    }
}

function getLabelHari(kode, lang) {
    const map = {
        senin:  { id: "Senin",  en: "Monday" },
        selasa: { id: "Selasa", en: "Tuesday" },
        rabu:   { id: "Rabu",   en: "Wednesday" },
        kamis:  { id: "Kamis",  en: "Thursday" },
        jumat:  { id: "Jumat",  en: "Friday" },
        sabtu:  { id: "Sabtu",  en: "Saturday" },
        minggu: { id: "Minggu", en: "Sunday" }
    };
    return map[kode] ? map[kode][lang] : kode;
}

function cekRekomendasiHari(forcedLang) {
    let selectEl = document.getElementById("select-hari");
    let outputEl = document.getElementById("output-kontrol");
    if (!selectEl || !outputEl) return;

    let pilihan = selectEl.value;
    let lang = forcedLang === "en" || forcedLang === "id" ? forcedLang : getLangAktif();
    let isEn = lang === "en";
    activeHariRute = pilihan;

    let plan = null;

    // Kontrol alur: switch
    switch (pilihan) {
        case "senin":
        case "selasa":
            plan = {
                mood: isEn ? "Quiet & unhurried" : "Santai & lengang",
                window: isEn ? "08:00 – 16:30 WIB" : "08.00 – 16.30 WIB",
                summary: isEn
                    ? "Mornings are ideal for exploring the Batik Museum in Jetayu while galleries are still calm."
                    : "Pagi hari ideal untuk mengunjungi Museum Batik Pekalongan karena ruang pamer masih lengang.",
                stops: [
                    { time: isEn ? "08:00" : "08.00", place: isEn ? "Batik Museum" : "Museum Batik", note: isEn ? "3 heritage galleries" : "3 ruang pamer utama" },
                    { time: isEn ? "10:30" : "10.30", place: isEn ? "Jetayu Old Town" : "Kota Lama Jetayu", note: isEn ? "Indisch architecture walk" : "Susur fasad Indisch" },
                    { time: isEn ? "12:30" : "12.30", place: "Soto Tauto", note: isEn ? "Warm tauco lunch" : "Makan siang kuah tauco" },
                    { time: isEn ? "14:30" : "14.30", place: isEn ? "Kauman Village" : "Kampung Kauman", note: isEn ? "Browse batik galleries" : "Lihat galeri pengrajin" }
                ],
                tip: isEn
                    ? "Arrive before 09:00 for soft morning light on the colonial facade."
                    : "Datang sebelum pukul 09.00 WIB untuk cahaya pagi terbaik di fasad kolonial."
            };
            break;
        case "rabu":
        case "kamis":
            plan = {
                mood: isEn ? "Craft & cuisine" : "Bengkel & kuliner",
                window: isEn ? "09:00 – 17:00 WIB" : "09.00 – 17.00 WIB",
                summary: isEn
                    ? "Pair a hands-on canting session in Kauman with a classic Nasi Megono lunch nearby."
                    : "Jadwalkan lokakarya canting di Kampung Batik Kauman lalu makan siang Nasi Megono di sekitar alun-alun.",
                stops: [
                    { time: isEn ? "09:00" : "09.00", place: isEn ? "Kauman Village" : "Kampung Kauman", note: isEn ? "Hands-on canting workshop" : "Praktik canting & malam" },
                    { time: isEn ? "12:00" : "12.00", place: "Nasi Megono", note: isEn ? "Local lunch spot" : "Kuliner siang khas" },
                    { time: isEn ? "13:30" : "13.30", place: isEn ? "Batik Museum" : "Museum Batik", note: isEn ? "Compare classic motifs" : "Bandingkan motif klasik" },
                    { time: isEn ? "15:30" : "15.30", place: "Teh Melati Poci", note: isEn ? "Clay-pot tea break" : "Rehat teh poci gula batu" }
                ],
                tip: isEn
                    ? "Wear comfortable clothes that you don't mind getting a touch of wax on."
                    : "Gunakan pakaian santai yang nyaman saat mencoba malam panas di meja canting."
            };
            break;
        case "jumat":
            plan = {
                mood: isEn ? "Afternoon stroll" : "Jalan kaki sore",
                window: isEn ? "09:00 – 19:00 WIB" : "09.00 – 19.00 WIB",
                summary: isEn
                    ? "Take a slower afternoon loop through Jetayu Old Town and warm up with Soto Tauto and Kopi Tahlil."
                    : "Susuri Kawasan Kota Lama Jetayu di sore hari lalu hangatkan malam dengan Soto Tauto dan Kopi Tahlil.",
                stops: [
                    { time: isEn ? "09:00" : "09.00", place: isEn ? "Batik Museum" : "Museum Batik", note: isEn ? "Morning gallery visit" : "Kunjungan galeri pagi" },
                    { time: isEn ? "13:30" : "13.30", place: isEn ? "Kauman Studios" : "Sentra Kauman", note: isEn ? "Shop directly from makers" : "Belanja langsung dari perajin" },
                    { time: isEn ? "15:30" : "15.30", place: isEn ? "Jetayu Old Town" : "Kota Lama Jetayu", note: isEn ? "Golden-hour photo walk" : "Foto sore area bersejarah" },
                    { time: isEn ? "18:00" : "18.00", place: "Soto Tauto & Kopi", note: isEn ? "Evening culinary stop" : "Singgah kuliner malam" }
                ],
                tip: isEn
                    ? "Factor in Friday midday prayer hours (11:30–13:00) when planning transfers."
                    : "Sesuaikan jadwal perpindahan dengan waktu salat Jumat (11.30–13.00 WIB)."
            };
            break;
        case "sabtu":
        case "minggu":
            plan = {
                mood: isEn ? "Coast & sunset" : "Pesisir & senja",
                window: isEn ? "08:30 – 18:30 WIB" : "08.30 – 18.30 WIB",
                summary: isEn
                    ? "Start in Kauman, enjoy lunch downtown, and finish with sunset on the Pasir Kencana pier."
                    : "Awali di Kampung Kauman, lanjut kuliner siang, lalu tutup hari menjelang senja di Pantai Pasir Kencana.",
                stops: [
                    { time: isEn ? "08:30" : "08.30", place: isEn ? "Kauman Village" : "Kampung Kauman", note: isEn ? "Gallery walk & workshop" : "Galeri & lokakarya" },
                    { time: isEn ? "11:30" : "11.30", place: isEn ? "Batik Museum" : "Museum Batik", note: isEn ? "Jetayu heritage stop" : "Singgah di kawasan Jetayu" },
                    { time: isEn ? "13:30" : "13.30", place: "Pindang Tetel", note: isEn ? "Savory kluwek lunch" : "Makan siang kuah kluwek" },
                    { time: isEn ? "16:30" : "16.30", place: "Pasir Kencana", note: isEn ? "Java Sea sunset pier" : "Senja di dermaga kayu" }
                ],
                tip: isEn
                    ? "Weekends get lively after 16:00—arrive at the beach pier a little earlier."
                    : "Akhir pekan ramai mulai pukul 16.00 WIB—tiba lebih awal untuk posisi nyaman di dermaga."
            };
            break;
        default:
            outputEl.className = "result-box route-rec-empty";
            outputEl.innerHTML = isEn
                ? "Choose a day and click <strong>Show Tip</strong>."
                : "Pilih hari kunjungan lalu tekan <strong>Lihat Saran</strong>.";
            return;
    }

    // Demonstrasi kontrol alur for (continue & break), while, do...while, for...in di console
    let urutanFor = [];
    for (let i = 1; i <= 7; i++) {
        if (i === 3) continue;
        if (i === 6) break;
        urutanFor.push("Titik " + i);
    }
    let hitungWhile = 1;
    let teksWhile = [];
    while (hitungWhile <= 3) {
        teksWhile.push("Sesi " + hitungWhile);
        hitungWhile++;
    }
    let langkahDo = 1;
    let teksDo = [];
    do {
        teksDo.push("Tahap " + langkahDo);
        langkahDo++;
    } while (langkahDo <= 2);
    let propertiObj = [];
    for (const key in infoMuseum) {
        if (Object.prototype.hasOwnProperty.call(infoMuseum, key)) {
            propertiObj.push(key + ": " + infoMuseum[key]);
        }
    }
    console.log("Rute hari " + pilihan, { urutanFor, teksWhile, teksDo, infoMuseum: propertiObj });

    let stopsHtml = plan.stops.map(function (s, idx) {
        return (
            '<div class="route-stop">' +
                '<span class="route-stop-time">' + escapeHtml(s.time) + '</span>' +
                '<div class="route-stop-body">' +
                    '<strong>' + (idx + 1) + '. ' + escapeHtml(s.place) + '</strong>' +
                    '<span>' + escapeHtml(s.note) + '</span>' +
                '</div>' +
            '</div>'
        );
    }).join("");

    let dayLabel = getLabelHari(pilihan, lang);
    let tipLabel = isEn ? "Tip" : "Catatan";

    outputEl.className = "result-box route-rec-box";
    outputEl.innerHTML =
        '<div class="route-rec-head">' +
            '<div class="route-rec-badges">' +
                '<span class="route-day-badge">' + escapeHtml(dayLabel) + '</span>' +
                '<span class="route-mood-pill">' + escapeHtml(plan.mood) + '</span>' +
            '</div>' +
            '<span class="route-window">' + escapeHtml(plan.window) + '</span>' +
        '</div>' +
        '<p class="route-rec-summary">' + escapeHtml(plan.summary) + '</p>' +
        '<div class="route-timeline">' + stopsHtml + '</div>' +
        '<div class="route-rec-tip"><strong>' + tipLabel + ':</strong> ' + escapeHtml(plan.tip) + '</div>';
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
        if (info) info.textContent = "Daftar tujuan, perkiraan biaya, saran rute harian, dan motif incaran.";
        if (btn) btn.textContent = "Sapaan Bahasa Jawa";
    }
}

// --- 7. DOM SESSION 08: To-Do List Rencana Kunjungan ---
let daftarRencana = [
    { teks: "Kunjungi Museum Batik di Kawasan Jetayu", selesai: true },
    { teks: "Workshop canting di Kampung Batik Kauman", selesai: false },
    { teks: "Kuliner Nasi Megono & Soto Tauto", selesai: false }
];

function decodeLegacyEntities(str) {
    return String(str)
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
}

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
        span.textContent = item.teks;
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

    daftarRencana.push({ teks: nilai, selesai: false });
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
                let valid = parsed
                    .filter(function (item) {
                        return item && typeof item === "object" && typeof item.teks === "string" && item.teks.trim() !== "";
                    })
                    .map(function (item) {
                        return { teks: decodeLegacyEntities(item.teks), selesai: Boolean(item.selesai) };
                    });
                daftarRencana = valid;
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

    let selectHari = document.getElementById("select-hari");
    if (selectHari) {
        selectHari.addEventListener("change", function () {
            if (activeHariRute !== null) {
                cekRekomendasiHari();
            }
        });
    }

    window.addEventListener("pekalongan:langchange", function (e) {
        let nextLang = e.detail && e.detail.lang === "en" ? "en" : "id";
        if (activeHariRute !== null) {
            cekRekomendasiHari(nextLang);
        }
    });

    let formKalkulator = document.getElementById("form-kalkulator");
    if (formKalkulator) {
        formKalkulator.addEventListener("submit", function (e) {
            e.preventDefault();
            let rawQty = parseInt(document.getElementById("calc-qty").value, 10);
            let qty = isNaN(rawQty) ? 1 : Math.min(100, Math.max(1, rawQty));
            document.getElementById("calc-qty").value = qty;
            let harga = parseInt(document.getElementById("calc-paket").value, 10);
            if (isNaN(harga) || harga < 0) harga = tarifDasarMuseum;
            let member = document.getElementById("calc-member").value;
            let res = hitungTotalTiket(qty, harga, member);
            let box = document.getElementById("output-diskon");
            box.className = "result-box success";
            box.innerHTML =
                "<strong>Estimasi Biaya Kunjungan:</strong> " +
                res.qty + " pax × " + formatRupiah(harga) + " = " + formatRupiah(res.subtotal) +
                " | Diskon (" + res.persenDiskon + "%): -" + formatRupiah(res.potongan) +
                " | <strong>Total: " + formatRupiah(res.totalAkhir) + "</strong>";
        });
    }
});
