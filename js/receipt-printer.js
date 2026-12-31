/* ==========================================================================
   PEKALONGAN HERITAGE — THERMAL RECEIPT PRINTER (js/receipt-printer.js)
   Implementasi vanilla JavaScript untuk animasi cetak bertahap (motor feed),
   penghitung LCD otomatis, tombol transisi blur, barcode dinamis dari nomor
   reservasi, serta fisika tarik-untuk-sobek (drag-to-tear + spring settle).
   ========================================================================== */

(function (global) {
    "use strict";

    var TEAR_PX = 74;
    var HOLD = 0.24;
    var REST = { y: 30, r: -2.2 };
    var LINES = 21;

    function clamp(v, lo, hi) {
        return Math.min(hi, Math.max(lo, v));
    }

    var COPY = {
        id: {
            total: "Total",
            tipCaption: "Apresiasi Pemandu (Opsional)",
            tipGroupLabel: "Apresiasi pemandu",
            noTip: "Tanpa",
            noTipAria: "Tanpa tip",
            tipAria: function (pct) { return "Tip " + pct + "%"; },
            status: {
                idle: "Siap",
                printing: "Mencetak",
                printed: "Tarik u/ sobek",
                torn: "Terima kasih",
                leaving: "Siap"
            },
            action: {
                idle: "Cetak struk",
                printing: "Mencetak...",
                printed: "Sobek struk",
                torn: "Struk baru",
                leaving: "Struk baru"
            },
            paperAria: function (s) { return "Struk reservasi dari " + s; },
            order: "Order",
            guest: "Tamu",
            email: "Email",
            free: "Gratis",
            subtotal: "Subtotal",
            service: "Layanan",
            tip: "Tip Pemandu",
            note: "Catatan",
            filePrefix: "struk-pekalongan-",
            downloads: "folder Downloads",
            canvasError: "Canvas tidak didukung browser.",
            blobError: "Gagal membuat file gambar struk.",
            saveError: "Gagal menyimpan struk."
        },
        en: {
            total: "Total",
            tipCaption: "Guide Tip (Optional)",
            tipGroupLabel: "Guide tip",
            noTip: "None",
            noTipAria: "No tip",
            tipAria: function (pct) { return pct + "% tip"; },
            status: {
                idle: "Ready",
                printing: "Printing",
                printed: "Pull to tear",
                torn: "Thank you",
                leaving: "Ready"
            },
            action: {
                idle: "Print receipt",
                printing: "Printing...",
                printed: "Tear off",
                torn: "New receipt",
                leaving: "New receipt"
            },
            paperAria: function (s) { return "Visit receipt from " + s; },
            order: "Order",
            guest: "Guest",
            email: "Email",
            free: "Free",
            subtotal: "Subtotal",
            service: "Service",
            tip: "Tip",
            note: "Note",
            filePrefix: "receipt-pekalongan-",
            downloads: "Downloads folder",
            canvasError: "Canvas is not supported by this browser.",
            blobError: "Failed to generate receipt image.",
            saveError: "Failed to save receipt."
        }
    };

    var EN_VALUE_MAP = {
        "Kawasan Jetayu, Kota Pekalongan": "Jetayu District, Pekalongan",
        "Sampai jumpa di Pekalongan": "See you in Pekalongan",
        "Individu": "Solo / Family",
        "Rombongan": "Group",
        "Mancanegara": "International",
        "Museum Batik Pekalongan": "Batik Museum Pekalongan",
        "Kampung Batik Kauman": "Kauman Batik Village",
        "Kawasan Kota Lama Jetayu": "Jetayu Old Town",
        "Pantai Pasir Kencana": "Pasir Kencana Beach",
        "Workshop Canting": "Canting Workshop",
        "Tur Kuliner Megono": "Megono Food Tour",
        "Fotografi Jetayu": "Jetayu Photo Walk"
    };

    function getActiveLang(explicitLang) {
        if (explicitLang === "en" || explicitLang === "id") return explicitLang;
        if (global.PekalonganI18n && typeof global.PekalonganI18n.getLang === "function") {
            return global.PekalonganI18n.getLang() === "en" ? "en" : "id";
        }
        try {
            return global.localStorage && global.localStorage.getItem("pekalongan_lang") === "en" ? "en" : "id";
        } catch (e) {
            return "id";
        }
    }

    function trValue(text, lang) {
        if (lang !== "en") return text;
        return Object.prototype.hasOwnProperty.call(EN_VALUE_MAP, text) ? EN_VALUE_MAP[text] : text;
    }

    function formatIDR(amount, lang) {
        var locale = lang === "en" ? "en-US" : "id-ID";
        return new Intl.NumberFormat(locale, {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        }).format(Math.round(amount));
    }

    function formatPlainIDR(amount, lang) {
        var locale = lang === "en" ? "en-US" : "id-ID";
        return Math.round(amount).toLocaleString(locale);
    }

    function buildFeedKeyframes() {
        var at = [0];
        var times = [0];
        var weights = [];
        var sum = 0;
        var i;

        for (i = 0; i < LINES; i++) {
            var w = 1 + ((i * 7) % 5) * 0.13 + (i === 4 || i === 11 || i === 16 ? 0.9 : 0);
            weights.push(w);
            sum += w;
        }

        var t = 0;
        for (i = 0; i < weights.length; i++) {
            var wt = weights[i];
            at.push((i + 1) / LINES, (i + 1) / LINES);
            times.push((t + Math.min(0.62, wt * 0.6)) / sum, i === LINES - 1 ? 1 : (t + wt) / sum);
            t += wt;
        }
        return { at: at, times: times };
    }

    var FEED = buildFeedKeyframes();

    function sampleFeed(progress) {
        var p = clamp(progress, 0, 1);
        var times = FEED.times;
        var at = FEED.at;
        for (var i = 0; i < times.length - 1; i++) {
            if (p >= times[i] && p <= times[i + 1]) {
                var span = times[i + 1] - times[i];
                if (span === 0) return at[i + 1];
                var local = (p - times[i]) / span;
                return at[i] + (at[i + 1] - at[i]) * local;
            }
        }
        return 1;
    }

    function makeBarcodeSvg(orderNumber) {
        var ns = "http://www.w3.org/2000/svg";
        var svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 220 34");
        svg.setAttribute("preserveAspectRatio", "none");
        svg.setAttribute("class", "rp-barcode");
        svg.setAttribute("aria-hidden", "true");

        var seed = 7;
        for (var c = 0; c < orderNumber.length; c++) {
            seed = (seed * 31 + orderNumber.charCodeAt(c)) % 9973;
        }
        var widths = [1.3, 2.6, 1.3, 3.2, 0, 2];

        for (var i = 0; i < 55; i++) {
            var w = widths[(i * 13 + seed + ((i * i) % 7)) % 6];
            if (w === 0) continue;
            var rect = document.createElementNS(ns, "rect");
            rect.setAttribute("x", String(i * 4));
            rect.setAttribute("y", "0");
            rect.setAttribute("width", String(w));
            rect.setAttribute("height", "34");
            rect.setAttribute("fill", "#2a2926");
            svg.appendChild(rect);
        }
        return svg;
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    function makeLine(leftText, rightText, className) {
        var p = el("p", className || "rp-line");
        p.appendChild(el("span", "", leftText));
        p.appendChild(el("span", "rp-num", rightText));
        return p;
    }

    function wrapCanvasText(ctx, text, maxWidth) {
        var words = String(text).split(/\s+/);
        var lines = [];
        var line = "";
        for (var i = 0; i < words.length; i++) {
            var test = line ? line + " " + words[i] : words[i];
            if (ctx.measureText(test).width > maxWidth && line) {
                lines.push(line);
                line = words[i];
            } else {
                line = test;
            }
        }
        if (line) lines.push(line);
        return lines;
    }

    function sanitizeFilenamePart(str) {
        return String(str || "struk")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "") || "struk";
    }

    /**
     * Menggambar struk thermal ke Canvas HiDPI (PNG) dengan gerigi sobekan atas-bawah dan barcode.
     */
    function renderReceiptPngBlob(data) {
        return new Promise(function (resolve, reject) {
            var lang = getActiveLang(data.lang);
            var t = COPY[lang];
            var width = 360;
            var padX = 24;
            var toothW = 9;
            var toothH = 6;
            var innerW = width - padX * 2;
            var monoFont = "12px 'IBM Plex Mono', Consolas, 'Courier New', monospace";
            var smallFont = "11px 'IBM Plex Mono', Consolas, 'Courier New', monospace";
            var titleFont = "bold 19px 'IBM Plex Sans', 'Segoe UI', Arial, sans-serif";
            var totalFont = "bold 16px 'IBM Plex Mono', Consolas, 'Courier New', monospace";

            var measureCanvas = document.createElement("canvas");
            var mctx = measureCanvas.getContext("2d");
            if (!mctx) {
                reject(new Error(t.canvasError));
                return;
            }

            mctx.font = smallFont;
            var noteLines = data.note ? wrapCanvasText(mctx, t.note + ": " + data.note, innerW) : [];
            var guestLines = [];
            if (data.guestName) guestLines = guestLines.concat(wrapCanvasText(mctx, t.guest + ": " + data.guestName, innerW));
            if (data.guestEmail) guestLines = guestLines.concat(wrapCanvasText(mctx, t.email + ": " + data.guestEmail, innerW));

            var totalLinesHeight = 0;
            totalLinesHeight += 28 + 20;                    // store + address
            totalLinesHeight += 22;                         // rule
            totalLinesHeight += 18 + (data.date ? 18 : 0);  // order + date
            totalLinesHeight += guestLines.length * 16;     // guest + email
            totalLinesHeight += 22;                         // rule
            totalLinesHeight += data.items.length * 20;     // items
            totalLinesHeight += 22;                         // rule
            totalLinesHeight += 20;                         // subtotal
            if (data.taxRate > 0) totalLinesHeight += 20;   // layanan
            if (data.tip > 0) totalLinesHeight += 20;       // pemandu
            totalLinesHeight += 30;                         // total
            if (noteLines.length) {
                totalLinesHeight += 22 + noteLines.length * 16;
            }
            totalLinesHeight += 16 + 38 + 26;               // barcode + message

            var padTop = 32;
            var padBottom = 30;
            var height = padTop + totalLinesHeight + padBottom;

            var scale = 2;
            var canvas = document.createElement("canvas");
            canvas.width = width * scale;
            canvas.height = height * scale;
            var ctx = canvas.getContext("2d");
            ctx.scale(scale, scale);

            // Clip bentuk kertas bergerigi atas & bawah
            ctx.beginPath();
            ctx.moveTo(0, toothH);
            for (var tx = 0; tx < width; tx += toothW) {
                ctx.lineTo(Math.min(width, tx + toothW / 2), 0);
                ctx.lineTo(Math.min(width, tx + toothW), toothH);
            }
            ctx.lineTo(width, height - toothH);
            for (var bx = width; bx > 0; bx -= toothW) {
                ctx.lineTo(Math.max(0, bx - toothW / 2), height);
                ctx.lineTo(Math.max(0, bx - toothW), height - toothH);
            }
            ctx.closePath();

            var grad = ctx.createLinearGradient(0, 0, 0, height);
            grad.addColorStop(0, "#f3eee2");
            grad.addColorStop(0.4, "#fffdf8");
            grad.addColorStop(1, "#f7f3e8");
            ctx.fillStyle = grad;
            ctx.fill();

            ctx.strokeStyle = "rgba(42, 41, 38, 0.22)";
            ctx.lineWidth = 1;
            ctx.stroke();

            var y = padTop;

            function drawRule() {
                y += 10;
                ctx.save();
                ctx.beginPath();
                ctx.setLineDash([4, 3]);
                ctx.moveTo(padX, y);
                ctx.lineTo(width - padX, y);
                ctx.strokeStyle = "rgba(42, 41, 38, 0.35)";
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.restore();
                y += 12;
            }

            function drawRow(left, right, font, color) {
                ctx.font = font || monoFont;
                ctx.fillStyle = color || "#2a2926";
                ctx.textAlign = "right";
                ctx.fillText(right, width - padX, y);
                var rightW = ctx.measureText(right).width + 12;
                ctx.textAlign = "left";
                var label = left;
                while (label.length > 3 && ctx.measureText(label).width > innerW - rightW) {
                    label = label.slice(0, -2) + "…";
                }
                ctx.fillText(label, padX, y);
            }

            // Header toko
            ctx.textAlign = "center";
            ctx.font = titleFont;
            ctx.fillStyle = "#1f1e1c";
            ctx.fillText(data.store, width / 2, y + 14);
            y += 28;

            ctx.font = smallFont;
            ctx.fillStyle = "#4a4741";
            ctx.fillText(trValue(data.address, lang), width / 2, y + 8);
            y += 20;

            drawRule();

            drawRow(t.order + " " + data.orderNumber, trValue(data.rightMeta, lang), monoFont, "#2a2926");
            y += 18;
            if (data.date) {
                ctx.textAlign = "left";
                ctx.font = monoFont;
                ctx.fillStyle = "#2a2926";
                ctx.fillText(data.date, padX, y);
                y += 18;
            }
            ctx.font = smallFont;
            ctx.fillStyle = "#4a4741";
            guestLines.forEach(function (gl) {
                ctx.textAlign = "left";
                ctx.fillText(gl, padX, y);
                y += 16;
            });

            drawRule();

            data.items.forEach(function (item) {
                var qty = item.quantity || 1;
                var lineCost = item.price === 0 ? t.free : formatPlainIDR(item.price * qty, lang);
                drawRow(qty + "× " + trValue(item.name, lang), lineCost, monoFont, "#2a2926");
                y += 20;
            });

            drawRule();

            drawRow(t.subtotal, formatPlainIDR(data.totals.subtotal, lang), monoFont, "#2a2926");
            y += 20;
            if (data.taxRate > 0) {
                drawRow(t.service + " " + +(data.taxRate * 100).toFixed(1) + "%", formatPlainIDR(data.totals.tax, lang), monoFont, "#2a2926");
                y += 20;
            }
            if (data.tip > 0) {
                drawRow(t.tip + " " + Math.round(data.tip * 100) + "%", formatPlainIDR(data.totals.tipValue, lang), monoFont, "#2a2926");
                y += 20;
            }
            y += 4;
            drawRow(t.total, formatIDR(data.totals.total, lang), totalFont, "#1f1e1c");
            y += 26;

            if (noteLines.length) {
                drawRule();
                ctx.font = smallFont;
                ctx.fillStyle = "#55514a";
                ctx.textAlign = "left";
                noteLines.forEach(function (nl) {
                    ctx.fillText(nl, padX, y);
                    y += 16;
                });
            }

            // Barcode SVG-matching pattern
            y += 10;
            var seed = 7;
            for (var c = 0; c < data.orderNumber.length; c++) {
                seed = (seed * 31 + data.orderNumber.charCodeAt(c)) % 9973;
            }
            var widths = [1.3, 2.6, 1.3, 3.2, 0, 2];
            var barUnit = innerW / 220;
            ctx.fillStyle = "#2a2926";
            for (var bi = 0; bi < 55; bi++) {
                var bw = widths[(bi * 13 + seed + ((bi * bi) % 7)) % 6];
                if (bw === 0) continue;
                ctx.fillRect(padX + bi * 4 * barUnit, y, bw * barUnit, 34);
            }
            y += 50;

            ctx.textAlign = "center";
            ctx.font = monoFont;
            ctx.fillStyle = "#2a2926";
            ctx.fillText(trValue(data.message, lang), width / 2, y);

            canvas.toBlob(function (blob) {
                if (blob) resolve(blob);
                else reject(new Error(t.blobError));
            }, "image/png");
        });
    }

    function downloadBlob(blob, filename) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        global.setTimeout(function () {
            if (a.parentNode) a.parentNode.removeChild(a);
            URL.revokeObjectURL(url);
        }, 1000);
    }

    /**
     * Memasang komponen Receipt Printer ke dalam elemen container.
     * @param {HTMLElement} host
     * @param {Object} opts
     */
    function mountReceiptPrinter(host, opts) {
        if (!host) return null;

        var reduce = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
        var currentLang = getActiveLang(opts.lang);
        var store = opts.store || "PEKALONGAN HERITAGE";
        var address = opts.address || "Kawasan Jetayu, Kota Pekalongan";
        var orderNumber = opts.orderNumber || "0417";
        var rightMeta = opts.table || "Individu";
        var dateFormatter = typeof opts.dateFormatter === "function" ? opts.dateFormatter : null;
        var dateText = dateFormatter ? dateFormatter(currentLang) : (opts.date || "");
        var guestName = opts.guestName || "";
        var guestEmail = opts.guestEmail || "";
        var note = opts.note || "";
        var message = opts.message || "Sampai jumpa di Pekalongan";
        var items = Array.isArray(opts.items) && opts.items.length ? opts.items : [];
        var taxRate = typeof opts.taxRate === "number" ? opts.taxRate : 0.05;
        var tips = Array.isArray(opts.tips) ? opts.tips : [0, 0.05, 0.1, 0.15];
        var tip = typeof opts.defaultTip === "number" ? opts.defaultTip : 0.05;
        var autoPrint = opts.autoPrint !== false;
        var autoSaveOnTear = opts.autoSaveOnTear !== false;
        var onTear = typeof opts.onTear === "function" ? opts.onTear : null;
        var onSaved = typeof opts.onSaved === "function" ? opts.onSaved : null;
        var savedThisCycle = false;
        var saveCount = 0;

        function t() {
            return COPY[currentLang];
        }

        function resolveDateText() {
            return dateFormatter ? dateFormatter(currentLang) : dateText;
        }

        function canChangeTip() {
            return phase !== "printing" && phase !== "leaving";
        }

        var subtotal = 0;
        for (var i = 0; i < items.length; i++) {
            subtotal += items[i].price * (items[i].quantity || 1);
        }

        function calcTotals(currentTip) {
            var tax = Math.round(subtotal * taxRate);
            var tipValue = Math.round(subtotal * currentTip);
            return {
                subtotal: subtotal,
                tax: tax,
                tipValue: tipValue,
                total: subtotal + tax + tipValue
            };
        }

        // State animasi kertas & motor
        var phase = "idle";
        var fed = 0;
        var px = 0;
        var py = 0;
        var pr = 0;
        var fade = 1;
        var grip = 0;
        var animRaf = null;
        var springRaf = null;
        var countRaf = null;
        var displayedTotal = calcTotals(tip).total;

        // Build DOM
        host.innerHTML = "";
        var root = el("div", "rp-root is-idle");
        var body = el("div", "rp-body");

        // LCD
        var lcd = el("div", "rp-lcd");
        var lcdLeft = el("div");
        var lcdLabel = el("p", "rp-lcd-label", t().total);
        lcdLeft.appendChild(lcdLabel);
        var lcdTotal = el("p", "rp-lcd-total", formatIDR(displayedTotal, currentLang));
        lcdLeft.appendChild(lcdTotal);

        var lcdStatusWrap = el("p", "rp-lcd-status");
        lcdStatusWrap.setAttribute("role", "status");
        var statusText = document.createTextNode(t().status.idle);
        var led = el("span", "rp-led");
        led.setAttribute("aria-hidden", "true");
        lcdStatusWrap.appendChild(statusText);
        lcdStatusWrap.appendChild(led);

        lcd.appendChild(lcdLeft);
        lcd.appendChild(lcdStatusWrap);
        body.appendChild(lcd);

        // Tip / Apresiasi Pemandu
        var tipCaption = el("p", "rp-tip-caption", t().tipCaption);
        body.appendChild(tipCaption);

        var tipRow = el("div", "rp-tip-row");
        tipRow.setAttribute("role", "radiogroup");
        tipRow.setAttribute("aria-label", t().tipGroupLabel);
        var tipButtons = [];

        tips.forEach(function (tVal) {
            var labelText = tVal ? Math.round(tVal * 100) + "%" : t().noTip;
            var btn = el("button", "rp-tip-btn", labelText);
            btn.type = "button";
            btn.setAttribute("role", "radio");
            btn.setAttribute("aria-checked", tVal === tip ? "true" : "false");
            btn.setAttribute("aria-label", tVal ? t().tipAria(Math.round(tVal * 100)) : t().noTipAria);
            if (tVal === tip) btn.classList.add("is-selected");
            btn.addEventListener("click", function () {
                if (!canChangeTip()) return;
                tip = tVal;
                updateTipButtons();
                refreshReceiptTotals();
                animateLcdTotal(calcTotals(tip).total);
            });
            tipButtons.push({ value: tVal, node: btn });
            tipRow.appendChild(btn);
        });
        body.appendChild(tipRow);

        // Tombol Aksi
        var actionBtn = el("button", "rp-action-btn");
        actionBtn.type = "button";
        var currentLabel = el("span", "rp-action-label", t().action.idle);
        actionBtn.appendChild(currentLabel);
        body.appendChild(actionBtn);

        // Slot + stub
        var slot = el("div", "rp-slot");
        slot.setAttribute("aria-hidden", "true");
        slot.appendChild(el("span", "rp-stub"));
        body.appendChild(slot);

        root.appendChild(body);

        // Kertas Struk
        var paperClip = el("div", "rp-paper-clip");
        var paperMover = el("div", "rp-paper-mover");
        paperMover.setAttribute("role", "group");
        paperMover.setAttribute("aria-label", t().paperAria(store));
        paperMover.setAttribute("aria-hidden", "true");

        var paperShadow = el("div", "rp-paper-shadow");
        paperShadow.appendChild(el("span", "rp-paper-roll-tail"));

        var paper = el("div", "rp-paper");
        paper.appendChild(el("p", "rp-store", store));
        var addressEl = el("p", "rp-address", trValue(address, currentLang));
        paper.appendChild(addressEl);
        paper.appendChild(el("div", "rp-rule"));

        var metaBox = el("div");
        paper.appendChild(metaBox);
        paper.appendChild(el("div", "rp-rule"));

        var itemsBox = el("div");
        paper.appendChild(itemsBox);
        paper.appendChild(el("div", "rp-rule"));

        var totalsBox = el("div");
        paper.appendChild(totalsBox);

        var noteRule = null;
        var noteEl = null;
        if (note) {
            noteRule = el("div", "rp-rule");
            noteEl = el("p", "rp-note", "");
            paper.appendChild(noteRule);
            paper.appendChild(noteEl);
        }

        paper.appendChild(makeBarcodeSvg(orderNumber));
        var messageEl = el("p", "rp-message", trValue(message, currentLang));
        paper.appendChild(messageEl);

        paperShadow.appendChild(paper);
        paperMover.appendChild(paperShadow);
        paperClip.appendChild(paperMover);

        var slotShadow = el("span", "rp-slot-shadow");
        slotShadow.setAttribute("aria-hidden", "true");
        paperClip.appendChild(slotShadow);

        root.appendChild(paperClip);
        host.appendChild(root);

        function refreshReceiptContent() {
            var c = t();
            lcdLabel.textContent = c.total;
            tipCaption.textContent = c.tipCaption;
            tipRow.setAttribute("aria-label", c.tipGroupLabel);
            paperMover.setAttribute("aria-label", c.paperAria(store));
            addressEl.textContent = trValue(address, currentLang);

            metaBox.innerHTML = "";
            metaBox.appendChild(makeLine(c.order + " " + orderNumber, trValue(rightMeta, currentLang)));
            var resolvedDate = resolveDateText();
            if (resolvedDate) metaBox.appendChild(el("p", "", resolvedDate));
            if (guestName) metaBox.appendChild(el("p", "", c.guest + ": " + guestName));
            if (guestEmail) metaBox.appendChild(el("p", "", c.email + ": " + guestEmail));

            itemsBox.innerHTML = "";
            items.forEach(function (item) {
                var qty = item.quantity || 1;
                var label = qty + "× " + trValue(item.name, currentLang);
                var lineCost = item.price === 0 ? c.free : formatPlainIDR(item.price * qty, currentLang);
                itemsBox.appendChild(makeLine(label, lineCost));
            });

            if (noteEl) {
                noteEl.textContent = c.note + ": " + note;
            }
            messageEl.textContent = trValue(message, currentLang);

            statusText.nodeValue = c.status[phase];
            if (currentLabel.textContent !== c.action[phase]) {
                currentLabel.textContent = c.action[phase];
            }
            lcdTotal.textContent = formatIDR(displayedTotal, currentLang);
            updateTipButtons();
            refreshReceiptTotals();
        }

        function refreshReceiptTotals() {
            var c = t();
            var tot = calcTotals(tip);
            totalsBox.innerHTML = "";
            totalsBox.appendChild(makeLine(c.subtotal, formatPlainIDR(tot.subtotal, currentLang)));
            if (taxRate > 0) {
                totalsBox.appendChild(makeLine(c.service + " " + +(taxRate * 100).toFixed(1) + "%", formatPlainIDR(tot.tax, currentLang)));
            }
            if (tip > 0) {
                totalsBox.appendChild(makeLine(c.tip + " " + Math.round(tip * 100) + "%", formatPlainIDR(tot.tipValue, currentLang)));
            }
            totalsBox.appendChild(makeLine(c.total, formatIDR(tot.total, currentLang), "rp-total-line"));
        }

        function updateTipButtons() {
            var c = t();
            var enabled = canChangeTip();
            tipButtons.forEach(function (entry) {
                var selected = entry.value === tip;
                var pct = Math.round(entry.value * 100);
                entry.node.textContent = entry.value ? pct + "%" : c.noTip;
                entry.node.setAttribute("aria-label", entry.value ? c.tipAria(pct) : c.noTipAria);
                entry.node.classList.toggle("is-selected", selected);
                entry.node.setAttribute("aria-checked", selected ? "true" : "false");
                entry.node.disabled = !enabled;
            });
        }

        function applyTransform() {
            var shiftPercent = (fed - 1) * 100;
            paperMover.style.transform =
                "translate(" + px.toFixed(2) + "px, calc(" + shiftPercent.toFixed(2) + "% + " + py.toFixed(2) + "px)) rotate(" + pr.toFixed(2) + "deg)";
            paperMover.style.opacity = String(fade);
        }

        function setActionText(nextText) {
            if (currentLabel.textContent === nextText) return;
            var oldLabel = currentLabel;
            var newLabel = el("span", "rp-action-label is-entering", nextText);
            actionBtn.appendChild(newLabel);
            currentLabel = newLabel;

            void newLabel.offsetWidth;
            oldLabel.classList.add("is-exiting");
            newLabel.classList.remove("is-entering");
            global.setTimeout(function () {
                if (oldLabel.parentNode) oldLabel.parentNode.removeChild(oldLabel);
            }, 220);
        }

        function setPhase(nextPhase) {
            phase = nextPhase;
            var isCut = phase === "torn" || phase === "leaving";
            var isOut = phase === "printed" || phase === "torn";

            root.classList.toggle("is-idle", phase === "idle");
            root.classList.toggle("is-cut", isCut);
            body.classList.toggle("is-printing", phase === "printing");
            led.classList.toggle("is-printing", phase === "printing");
            actionBtn.classList.toggle("is-busy", phase === "printing" || phase === "leaving");
            actionBtn.setAttribute("aria-disabled", phase === "printing" || phase === "leaving" ? "true" : "false");

            paperMover.classList.toggle("is-draggable", isOut);
            paperMover.classList.toggle("is-printed", phase === "printed");
            paperMover.setAttribute("aria-hidden", isOut ? "false" : "true");

            var c = t();
            statusText.nodeValue = c.status[phase];
            setActionText(c.action[phase]);
            updateTipButtons();
        }

        function animateLcdTotal(target) {
            if (countRaf) cancelAnimationFrame(countRaf);
            if (reduce) {
                displayedTotal = target;
                lcdTotal.textContent = formatIDR(displayedTotal, currentLang);
                return;
            }
            var startVal = displayedTotal;
            var startTime = performance.now();
            var dur = 350;
            function step(now) {
                var p = clamp((now - startTime) / dur, 0, 1);
                var eased = 1 - Math.pow(1 - p, 3);
                displayedTotal = startVal + (target - startVal) * eased;
                lcdTotal.textContent = formatIDR(displayedTotal, currentLang);
                if (p < 1) {
                    countRaf = requestAnimationFrame(step);
                } else {
                    displayedTotal = target;
                }
            }
            countRaf = requestAnimationFrame(step);
        }

        function cancelMotion() {
            if (animRaf) {
                cancelAnimationFrame(animRaf);
                animRaf = null;
            }
            if (springRaf) {
                cancelAnimationFrame(springRaf);
                springRaf = null;
            }
        }

        function springTo(targetX, targetY, targetR, durationMs, onDone) {
            if (springRaf) cancelAnimationFrame(springRaf);
            if (reduce) {
                px = targetX;
                py = targetY;
                pr = targetR;
                applyTransform();
                if (onDone) onDone();
                return;
            }
            var sx = px, sy = py, sr = pr;
            var startTime = performance.now();
            function tick(now) {
                var t = clamp((now - startTime) / durationMs, 0, 1);
                // Damped spring ease-out with subtle bounce
                var ease = 1 - Math.pow(1 - t, 3) * Math.cos(t * Math.PI * 1.45);
                px = sx + (targetX - sx) * ease;
                py = sy + (targetY - sy) * ease;
                pr = sr + (targetR - sr) * ease;
                applyTransform();
                if (t < 1) {
                    springRaf = requestAnimationFrame(tick);
                } else {
                    px = targetX;
                    py = targetY;
                    pr = targetR;
                    applyTransform();
                    springRaf = null;
                    if (onDone) onDone();
                }
            }
            springRaf = requestAnimationFrame(tick);
        }

        function startPrint() {
            if (phase !== "idle") return;
            cancelMotion();
            refreshReceiptTotals();
            if (reduce) {
                fed = 1;
                applyTransform();
                setPhase("printed");
                return;
            }
            setPhase("printing");
            var startTime = performance.now();
            var duration = 2300;
            function step(now) {
                var progress = clamp((now - startTime) / duration, 0, 1);
                fed = sampleFeed(progress);
                applyTransform();
                if (progress < 1) {
                    animRaf = requestAnimationFrame(step);
                } else {
                    fed = 1;
                    applyTransform();
                    animRaf = null;
                    setPhase("printed");
                }
            }
            animRaf = requestAnimationFrame(step);
        }

        function buildFilename() {
            saveCount++;
            var suffix = saveCount > 1 ? "-" + saveCount : "";
            return t().filePrefix + sanitizeFilenamePart(orderNumber) + suffix + ".png";
        }

        function saveReceipt(options) {
            var c = t();
            var chooseFolder = options && options.chooseFolder;
            var filename = options && options.filename ? options.filename : buildFilename();
            var data = {
                lang: currentLang,
                store: store,
                address: address,
                orderNumber: orderNumber,
                rightMeta: rightMeta,
                date: resolveDateText(),
                guestName: guestName,
                guestEmail: guestEmail,
                note: note,
                message: message,
                items: items,
                taxRate: taxRate,
                tip: tip,
                totals: calcTotals(tip)
            };

            return renderReceiptPngBlob(data).then(function (blob) {
                if (chooseFolder && typeof global.showDirectoryPicker === "function") {
                    return global.showDirectoryPicker({ mode: "readwrite" }).then(function (dirHandle) {
                        return dirHandle.getFileHandle(filename, { create: true }).then(function (fileHandle) {
                            return fileHandle.createWritable().then(function (writable) {
                                return writable.write(blob).then(function () {
                                    return writable.close();
                                }).then(function () {
                                    var result = { filename: filename, location: dirHandle.name, method: "directory" };
                                    if (onSaved) onSaved(result);
                                    return result;
                                });
                            });
                        });
                    }).catch(function (err) {
                        if (err && err.name === "AbortError") {
                            return null;
                        }
                        downloadBlob(blob, filename);
                        var fallbackResult = { filename: filename, location: c.downloads, method: "download" };
                        if (onSaved) onSaved(fallbackResult);
                        return fallbackResult;
                    });
                }

                downloadBlob(blob, filename);
                var result = { filename: filename, location: c.downloads, method: "download" };
                if (onSaved) onSaved(result);
                return result;
            });
        }

        function triggerTear() {
            if (phase === "torn") return;
            setPhase("torn");
            if (navigator && typeof navigator.vibrate === "function") {
                try { navigator.vibrate([8, 14, 12]); } catch (e) {}
            }
            if (onTear) onTear({ orderNumber: orderNumber, totals: calcTotals(tip) });
            if (autoSaveOnTear && !savedThisCycle) {
                savedThisCycle = true;
                saveReceipt({ chooseFolder: false }).catch(function (err) {
                    if (onSaved) onSaved({ error: err && err.message ? err.message : t().saveError });
                });
            }
        }

        function resetPrinter() {
            if (phase !== "torn") return;
            cancelMotion();
            setPhase("leaving");
            var startTime = performance.now();
            var startY = py;
            var duration = reduce ? 120 : 240;
            function step(now) {
                var t = clamp((now - startTime) / duration, 0, 1);
                var ease = t * t;
                if (!reduce) py = startY + 90 * ease;
                fade = 1 - ease;
                applyTransform();
                if (t < 1) {
                    animRaf = requestAnimationFrame(step);
                } else {
                    fed = 0;
                    px = 0;
                    py = 0;
                    pr = 0;
                    fade = 1;
                    savedThisCycle = false;
                    applyTransform();
                    animRaf = null;
                    setPhase("idle");
                }
            }
            animRaf = requestAnimationFrame(step);
        }

        actionBtn.addEventListener("click", function () {
            if (phase === "idle") {
                startPrint();
            } else if (phase === "printed") {
                triggerTear();
                springTo(0, REST.y, REST.r, 520);
            } else if (phase === "torn") {
                resetPrinter();
            }
        });

        // Fisika tarik-untuk-sobek (Pointer Events)
        var dragState = null;

        function followDrag() {
            if (!dragState) return;
            if (!dragState.free) {
                var pull = dragState.dy < 0 ? dragState.dy * 0.06 : dragState.dy * HOLD;
                py = pull;
                px = dragState.dx * 0.03;
                pr = clamp(-dragState.dx * 0.014 * clamp(dragState.dy / TEAR_PX, 0, 1), -2.4, 2.4);
            } else {
                py = dragState.by + dragState.dy - grip * dragState.held;
                px = dragState.bx + dragState.dx * (1 - grip * 0.97);
                pr = clamp(dragState.dx * 0.035, -9, 9) * (1 - grip) + pr * grip;
            }
            applyTransform();
        }

        function animateGripRelease() {
            if (reduce) {
                grip = 0;
                followDrag();
                return;
            }
            var startTime = performance.now();
            var dur = 300;
            function step(now) {
                var t = clamp((now - startTime) / dur, 0, 1);
                grip = 1 - (1 - Math.pow(1 - t, 3));
                followDrag();
                if (t < 1 && dragState) {
                    requestAnimationFrame(step);
                } else {
                    grip = 0;
                    followDrag();
                }
            }
            requestAnimationFrame(step);
        }

        paperMover.addEventListener("pointerdown", function (e) {
            if ((phase !== "printed" && phase !== "torn") || dragState || (e.pointerType === "mouse" && e.button !== 0)) return;
            paperMover.setPointerCapture(e.pointerId);
            cancelMotion();
            grip = 0;
            dragState = {
                id: e.pointerId,
                sx: e.clientX,
                sy: e.clientY,
                bx: px,
                by: phase === "torn" ? py : 0,
                dx: 0,
                dy: 0,
                free: phase === "torn",
                held: 0
            };
        });

        paperMover.addEventListener("pointermove", function (e) {
            if (!dragState || dragState.id !== e.pointerId) return;
            dragState.dx = e.clientX - dragState.sx;
            dragState.dy = e.clientY - dragState.sy;
            if (!dragState.free && dragState.dy > TEAR_PX) {
                dragState.held = dragState.dy * (1 - HOLD);
                dragState.free = true;
                grip = 1;
                triggerTear();
                animateGripRelease();
            }
            followDrag();
        });

        function endDrag(e) {
            if (!dragState || dragState.id !== e.pointerId) return;
            var wasFree = dragState.free;
            dragState = null;
            grip = 0;
            if (wasFree) {
                springTo(0, REST.y, REST.r, 540);
            } else {
                springTo(0, 0, 0, 400);
            }
        }

        paperMover.addEventListener("pointerup", endDrag);
        paperMover.addEventListener("pointercancel", endDrag);

        function onLangChange(e) {
            var nextLang = e && e.detail && e.detail.lang === "en" ? "en" : "id";
            if (nextLang === currentLang) return;
            currentLang = nextLang;
            refreshReceiptContent();
        }
        global.addEventListener("pekalongan:langchange", onLangChange);

        // Init state
        refreshReceiptContent();
        applyTransform();

        // Auto print saat printer masuk viewport
        var autoPrintTimer = null;
        var autoPrintObs = null;
        var destroyed = false;

        if (autoPrint) {
            var started = false;
            var triggerOnce = function () {
                if (started || destroyed) return;
                started = true;
                autoPrintTimer = global.setTimeout(function () {
                    autoPrintTimer = null;
                    if (!destroyed) startPrint();
                }, 350);
            };

            if ("IntersectionObserver" in global) {
                autoPrintObs = new IntersectionObserver(function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            autoPrintObs.disconnect();
                            autoPrintObs = null;
                            triggerOnce();
                        }
                    });
                }, { threshold: 0.3 });
                autoPrintObs.observe(root);
            } else {
                triggerOnce();
            }
        }

        function destroy() {
            destroyed = true;
            cancelMotion();
            if (countRaf) {
                cancelAnimationFrame(countRaf);
                countRaf = null;
            }
            if (autoPrintTimer) {
                clearTimeout(autoPrintTimer);
                autoPrintTimer = null;
            }
            if (autoPrintObs) {
                autoPrintObs.disconnect();
                autoPrintObs = null;
            }
            dragState = null;
            global.removeEventListener("pekalongan:langchange", onLangChange);
        }

        return { print: startPrint, tear: triggerTear, reset: resetPrinter, save: saveReceipt, destroy: destroy };
    }

    global.mountReceiptPrinter = mountReceiptPrinter;
})(window);
