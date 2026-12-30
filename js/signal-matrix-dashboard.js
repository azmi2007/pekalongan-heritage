/* ==========================================================================
   PEKALONGAN HERITAGE — SIGNAL MATRIX DASHBOARD (js/signal-matrix-dashboard.js)
   Merender angka dot-matrix 5×7 dengan animasi nyala bertahap, menginisiasi
   animasi draw SVG path, serta menangani perpindahan tab keyboard-friendly.
   ========================================================================== */

(function () {
    "use strict";

    var GLYPHS = {
        "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
        "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
        "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
        "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
        "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
        "5": ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
        "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
        "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
        "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
        "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
        "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
        ".": ["00", "00", "00", "00", "00", "00", "01"]
    };

    var DOT_SIZES = {
        sm: { d: 4, gap: 1.8, space: 6 },
        md: { d: 5.5, gap: 2.2, space: 8 },
        lg: { d: 7, gap: 2.8, space: 10 },
        xl: { d: 9, gap: 3.4, space: 12 }
    };

    function renderDotNumber(el) {
        var value = String(el.getAttribute("data-dot-value") || "0");
        var sizeKey = el.getAttribute("data-dot-size") || "md";
        var color = el.getAttribute("data-dot-color") || "#1A1815";
        var baseDelay = parseFloat(el.getAttribute("data-dot-delay") || "180");
        var cfg = DOT_SIZES[sizeKey] || DOT_SIZES.md;

        el.innerHTML = "";
        el.className = "sm-dot-num";
        el.style.setProperty("--dn-space", cfg.space + "px");
        el.setAttribute("role", "img");
        el.setAttribute("aria-label", value);

        var litIndex = 0;

        for (var i = 0; i < value.length; i++) {
            var ch = value.charAt(i);
            var rows = GLYPHS[ch];
            if (!rows) continue;

            var cols = rows[0].length;
            var charWrap = document.createElement("span");
            charWrap.className = "sm-dot-char";
            charWrap.setAttribute("aria-hidden", "true");
            charWrap.style.gridTemplateColumns = "repeat(" + cols + ", " + cfg.d + "px)";
            charWrap.style.gridTemplateRows = "repeat(7, " + cfg.d + "px)";
            charWrap.style.setProperty("--dn-gap", cfg.gap + "px");

            for (var r = 0; r < rows.length; r++) {
                var row = rows[r];
                for (var c = 0; c < row.length; c++) {
                    var cell = document.createElement("span");
                    cell.style.width = cfg.d + "px";
                    cell.style.height = cfg.d + "px";
                    if (row.charAt(c) === "1") {
                        cell.className = "sm-dot-cell sm-dot-cell--lit";
                        cell.style.backgroundColor = color;
                        cell.style.setProperty("--dot-delay", Math.round(baseDelay + litIndex * 8) + "ms");
                        litIndex++;
                    } else {
                        cell.className = "sm-dot-cell";
                    }
                    charWrap.appendChild(cell);
                }
            }
            el.appendChild(charWrap);
        }
    }

    function measurePaths(scope) {
        var paths = scope.querySelectorAll(".sm-draw-path");
        for (var i = 0; i < paths.length; i++) {
            var p = paths[i];
            if (typeof p.getTotalLength === "function") {
                try {
                    var len = Math.ceil(p.getTotalLength());
                    p.style.setProperty("--path-len", String(len));
                } catch (e) {
                    p.style.setProperty("--path-len", "800");
                }
            }
        }
    }

    function replayPanel(panel) {
        if (!panel) return;
        panel.classList.remove("is-shown");
        measurePaths(panel);
        void panel.offsetWidth;
        requestAnimationFrame(function () {
            panel.classList.add("is-shown");
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        var board = document.getElementById("sm-board");
        if (!board) return;

        // Render seluruh angka dot-matrix
        var dotNodes = board.querySelectorAll("[data-dot-value]");
        for (var i = 0; i < dotNodes.length; i++) {
            renderDotNumber(dotNodes[i]);
        }

        // Ukur panjang seluruh SVG path
        measurePaths(board);

        // Setup tab switcher
        var tabs = Array.prototype.slice.call(board.querySelectorAll('[role="tab"]'));
        var panels = Array.prototype.slice.call(board.querySelectorAll('[role="tabpanel"]'));

        function activateTab(targetId, focusTab) {
            tabs.forEach(function (tab) {
                var active = tab.getAttribute("data-view") === targetId;
                tab.setAttribute("aria-selected", active ? "true" : "false");
                tab.tabIndex = active ? 0 : -1;
                if (active && focusTab) tab.focus();
            });

            panels.forEach(function (panel) {
                var active = panel.id === "sm-panel-" + targetId;
                panel.classList.toggle("is-active", active);
                if (active) {
                    replayPanel(panel);
                } else {
                    panel.classList.remove("is-shown");
                }
            });
        }

        tabs.forEach(function (tab, idx) {
            tab.addEventListener("click", function () {
                activateTab(tab.getAttribute("data-view"), false);
            });

            tab.addEventListener("keydown", function (e) {
                var nextIdx = -1;
                if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
                else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
                else if (e.key === "Home") nextIdx = 0;
                else if (e.key === "End") nextIdx = tabs.length - 1;

                if (nextIdx >= 0) {
                    e.preventDefault();
                    activateTab(tabs[nextIdx].getAttribute("data-view"), true);
                }
            });
        });

        // Tombol refresh sinkronisasi database
        var syncBtn = document.getElementById("sm-sync-btn");
        if (syncBtn) {
            syncBtn.addEventListener("click", function () {
                window.location.reload();
            });
        }

        // Trigger animasi awal saat board siap
        requestAnimationFrame(function () {
            board.classList.add("is-ready");
            var firstActive = board.querySelector(".sm-view-panel.is-active");
            if (firstActive) {
                replayPanel(firstActive);
            }
        });
    });
})();
