/* ==========================================================================
   PEKALONGAN HERITAGE — ID / EN TRANSLATOR (js/i18n.js)
   Penerjemah instan dua bahasa (Bahasa Indonesia ↔ English) tanpa API luar.
   - Menyimpan pilihan bahasa di localStorage ("pekalongan_lang").
   - Menggunakan WeakMap agar teks & atribut asli tetap utuh saat kembali ke ID.
   - Menangani elemen dinamis (CardSwap, filter galeri, To-Do, & iframe jadwal).
   ========================================================================== */

(function (global) {
    "use strict";

    var STORAGE_KEY = "pekalongan_lang";
    var CURRENT_LANG = "id";
    var isApplying = false;

    var origText = new WeakMap();
    var lastWrittenText = new WeakMap();
    var origAttrs = new WeakMap();
    var lastWrittenAttrs = new WeakMap();
    var ATTRS = ["placeholder", "title", "aria-label", "value"];

    // Kamus terjemahan tepat (key = teks Indonesia yang sudah di-trim & dinormalkan spasi)
    var DICT = {
        /* --- NAVIGASI & UMUM --- */
        "Beranda": "Home",
        "Budaya & Kuliner": "Culture & Cuisine",
        "Galeri": "Gallery",
        "Rencana Kunjungan": "Plan Visit",
        "Reservasi": "Reservation",
        "Masuk": "Sign In",
        "Keluar": "Sign Out",
        "Registrasi": "Register",
        "Anggota": "Members",
        "Menu": "Menu",
        "Kembali ke atas ↑": "Back to top ↑",
        "Jelajah": "Explore",
        "Kunjungan": "Visit",
        "Keanggotaan": "Membership",
        "Jadwal & Tarif": "Hours & Tickets",
        "©2026 · Kawasan Jetayu, Pekalongan": "©2026 · Jetayu District, Pekalongan",

        /* --- BERANDA (index.html) --- */
        "Jejak": "Traces of",
        "batik pesisir": "coastal batik",
        ", Jetayu, dan dapur Pantura.": ", Jetayu, and the Pantura kitchen.",
        "Panduan ringkas sejarah batik": "A concise guide to",
        "Pekalongan": "Pekalongan",
        ", kampung pengrajin, dan kuliner lokal.": "batik heritage, artisan villages, and local cuisine.",
        "Jelajahi Destinasi": "Explore Destinations",
        "UNESCO 2014": "UNESCO 2014",
        "1.000+ Koleksi": "1,000+ Pieces",
        "Kauman & Pesindon": "Kauman & Pesindon",
        "Pengakuan UNESCO": "UNESCO Recognition",
        "Desember 2014": "December 2014",
        "Museum Batik Jetayu": "Jetayu Batik Museum",
        "1.000+ helai": "1,000+ textiles",
        "Kampung Batik": "Batik Villages",
        "Akulturasi Pesisir": "Coastal Heritage",
        "4 lapisan budaya": "4 cultural layers",
        "Tiga tempat yang membentuk wajah kota": "Three places that shape the city",
        "Dari gedung kolonial Jetayu, bengkel canting Kauman, hingga dermaga Pasir Kencana.": "From colonial Jetayu and Kauman canting workshops to the Pasir Kencana pier.",
        "Lihat galeri →": "View gallery →",
        "Museum": "Museum",
        "Kawasan Jetayu": "Jetayu District",
        "Warisan 1906": "Est. 1906",
        "3 ruang pamer": "3 galleries",
        "Gedung Indisch 1906 dengan koleksi kain klasik hingga meja praktik canting.": "A 1906 Indisch heritage hall featuring classic textiles and canting practice tables.",
        "Ragam motif": "Motif guide",
        "Kampung Batik Kauman": "Kauman Batik Village",
        "Pekalongan Timur": "East Pekalongan",
        "Workshop": "Workshop",
        "Rumah lawas sekaligus galeri dan bengkel batik tulis langsung dari perajin.": "Historic homes doubling as galleries and working batik studios.",
        "Hitung biaya": "Estimate cost",
        "Pesisir": "Coast",
        "Laut Jawa": "Java Sea",
        "Tepi Laut": "Seaside",
        "Pantai Pasir Kencana": "Pasir Kencana Beach",
        "Taman tepi Laut Jawa dengan dermaga kayu untuk menikmati senja.": "A Java Sea waterfront park with a wooden pier for sunset views.",
        "Buka galeri": "Open gallery",
        "Akulturasi pesisir di atas kain mori": "Coastal cultures woven onto mori cloth",
        "Jalur niaga Pantura mempertemukan empat tradisi yang membentuk warna berani": "The Pantura trade route united four traditions behind the bold palette of",
        "—mulai dari": "—from geometric",
        "hingga": "to floral",
        "floral.": ".",
        "Saran kunjungan:": "Best time to visit:",
        "Jalan kaki di Jetayu paling nyaman pukul 08.00–11.00 WIB saat cahaya pagi hangat dan museum masih lengang.": "Walking through Jetayu feels best from 08:00–11:00 AM with soft morning light and quiet galleries.",
        "Jawa": "Javanese",
        "Teknik tulis & canting": "Hand-drawn canting craft",
        "Arab": "Arab",
        "Geometri Jlamprang": "Jlamprang geometry",
        "Tionghoa": "Chinese",
        "Motif Liong & warna": "Liong motifs & vibrant dyes",
        "Eropa": "European",
        "Rangkaian Buketan": "Buketan floral bouquets",
        "Palet khas:": "Signature dyes:",
        "Merah Bata": "Terracotta Red",
        "Kuningan": "Warm Brass",
        "Kain Mori": "Mori Cotton",
        "Garis Waktu": "Timeline",
        "Abad ke-18": "18th Century",
        "Bengkel batik rumahan tumbuh di jalur Pantura.": "Home batik workshops grew along the Pantura route.",
        "Era keemasan": "Golden era of",
        "Koperasi pembatik memperkuat sentra tekstil.": "Batik cooperatives strengthened local textile hubs.",
        "Museum Batik resmi dibuka di Jetayu.": "The Batik Museum officially opened in Jetayu.",
        "Penetapan UNESCO Creative City.": "Designated a UNESCO Creative City.",
        "Digitalisasi arsip motif & rute wisata.": "Digital archiving of motifs & heritage routes.",
        "Buka arsip budaya": "Explore culture archive",
        "Jam operasional & tarif masuk": "Opening hours & admission",
        "Ringkasan jadwal harian destinasi utama dan status buka Museum Batik hari ini.": "Daily hours for key sites and live opening status for the Batik Museum.",
        "Buat reservasi →": "Book a visit →",

        /* --- BUDAYA & KULINER (budaya.html) --- */
        "Motif": "Batik",
        "dan daftar kuliner pesisir": "motifs and coastal cuisine",
        "Lima motif khas, lima langkah membatik, dan katalog enam kuliner lokal.": "Five iconic motifs, five batik steps, and six local dishes.",
        "Ragam Motif": "Motif Guide",
        "Tahapan Membatik": "Batik Process",
        "Menu & Kuliner": "Culinary Menu",
        "Lima motif khas Pekalongan": "Five iconic Pekalongan motifs",
        "Bintang geometris delapan penjuru": "Eight-pointed geometric star pattern",
        "Flora & fauna pesisir berwarna cerah": "Bright coastal flora and fauna",
        "Buket bunga bergaya Eropa klasik": "Classic European-inspired floral bouquets",
        "Naga & phoenix Tionghoa peranakan": "Peranakan Chinese dragon & phoenix motifs",
        "Latar bersih dengan bingkai bunga tepi": "Soft ground framed by floral borders",
        "Urutan membuat batik tulis": "Steps of making hand-drawn batik",
        "Buat pola awal di kertas kalkir": "Draft the initial design on tracing paper",
        "Salin garis ke kain mori putih": "Transfer lines onto white mori cotton",
        "Lukis kontur dengan canting malam panas": "Trace outlines with a hot wax canting pen",
        "Beri warna & tutup bagian kain": "Paint dyes and mask reserved areas with wax",
        "Celup warna akhir & rebus lilin malam": "Final dye bath and boil to remove wax",
        "Menu & kategori kuliner": "Culinary menu & categories",
        "Sajian rempah hangat khas pesisir utara Jawa.": "Warm spiced dishes from Java's north coast.",
        "Makanan Utama": "Main Dish",
        "Berkuah Hangat": "Warm Broth",
        "Minuman Rempah": "Spiced Drinks",
        "Nama Menu": "Dish Name",
        "Kategori": "Category",
        "Ciri Khas Bahan": "Key Ingredients",
        "Waktu Terbaik": "Best Time",
        "Harga": "Price",
        "Nangka muda cacah, kelapa parut, kecombrang & terasi": "Chopped young jackfruit, grated coconut, torch ginger & shrimp paste",
        "Sarapan / Pagi": "Breakfast / Morning",
        "Makanan Berkuah": "Soup / Broth",
        "Kuah tauco fermentasi, daging sapi/kerbau & soun": "Fermented tauco broth, beef/buffalo & glass noodles",
        "Siang / Malam": "Lunch / Dinner",
        "Kluwek gelap, cabai rawit, belimbing wuluh & ayam": "Dark kluwek nut, bird's eye chili, bilimbi & chicken",
        "Makan Siang": "Lunch",
        "Tetelan sapi berkuah kluwek, kerupuk usek khas": "Beef trimmings in kluwek broth with sand-fried crackers",
        "Siang / Sore": "Lunch / Afternoon",
        "Minuman Tradisional": "Traditional Drink",
        "Kopi rempah jahe, cengkeh, kapulaga & kayu manis": "Spiced coffee with ginger, clove, cardamom & cinnamon",
        "Malam Hari": "Evening",
        "Teh seduh tanah liat dengan gula batu hangat": "Clay-pot jasmine tea served with rock sugar",
        "Sepanjang Hari": "All Day",
        "Ringkasan: 6 menu dari 3 kategori kuliner lokal": "Summary: 6 dishes across 3 local categories",
        "Mulai Rp 6.000": "From Rp 6,000",

        /* --- GALERI (galeri.html) --- */
        "foto": "photo",
        "Arsip visual Jetayu, pengrajin batik, pesisir, dan kuliner.": "Visual archive of Jetayu, batik artisans, the coast, and local food.",
        "Oktober · Pekan Batik": "October · Batik Week",
        "Festival tahunan di Kawasan Jetayu.": "Annual festival in the Jetayu District.",
        "Diskon Pelajar 20%": "20% Student Discount",
        "Berlaku untuk rombongan Museum Batik.": "Available for Batik Museum school groups.",
        "Tata Tertib Ruang Pamer": "Gallery Etiquette",
        "Hindari menyentuh kain kuno & matikan flash.": "Please don't touch antique cloth and turn off flash.",
        "Sorotan pilihan": "Featured highlights",
        "Kawasan Kota Lama Jetayu": "Jetayu Old Town",
        "Fasad bangunan Indisch dan deretan kain batik yang dijemur di beranda.": "Indisch colonial facades and batik cloths draped along verandas.",
        "Pusat konservasi dan ruang belajar sejarah tekstil Nusantara sejak 2006.": "Conservation and learning center for Indonesian textiles since 2006.",
        "Dermaga kayu menghadap Laut Jawa saat matahari mulai turun.": "Wooden pier overlooking the Java Sea at sunset.",
        "Sebelumnya": "Previous",
        "Berikutnya": "Next",
        "Saring koleksi": "Filter collection",
        "Kata Kunci": "Keyword",
        "Cari museum, jlamprang, pantai, megono...": "Search museum, jlamprang, beach, megono...",
        "Semua Kategori": "All Categories",
        "Sejarah & Arsitektur": "History & Architecture",
        "Batik & Kriya": "Batik & Craft",
        "Kuliner Khas": "Local Cuisine",
        "Wisata Pesisir": "Coastal Sites",
        "Terapkan": "Apply",
        "Reset": "Reset",
        "Indeks dokumentasi": "Documentation index",
        "Geser atau lempar kartu depan, klik kartu di belakang, atau gunakan tombol panah keyboard.": "Drag or flick the front card, click a card behind, or use keyboard arrow keys.",
        "Tidak ada dokumentasi yang cocok dengan kata kunci atau kategori tersebut.": "No items match that keyword or category.",
        "Detail": "Details",
        "Pelajari": "Learn",
        "Estimasi": "Estimate",
        "Lihat Menu": "View Menu",
        "Jadwal": "Schedule",
        "Agendakan": "Add to Plan",
        "Sejarah": "History",
        "Kriya": "Craft",
        "Bengkel": "Studio",
        "Kuliner": "Cuisine",
        "Kawasan": "District",
        "Koleksi batik lintas generasi di gedung cagar budaya tahun 1906.": "Multi-generational batik collection in a 1906 heritage building.",
        "Pola geometris pesisiran yang lahir dari pertemuan tradisi lokal dan niaga.": "Coastal geometric patterns born from local craft and trade.",
        "Sesi mencoba canting dan malam panas langsung bersama perajin.": "Hands-on hot wax canting session with local artisans.",
        "Hidangan sarapan dan kuah tauco yang menjadi ciri khas kota ini.": "Signature breakfast rice and tauco broth of Pekalongan.",
        "Ruas jalan tua dengan rumah kolonial, gereja, dan toko batik lawas.": "Historic street lined with colonial homes and old batik shops.",
        "Taman tepi Laut Jawa yang ramai menjelang sore hari.": "A lively Java Sea promenade toward dusk.",

        /* --- RENCANA KUNJUNGAN (interaktif.html) --- */
        "Susun rencana singgah di": "Plan your visit to",
        "Daftar tujuan, perkiraan biaya, saran rute harian, dan motif incaran.": "Trip checklist, ticket estimates, daily route tips, and motif wishlist.",
        "Sapaan Bahasa Jawa": "Javanese Greeting",
        "Kembali ke Indonesia": "Back to Default",
        "Agenda perjalanan": "Trip itinerary",
        "Tambah tujuan (mis. Kopi Tahlil malam)...": "Add a stop (e.g. evening Kopi Tahlil)...",
        "Tambah": "Add",
        "Selesai": "Done",
        "Batal": "Undo",
        "Hapus": "Delete",
        "Perkiraan tiket & workshop": "Ticket & workshop estimate",
        "Destinasi / Aktivitas": "Destination / Activity",
        "Museum Batik (Rp 7.000 / orang)": "Batik Museum (Rp 7,000 / person)",
        "Workshop Canting Kauman (Rp 50.000 / orang)": "Kauman Canting Workshop (Rp 50,000 / person)",
        "Pantai Pasir Kencana (Rp 15.000 / orang)": "Pasir Kencana Beach (Rp 15,000 / person)",
        "Jumlah Orang": "Guests",
        "Umum (hemat 10% min. 5 org)": "General (10% off for 5+ guests)",
        "Pelajar / Kampus (hemat 20%)": "Student / Campus (20% off)",
        "Anggota Heritage (hemat 15%)": "Heritage Member (15% off)",
        "Hitung Estimasi": "Calculate",
        "Isi Cepat": "Quick Fill",
        "Pilih aktivitas dan jumlah peserta untuk melihat rincian biaya.": "Pick an activity and guest count to see the estimate.",
        "Saran rute harian": "Daily route suggestion",
        "08.00 Jetayu": "08:00 Jetayu",
        "11.00 Kauman": "11:00 Kauman",
        "13.00 Tauto": "13:00 Tauto",
        "16.30 Pesisir": "16:30 Coast",
        "Senin": "Monday",
        "Selasa": "Tuesday",
        "Rabu": "Wednesday",
        "Kamis": "Thursday",
        "Jumat": "Friday",
        "Sabtu": "Saturday",
        "Minggu": "Sunday",
        "Lihat Saran": "Show Tip",
        "Pilih hari kunjungan lalu tekan": "Choose a day and click",
        "Motif batik incaran": "Batik motif wishlist",
        "Tambah motif (mis. Batik Sogan)...": "Add a motif (e.g. Batik Sogan)...",
        "Simpan": "Save",

        /* --- RESERVASI (daftar-kontak.html) --- */
        "kunjungan": "visit",
        "Lengkapi data di bawah untuk langsung mencetak struk estimasi biaya.": "Fill in your details below to print your reservation receipt.",
        "Museum Batik": "Batik Museum",
        "Workshop Canting": "Canting Workshop",
        "Pasir Kencana": "Pasir Kencana",
        "Gratis": "Free",
        "Data reservasi": "Reservation details",
        "Nama Lengkap": "Full Name",
        "Masukkan nama lengkap Anda": "Enter your full name",
        "Alamat Email": "Email Address",
        "Jumlah Peserta (1–50)": "Guests (1–50)",
        "Tanggal Kunjungan": "Visit Date",
        "Destinasi Prioritas": "Main Destination",
        "— Pilih Destinasi Utama —": "— Select Main Destination —",
        "Jenis Kunjungan": "Visit Type",
        "Individu / Keluarga": "Solo / Family",
        "Rombongan Sekolah": "School Group",
        "Turis Mancanegara": "International Visitor",
        "Aktivitas Tambahan": "Add-on Activities",
        "Tur Kuliner Megono": "Megono Food Tour",
        "Fotografi Jetayu": "Jetayu Photo Walk",
        "Catatan Tambahan": "Additional Notes",
        "Tuliskan pertanyaan atau kebutuhan khusus rombongan...": "Questions or special requests for your group...",
        "Kirim & Cetak Struk": "Submit & Print Receipt",
        "Struk kunjungan Anda": "Your visit receipt",
        "Tarik kertas ke bawah untuk menyobek struk. Setelah disobek, file PNG struk otomatis tersimpan ke perangkat Anda.": "Pull the paper down to tear. Once torn, the PNG receipt saves automatically to your device.",
        "Simpan ke Folder Pilihan": "Save to Chosen Folder",
        "Unduh Ulang PNG": "Download PNG Again",
        "Lanjut susun agenda perjalanan →": "Continue to trip itinerary →",

        /* --- EMBED JADWAL (embed-jadwal.html) --- */
        "Jadwal operasional destinasi": "Destination opening hours",
        "Destinasi": "Destination",
        "Jam Buka": "Opening Hours",
        "Tiket Masuk": "Admission",
        "Gratis (Workshop Rp 50.000)": "Free (Workshop Rp 50,000)",
        "Terbuka 24 Jam": "Open 24 Hours",

        /* --- LOGIN & REGISTER (php/login.php & php/register.php) --- */
        "Portal Anggota": "Member Portal",
        "Sugeng rawuh di": "Welcome to",
        "Heritage.": "Heritage.",
        "Pantau data pengunjung, arsip motif batik pesisiran, dan kelola direktori anggota dari satu ruang kerja.": "Track visitor flow, coastal batik archives, and member accounts in one workspace.",
        "Masuk ke akun Anda": "Sign in to your account",
        "Gunakan email atau username terdaftar untuk membuka dashboard.": "Use your registered email or username to open the dashboard.",
        "Email atau Username": "Email or Username",
        "Password": "Password",
        "Masukkan password": "Enter password",
        "Ingat akun (Cookie 7 hari)": "Remember me (7-day cookie)",
        "Masuk ke Dashboard": "Open Dashboard",
        "Akun demo:": "Demo account:",
        "Keanggotaan Baru": "New Membership",
        "Ikut menjaga jejak": "Help preserve",
        "pesisiran.": "heritage.",
        "Buat akun dalam hitungan detik menggunakan nama lengkap, alamat email, dan password.": "Create an account in seconds using your name, email, and password.",
        "Daftar akun anggota": "Create member account",
        "Cukup isi data di bawah ini untuk langsung bergabung.": "Enter your details below to join.",
        "Konfirmasi Password": "Confirm Password",
        "Ulangi password": "Repeat password",
        "Minimal 6 karakter": "At least 6 characters",
        "Buat Akun": "Create Account",

        /* --- DASHBOARD (php/dashboard.php) --- */
        "Ringkasan": "Overview",
        "Arsip & Peran": "Archive & Roles",
        "Kunjungan": "Visits",
        "Ringkasan anggota terdaftar, kapasitas ruang pamer Jetayu, serta arus kunjungan mingguan dirangkum dalam satu papan kerja yang terhubung langsung dengan basis data.": "Registered members, Jetayu gallery occupancy, and weekly visitor flow in one live workspace.",
        "Anggota Aktif": "Active Member",
        "Total Member": "Total Members",
        "terdaftar": "registered",
        "Admin & Kurator": "Admins & Curators",
        "pengelola": "staff",
        "Pengunjung": "Visitors",
        "anggota": "members",
        "Destinasi Aktif": "Open Sites",
        "buka": "open",
        "Keterisian ruang pamer": "Gallery occupancy",
        "Perkiraan kepadatan pagi di Kawasan Jetayu hari ini.": "Estimated morning crowd inside Jetayu today.",
        "Lengang": "Quiet",
        "persen": "percent",
        "Waktu paling nyaman untuk kunjungan edukasi & foto arsitektur.": "Best window for learning visits and architectural photos.",
        "ramai": "busy",
        "rata-rata": "average",
        "lengang": "quiet",
        "Katalog Kain": "Textile Archive",
        "Arsip motif pesisiran": "Coastal motif records",
        "Jlamprang, Buketan, Tujuh Rupa & varian lawas.": "Jlamprang, Buketan, Tujuh Rupa & vintage patterns.",
        "motif": "motifs",
        "Terdata": "Cataloged",
        "Tren pencarian naik 12%": "Search interest up 12%",
        "Terhubung": "Online",
        "Terputus": "Offline",
        "Kampung Kauman": "Kauman Village",
        "Durasi lokakarya canting": "Canting workshop duration",
        "Dari menggambar pola dasar hingga pewarnaan kain.": "From sketching outlines to dyeing cotton cloth.",
        "Aktif": "Active",
        "jam": "hours",
        "Pola": "Sketch",
        "Canting": "Wax",
        "Celup": "Dye",
        "Lorod": "Rinse",
        "Arsip Tahunan": "Yearly Archive",
        "Koleksi & catatan tercatat": "Archived records",
        "Gabungan arsip kain batik pesisir, foto cagar budaya Jetayu, menu kuliner, serta riwayat registrasi pengunjung.": "Combined records of coastal textiles, Jetayu photos, culinary listings, and member registrations.",
        "Navigasi cepat portal:": "Quick portal links:",
        "CRUD Anggota": "Manage Members",
        "Data & Uji HTTP": "Data & HTTP Test",
        "Direktori Database": "Database Directory",
        "Akun tersimpan di test_db.users": "Accounts stored in test_db.users",
        "Terenkripsi bcrypt dan diakses lewat prepared statement MySQLi.": "Hashed with bcrypt and queried via MySQLi prepared statements.",
        "Tersinkron": "Synced",
        "Minat Budaya": "Cultural Interest",
        "Tren kunjungan tahunan": "Annual visit trend",
        "Kenaikan stabil pengunjung museum dan kampung batik.": "Steady growth across the museum and batik villages.",
        "hari ini": "today",
        "Proporsi & Referensi": "Balance & Reference",
        "Sebaran peran & kelengkapan arsip": "Role mix & archive completeness",
        "Titik menunjukkan posisi data saat ini dibandingkan rentang ideal pengelolaan.": "Dots show current values relative to target management ranges.",
        "Pendaftar terbaru": "Recent members",
        "Lihat semua →": "View all →",
        "Operasional Harian": "Daily Operations",
        "Tujuh jam layanan Museum Batik": "Seven open hours at Batik Museum",
        "Buka pukul 08.00 hingga 15.00 WIB, diikuti agenda sore di kawasan pesisir.": "Open 08:00–15:00 WIB, followed by late-afternoon coastal stops.",
        "08.00 buka": "08:00 open",
        "11.00 puncak": "11:00 peak",
        "15.00 tutup": "15:00 close",
        "Hari Ini": "Today",
        "Kesiapan rute wisata": "Route readiness",
        "Kombinasi jalur museum, bengkel batik, dan kuliner setempat.": "Balanced route across museum, studio, and local dining.",
        "Tujuh Hari": "Seven Days",
        "Sebaran pengunjung per destinasi": "Visitor split by destination",
        "Akhir pekan menunjukkan lonjakan tertinggi di Pantai Pasir Kencana.": "Weekends peak along Pasir Kencana Beach.",
        "Pesisir Utara": "North Coast",
        "Jam puncak matahari terbenam": "Sunset peak hour",
        "Berdasarkan kebiasaan kunjungan warga di dermaga kayu.": "Based on typical evening visits at the wooden pier.",
        "Stabil": "Steady",
        "sore": "PM",
        "Langkah Berikutnya": "Next Step",
        "Atur reservasi rombongan atau perbarui direktori anggota": "Schedule a group visit or update member records",
        "Cetak struk reservasi baru untuk tamu atau kelola akun melalui tabel CRUD.": "Print a new guest receipt or manage accounts in the CRUD table.",
        "Buat Reservasi": "New Reservation",
        "Kelola Anggota": "Manage Members",
        "Kelola data": "Manage member",
        "Status": "Database",
        "Port MySQL": "MySQL Port",
        "Dashboard": "Dashboard",
        "Lihat Detail": "View Details",
        "geometris hingga": "geometric to",
        "Siap": "Ready",
        "Mencetak": "Printing",
        "Mencetak...": "Printing...",
        "Tarik u/ sobek": "Pull to tear",
        "Terima kasih": "Thank you",
        "Cetak struk": "Print receipt",
        "Sobek struk": "Tear off",
        "Struk baru": "New receipt",
        "Apresiasi Pemandu (Opsional)": "Guide Tip (Optional)",
        "Tanpa": "None",
        "Sampai jumpa di Pekalongan": "See you in Pekalongan",
        "Umum (10% min. 5 org, 20% min. 10 org)": "General (10% 5+, 20% 10+ guests)",
        "Data aktif di MySQL": "Active records in MySQL",
        "arsip": "archive",
        "Tambah Baru": "Add New",
        "Perbarui Data": "Update Member",
        "Tambah anggota baru": "Add new member",
        "Edit data anggota": "Edit member",
        "Simpan Anggota": "Save Member",
        "Simpan Perubahan": "Save Changes",
        "Password Baru (Opsional)": "New Password (Optional)",
        "Kosongkan jika tidak diubah": "Leave blank to keep current",
        "Minimal 6 karakter bila ingin mengganti password.": "At least 6 characters when changing password.",
        "Direktori Anggota": "Member Directory",
        "Daftar akun terdaftar": "Registered accounts",
        "Cari nama, username, email...": "Search name, username, email...",
        "Cari": "Search",
        "Semua": "All",
        "Anda": "You",
        "Kurator": "Curator",
        "Mode Baca Saja": "Read Only",
        "Baca Saja": "Read Only",
        "Hak Akses": "Access Level",
        "Akun Anda": "Your Account",
        "Visibilitas": "Visibility",
        "Pribadi": "Private",
        "Profil Saya": "My Profile",
        "Identitas akun aktif": "Active account identity",
        "Pengaturan Akun": "Account Settings",
        "Kelola akun Anda": "Manage your account",
        "Perbarui nama, username, email, atau password akun Anda. Peran tidak dapat diubah sendiri.": "Update your name, username, email, or password. Roles cannot be changed here.",
        "Keamanan Password (Opsional)": "Password Security (Optional)",
        "Password Saat Ini": "Current Password",
        "Isi hanya jika ingin mengganti password": "Fill only if changing your password",
        "Password Baru": "New Password",
        "Konfirmasi Password Baru": "Confirm New Password",
        "Ulangi password baru": "Repeat new password",
        "Simpan Profil": "Save Profile",
        "Edit Profil": "Edit Profile",
        "ID Akun": "Account ID",
        "Bergabung sejak": "Member since",
        "Akses Peran": "Role Access",
        "Akses penuh: dapat mengelola seluruh akun dan peran anggota.": "Full access: manage all accounts and member roles.",
        "Akses Kurator: dapat melihat daftar Pengunjung dalam mode baca saja.": "Curator access: view Visitor list in read-only mode.",
        "Akses Pengunjung: hanya dapat melihat dan mengelola profil akun sendiri.": "Visitor access: view and manage only your own profile.",
        "Informasi akun Anda": "Your account details",
        "Daftar pengunjung terdaftar": "Registered visitors",
        "Pengunjung terbaru": "Recent visitors",
        "Daftar peran dan anggota lainnya disembunyikan untuk privasi akun.": "Other roles and member records are hidden for account privacy.",
        "Peran Kurator hanya dapat melihat akun Pengunjung dalam mode baca saja.": "Curators can only view Visitor accounts in read-only mode.",
        "Peran Pengunjung hanya dapat melihat profil akun sendiri.": "Visitors can only view their own account profile.",
        "Lihat data": "View member",
        "Lihat Anggota": "View Members",
        "Tidak ada anggota yang cocok dengan pencarian atau filter saat ini.": "No members match the current search or filter.",
        "dewi_kartika": "dewi_kartika",
        "Contoh: Dewi Kartika": "e.g. Dewi Kartika"
    };

    function normalize(s) {
        return String(s || "").replace(/\s+/g, " ").trim();
    }

    function translateString(raw, targetLang) {
        var norm = normalize(raw);
        if (!norm) return raw;
        if (targetLang === "id") return raw;
        if (Object.prototype.hasOwnProperty.call(DICT, norm)) {
            var lead = raw.match(/^\s*/)[0];
            var trail = raw.match(/\s*$/)[0];
            return lead + DICT[norm] + trail;
        }
        // Pola dinamis pendek
        if (/^(\d+)\s*\/\s*(\d+)\s*agenda selesai$/i.test(norm)) {
            return raw.replace(/agenda selesai/i, "items done");
        }
        if (/^(\d+)\s*ITEM$/i.test(norm)) {
            return raw.replace(/ITEM/i, "ITEMS");
        }
        if (/^(\d+)\s*akun terdaftar$/i.test(norm)) {
            return raw.replace(/akun terdaftar/i, "registered accounts");
        }
        if (/^(\d+)\s*akun$/i.test(norm)) {
            return raw.replace(/akun/i, "accounts");
        }
        var motifMatch = /^Daftar Motif Batik \((\d+)\s*item\):$/i.exec(norm);
        if (motifMatch) {
            return "Batik Motif List (" + motifMatch[1] + " items):";
        }
        var pageMatch = /^Halaman\s+(\d+)\s*\/\s*(\d+)$/i.exec(norm);
        if (pageMatch) {
            return "Page " + pageMatch[1] + " / " + pageMatch[2];
        }
        var roMatch = /^Akses baca saja untuk peran (.+?)\.\s*Perubahan data hanya dapat dilakukan oleh Admin\.$/i.exec(norm);
        if (roMatch) {
            var roleEn = roMatch[1] === "Pengunjung" ? "Visitor" : roMatch[1] === "Kurator" ? "Curator" : roMatch[1];
            return "Read-only access for " + roleEn + ". Only Admin can modify member records.";
        }
        return raw;
    }

    function applyToSubtree(root, lang) {
        if (!root || isApplying) return;
        isApplying = true;

        try {
            // Text nodes
            var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
                acceptNode: function (node) {
                    var parent = node.parentElement;
                    if (!parent) return NodeFilter.FILTER_REJECT;
                    var tag = parent.tagName;
                    if (tag === "SCRIPT" || tag === "STYLE" || tag === "CODE" || tag === "TEXTAREA") {
                        return NodeFilter.FILTER_REJECT;
                    }
                    if (parent.closest && parent.closest(".lang-switch, .rp-root")) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    return normalize(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
                }
            });

            var nodes = [];
            while (walker.nextNode()) {
                nodes.push(walker.currentNode);
            }

            for (var i = 0; i < nodes.length; i++) {
                var n = nodes[i];
                if (!origText.has(n) || n.nodeValue !== lastWrittenText.get(n)) {
                    origText.set(n, n.nodeValue);
                }
                var source = origText.get(n);
                var next = lang === "en" ? translateString(source, "en") : source;
                if (n.nodeValue !== next) {
                    n.nodeValue = next;
                }
                lastWrittenText.set(n, n.nodeValue);
            }

            // Attributes
            var elems = root.querySelectorAll ? root.querySelectorAll("[placeholder], [title], [aria-label], input[type='submit'], input[type='reset']") : [];
            for (var j = 0; j < elems.length; j++) {
                var el = elems[j];
                if (el.closest && el.closest(".lang-switch, .rp-root")) continue;
                var saved = origAttrs.get(el);
                var written = lastWrittenAttrs.get(el);
                if (!saved) {
                    saved = {};
                    written = {};
                    origAttrs.set(el, saved);
                    lastWrittenAttrs.set(el, written);
                }
                for (var a = 0; a < ATTRS.length; a++) {
                    var attrName = ATTRS[a];
                    if (attrName === "value" && el.tagName !== "INPUT") continue;
                    if (attrName === "value" && el.type !== "submit" && el.type !== "reset") continue;
                    if (el.hasAttribute(attrName)) {
                        var currentVal = el.getAttribute(attrName);
                        if (!Object.prototype.hasOwnProperty.call(saved, attrName) || currentVal !== written[attrName]) {
                            saved[attrName] = currentVal;
                        }
                    }
                }
                Object.keys(saved).forEach(function (k) {
                    var nextVal = lang === "en" ? translateString(saved[k], "en") : saved[k];
                    if (el.getAttribute(k) !== nextVal) {
                        el.setAttribute(k, nextVal);
                    }
                    written[k] = el.getAttribute(k);
                });
            }
        } finally {
            isApplying = false;
        }
    }

    function updateButtons(lang) {
        var btns = document.querySelectorAll(".lang-btn[data-lang]");
        for (var i = 0; i < btns.length; i++) {
            var active = btns[i].getAttribute("data-lang") === lang;
            btns[i].classList.toggle("is-active", active);
            btns[i].setAttribute("aria-pressed", active ? "true" : "false");
        }
    }

    function syncIframes(lang) {
        var frames = document.querySelectorAll("iframe");
        for (var i = 0; i < frames.length; i++) {
            try {
                frames[i].contentWindow.postMessage({ type: "pekalongan_set_lang", lang: lang }, "*");
            } catch (e) {}
        }
    }

    function setLang(lang, persist) {
        CURRENT_LANG = lang === "en" ? "en" : "id";
        document.documentElement.lang = CURRENT_LANG;
        if (persist !== false) {
            try {
                localStorage.setItem(STORAGE_KEY, CURRENT_LANG);
            } catch (e) {}
        }
        applyToSubtree(document.body, CURRENT_LANG);
        updateButtons(CURRENT_LANG);
        syncIframes(CURRENT_LANG);
        try {
            window.dispatchEvent(new CustomEvent("pekalongan:langchange", { detail: { lang: CURRENT_LANG } }));
        } catch (e) {}
    }

    function init() {
        var savedLang = "id";
        try {
            var stored = localStorage.getItem(STORAGE_KEY);
            if (stored === "en" || stored === "id") savedLang = stored;
        } catch (e) {}

        var btns = document.querySelectorAll(".lang-btn[data-lang]");
        for (var i = 0; i < btns.length; i++) {
            btns[i].addEventListener("click", function () {
                setLang(this.getAttribute("data-lang"), true);
            });
        }

        // Terima perubahan bahasa dari halaman induk (khusus embed-jadwal.html)
        window.addEventListener("message", function (e) {
            if (e.data && e.data.type === "pekalongan_set_lang") {
                setLang(e.data.lang, false);
            }
        });

        setLang(savedLang, false);

        // Terjemahkan ulang node baru jika EN aktif (mis. CardSwap, filter galeri, To-Do)
        if ("MutationObserver" in window) {
            var observer = new MutationObserver(function () {
                if (CURRENT_LANG === "en" && !isApplying) {
                    applyToSubtree(document.body, "en");
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });
        }
    }

    global.PekalonganI18n = {
        setLang: setLang,
        getLang: function () { return CURRENT_LANG; }
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})(window);
