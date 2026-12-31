/* ==========================================================================
   PEKALONGAN HERITAGE - GLOBAL SCRIPT (js/app.js)
   Menangani navigasi mobile, highlight halaman aktif, tombol kembali ke atas,
   serta contoh output console.log().
   ========================================================================== */

(function () {
    "use strict";

    // Output console.log() untuk informasi pengembang
    console.log("%cPekalongan Heritage%c — Portal Budaya & Batik Kota Pekalongan siap digunakan.",
        "color: #C99738; background: #1B2A4A; padding: 3px 8px; border-radius: 4px; font-weight: bold;",
        "color: #8B5A2B; font-weight: 600;"
    );

    document.addEventListener("DOMContentLoaded", function () {
        // Toggle navigasi mobile
        var navToggle = document.getElementById("nav-toggle");
        var navLinks = document.getElementById("nav-links");
        if (navToggle && navLinks) {
            navToggle.addEventListener("click", function () {
                navLinks.classList.toggle("open");
                var expanded = navLinks.classList.contains("open");
                navToggle.setAttribute("aria-expanded", expanded ? "true" : "false");
            });
        }

        // Menandai tautan navigasi halaman aktif
        var pathParts = window.location.pathname.split("/");
        var currentPage = pathParts[pathParts.length - 1] || "index.html";
        var links = document.querySelectorAll(".nav-links a");
        for (var i = 0; i < links.length; i++) {
            var href = links[i].getAttribute("href");
            if (!href) continue;
            var cleanHref = href.split("#")[0].split("?")[0];
            if (cleanHref === currentPage) {
                links[i].classList.add("active");
            }
        }

        // Efek smooth scroll & tombol Back to Top
        var backBtn = document.getElementById("back-to-top");
        if (backBtn) {
            backBtn.addEventListener("click", function (e) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        // Sinkronisasi status login di seluruh halaman HTML publik
        syncAuthNavbar();
    });

    function syncAuthNavbar() {
        if (window.location.protocol === "file:" || typeof window.fetch !== "function") {
            return;
        }
        var loginLink = document.querySelector('.nav-links a[href="php/login.php"], .navbar-nav a[href="php/login.php"]');
        if (!loginLink) return;

        window.fetch("php/session_status.php", {
            credentials: "same-origin",
            cache: "no-store"
        }).then(function (res) {
            if (!res.ok) return null;
            return res.json();
        }).then(function (data) {
            if (!data || !data.logged_in) return;

            // Tulis teks kanonik Bahasa Indonesia agar i18n.js dapat beralih ID <-> EN dengan utuh
            var logoutLabel = "Keluar";

            // Custom header (.nav-links)
            var customNav = document.getElementById("nav-links");
            if (customNav) {
                var customLogin = customNav.querySelector('a[href="php/login.php"]');
                if (customLogin && customLogin.parentNode) {
                    var dashLi = document.createElement("li");
                    var dashA = document.createElement("a");
                    dashA.href = "php/dashboard.php";
                    dashA.textContent = "Dashboard";
                    dashLi.appendChild(dashA);

                    var outLi = document.createElement("li");
                    var outA = document.createElement("a");
                    outA.href = "php/logout.php";
                    outA.className = "nav-cta";
                    outA.textContent = logoutLabel;
                    outLi.appendChild(outA);

                    customNav.insertBefore(dashLi, customLogin.parentNode);
                    customNav.replaceChild(outLi, customLogin.parentNode);
                }
            }

            // Bootstrap header (.navbar-nav pada galeri.html)
            var bsNav = document.querySelector(".navbar-nav");
            if (bsNav) {
                var bsLogin = bsNav.querySelector('a[href="php/login.php"]');
                if (bsLogin && bsLogin.parentNode) {
                    var bsDashLi = document.createElement("li");
                    bsDashLi.className = "nav-item";
                    var bsDashA = document.createElement("a");
                    bsDashA.className = "nav-link";
                    bsDashA.href = "php/dashboard.php";
                    bsDashA.textContent = "Dashboard";
                    bsDashLi.appendChild(bsDashA);

                    var bsOutLi = document.createElement("li");
                    bsOutLi.className = "nav-item ms-lg-1";
                    var bsOutA = document.createElement("a");
                    bsOutA.className = "btn btn-outline-dark btn-sm";
                    bsOutA.href = "php/logout.php";
                    bsOutA.textContent = logoutLabel;
                    bsOutLi.appendChild(bsOutA);

                    bsNav.insertBefore(bsDashLi, bsLogin.parentNode);
                    bsNav.replaceChild(bsOutLi, bsLogin.parentNode);
                }
            }

            if (window.PekalonganI18n && typeof window.PekalonganI18n.setLang === "function" && window.PekalonganI18n.getLang() === "en") {
                window.PekalonganI18n.setLang("en", false);
            }
        }).catch(function () {
            // Biarkan tautan Masuk default jika endpoint PHP tidak tersedia
        });
    }
})();
