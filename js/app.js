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
    });
})();
