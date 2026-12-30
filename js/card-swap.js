/* ==========================================================================
   PEKALONGAN HERITAGE — CARD SWAP 3D STACK (js/card-swap.js)
   Implementasi vanilla JavaScript dari <CardSwap /> (React Bits).
   Mendukung fisika pegas 5-sumbu, drag & fling, klik kartu belakang,
   hover fan-out, parallax 3D, autoplay + pauseOnHover, keyboard arrows,
   serta ResizeObserver & IntersectionObserver.
   ========================================================================== */

(function (global) {
    "use strict";

    var PERSPECTIVE = 900;
    var TAU = Math.PI * 2;
    var STEP = 1 / 240;
    var PAD = 32;
    var AXES = ["x", "y", "z", "r", "p"];
    var DOWN = { x: 0, y: 1 };

    function clamp(v, min, max) {
        return Math.min(max, Math.max(min, v));
    }

    function stackBounds(cfg) {
        var slope = Math.tan((cfg.skewAmount * Math.PI) / 180);
        var spread = 1 + Math.max(0, cfg.hoverSpread);
        var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        var us = [-cfg.width / 2, cfg.width / 2];
        var vs = [-cfg.height / 2, cfg.height / 2];

        for (var i = 0; i < cfg.visible; i++) {
            var scale = PERSPECTIVE / (PERSPECTIVE + i * cfg.depth);
            for (var ui = 0; ui < us.length; ui++) {
                for (var vi = 0; vi < vs.length; vi++) {
                    var u = us[ui];
                    var v = vs[vi];
                    var x = (i * cfg.cardDistance * spread + u) * scale;
                    var y = (-i * cfg.verticalDistance * spread + v + u * slope) * scale;
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }
        return {
            width: Math.ceil(maxX - minX + PAD * 2),
            height: Math.ceil(maxY - minY + PAD * 2),
            originX: PAD - minX,
            originY: PAD - minY
        };
    }

    function makeNode(tag, className, text) {
        var n = document.createElement(tag);
        if (className) n.className = className;
        if (text !== undefined && text !== null) n.textContent = text;
        return n;
    }

    function createCardSwap(container, options) {
        if (!container) return null;

        var items = Array.isArray(options.items) ? options.items : [];
        var count = items.length;
        if (!count) {
            container.innerHTML = "";
            return null;
        }

        var cfg = {
            width: Math.max(40, Number(options.width) || 400),
            height: Math.max(40, Number(options.height) || 295),
            dx: options.cardDistance !== undefined ? options.cardDistance : 46,
            dy: options.verticalDistance !== undefined ? options.verticalDistance : 46,
            dz: Math.max(0, options.depth !== undefined ? options.depth : 85),
            skew: options.skewAmount !== undefined ? options.skewAmount : 5,
            visible: clamp(Math.round(options.visibleCards || 4), 1, count),
            delay: options.delay !== undefined ? options.delay : 4200,
            autoplay: options.autoplay !== false,
            pauseOnHover: options.pauseOnHover !== false,
            draggable: options.draggable !== false,
            speed: clamp(options.speed !== undefined ? options.speed : 1, 0.1, 4),
            bounce: clamp(options.bounce !== undefined ? options.bounce : 0.35, 0, 1),
            parallax: clamp(options.parallax !== undefined ? options.parallax : 0.45, 0, 1),
            hoverSpread: Math.max(0, options.hoverSpread !== undefined ? options.hoverSpread : 0.12),
            dim: clamp(options.dim !== undefined ? options.dim : 0.46, 0, 1),
            radius: Math.max(0, options.cardRadius !== undefined ? options.cardRadius : 6),
            intro: options.intro !== false,
            onChange: typeof options.onChange === "function" ? options.onChange : null,
            onCardClick: typeof options.onCardClick === "function" ? options.onCardClick : null
        };

        var bounds = stackBounds({
            width: cfg.width,
            height: cfg.height,
            cardDistance: cfg.dx,
            verticalDistance: cfg.dy,
            depth: cfg.dz,
            skewAmount: cfg.skew,
            visible: cfg.visible,
            hoverSpread: cfg.hoverSpread
        });

        // Build DOM
        container.innerHTML = "";
        var root = makeNode("div", "card-swap");
        root.setAttribute("tabindex", "0");
        root.setAttribute("role", "region");
        root.setAttribute("aria-roledescription", "carousel");
        root.setAttribute("aria-label", "Indeks dokumentasi Pekalongan Heritage");

        root.style.setProperty("--swap-w", cfg.width + "px");
        root.style.setProperty("--swap-h", cfg.height + "px");
        root.style.setProperty("--swap-ox", bounds.originX + "px");
        root.style.setProperty("--swap-oy", bounds.originY + "px");
        root.style.setProperty("--swap-stage-w", bounds.width + "px");
        root.style.setProperty("--swap-stage-h", bounds.height + "px");
        root.style.setProperty("--swap-ratio", bounds.width + " / " + bounds.height);
        root.style.setProperty("--swap-radius", cfg.radius + "px");

        var sizer = makeNode("div", "card-swap-sizer");
        sizer.setAttribute("aria-hidden", "true");
        sizer.appendChild(document.createElement("span"));
        root.appendChild(sizer);

        var stage = makeNode("div", "card-swap-stage");
        root.appendChild(stage);

        var slotRefs = [];
        var shadeRefs = [];

        items.forEach(function (item, index) {
            var slotEl = makeNode("div", "card-swap-slot");
            slotEl.setAttribute("data-swap-index", String(index));

            var cardEl = makeNode("div", "card-swap-card");
            var inner = makeNode("div", "card-swap-item");

            var head = makeNode("div", "card-swap-head");
            var headLeft = makeNode("div", "card-swap-head-left");

            if (item.iconSvg) {
                var iconWrap = makeNode("span", "card-swap-icon");
                iconWrap.setAttribute("aria-hidden", "true");
                iconWrap.innerHTML = item.iconSvg;
                headLeft.appendChild(iconWrap);
            }
            headLeft.appendChild(makeNode("span", "card-swap-title", item.title || ""));
            head.appendChild(headLeft);

            if (item.code) {
                head.appendChild(makeNode("span", "card-swap-meta", item.code));
            }
            inner.appendChild(head);

            if (item.image) {
                var media = makeNode("div", "card-swap-media");
                var img = document.createElement("img");
                img.src = item.image;
                img.alt = item.alt || item.title || "";
                img.draggable = false;
                media.appendChild(img);
                inner.appendChild(media);
            }

            cardEl.appendChild(inner);
            var rim = makeNode("span", "card-swap-card-rim");
            rim.setAttribute("aria-hidden", "true");
            cardEl.appendChild(rim);

            slotEl.appendChild(cardEl);

            var shadeEl = makeNode("span", "card-swap-shade");
            shadeEl.setAttribute("aria-hidden", "true");
            slotEl.appendChild(shadeEl);

            stage.appendChild(slotEl);
            slotRefs.push(slotEl);
            shadeRefs.push(shadeEl);
        });

        container.appendChild(root);

        var reduce = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
        var now0 = performance.now();

        var deck = items.map(function (_, index) {
            return {
                el: slotRefs[index],
                shade: shadeRefs[index],
                index: index,
                pos: index,
                from: index,
                hold: 0,
                nudge: 0,
                phase: "rest",
                dir: { x: 0, y: 1 },
                tilt: 0,
                top: 0,
                under: false,
                x: 0,
                y: 0,
                z: 0,
                r: 0,
                p: 0,
                v: { x: 0, y: 0, z: 0, r: 0, p: 0 }
            };
        });

        var state = {
            order: deck.map(function (c) { return c.index; }),
            raf: 0,
            last: 0,
            timer: 0,
            queue: [],
            layers: 0,
            scale: 1,
            hovered: false,
            overCard: false,
            inView: true,
            drag: null,
            spread: 0,
            spreadV: 0,
            px: 0,
            py: 0,
            pvx: 0,
            pvy: 0,
            tx: 0,
            ty: 0,
            dragged: false,
            destroyed: false
        };

        function getSlot(position) {
            var q = Math.min(position, cfg.visible);
            var sp = 1 + state.spread;
            return { x: q * cfg.dx * sp, y: -q * cfg.dy * sp, z: -q * cfg.dz, r: 0, p: q };
        }

        function clearance(dir) {
            return Math.abs(dir.x) * cfg.width + Math.abs(dir.y) * cfg.height + 12;
        }

        function targetOf(card, time) {
            if (card.phase === "exit") {
                var base = getSlot(0);
                var reach = clearance(card.dir) * 1.3;
                return { x: base.x + card.dir.x * reach, y: base.y + card.dir.y * reach, z: base.z, r: card.tilt, p: 0 };
            }
            if (card.phase === "enter") {
                var b = getSlot(0);
                return { x: b.x, y: b.y + clearance(DOWN) * 1.3, z: b.z, r: 0, p: card.p };
            }
            var position = (time < card.hold ? card.from : card.pos) + card.nudge;
            return getSlot(Math.max(0, position));
        }

        function layerOf(card) {
            if (card.top) return 1000 + card.top;
            if (card.under) return 1;
            return 10 + (count - card.pos) * 2;
        }

        function write(card) {
            var el = card.el;
            if (!el) return;
            el.style.transform =
                "translate3d(" + card.x.toFixed(2) + "px, " + card.y.toFixed(2) + "px, " + card.z.toFixed(2) + "px) " +
                "rotate(" + card.r.toFixed(3) + "deg) skewY(" + cfg.skew + "deg)";
            el.style.zIndex = String(layerOf(card));
            var fade = clamp(cfg.visible - card.p, 0, 1);
            el.style.opacity = fade < 1 ? fade.toFixed(3) : "";
            el.style.visibility = fade <= 0.001 ? "hidden" : "";
            if (card.shade) {
                var depthT = clamp(card.p / Math.max(1, cfg.visible - 1), 0, 1);
                card.shade.style.opacity = (cfg.dim * 0.62 * depthT).toFixed(3);
            }
            el.style.cursor = card.phase === "drag" ? "grabbing" : card.pos > 0 ? "pointer" : cfg.draggable ? "grab" : "";
            if (card.pos === 0) el.setAttribute("data-front", "");
            else el.removeAttribute("data-front");
        }

        function writeStage() {
            var ox = bounds.originX + state.px;
            var oy = bounds.originY + state.py;
            stage.style.perspectiveOrigin = ox.toFixed(2) + "px " + oy.toFixed(2) + "px";
        }

        function integrate(card, target, omega, zeta, dt) {
            var k = omega * omega;
            var d = 2 * zeta * omega;
            var steps = Math.max(1, Math.ceil(dt / STEP));
            var h = dt / steps;
            for (var i = 0; i < steps; i++) {
                for (var ai = 0; ai < AXES.length; ai++) {
                    var axis = AXES[ai];
                    var velocity = card.v[axis] + (k * (target[axis] - card[axis]) - d * card.v[axis]) * h;
                    card.v[axis] = velocity;
                    card[axis] += velocity * h;
                }
            }
        }

        function scalar(value, velocity, target, omega, zeta, dt) {
            var k = omega * omega;
            var d = 2 * zeta * omega;
            var steps = Math.max(1, Math.ceil(dt / STEP));
            var h = dt / steps;
            var x = value;
            var v = velocity;
            for (var i = 0; i < steps; i++) {
                v += (k * (target - x) - d * v) * h;
                x += v * h;
            }
            return [x, v];
        }

        function frame(time) {
            state.raf = 0;
            if (state.destroyed) return;
            var dt = state.last ? Math.min(0.05, (time - state.last) / 1000) : 1 / 60;
            state.last = time;
            var restOmega = TAU * 1.7 * cfg.speed;
            var restZeta = reduce ? 1 : 1 - 0.72 * cfg.bounce;
            var exitOmega = TAU * 1.9 * cfg.speed;
            var busy = false;

            var spreadTarget = state.hovered && !reduce ? cfg.hoverSpread : 0;
            var spRes = scalar(state.spread, state.spreadV, spreadTarget, TAU * 1.4, 0.9, dt);
            state.spread = spRes[0]; state.spreadV = spRes[1];

            var pxRes = scalar(state.px, state.pvx, reduce ? 0 : state.tx, TAU * 1.1, 1, dt);
            state.px = pxRes[0]; state.pvx = pxRes[1];

            var pyRes = scalar(state.py, state.pvy, reduce ? 0 : state.ty, TAU * 1.1, 1, dt);
            state.py = pyRes[0]; state.pvy = pyRes[1];

            if (
                Math.abs(state.spread - spreadTarget) > 0.0005 ||
                Math.abs(state.spreadV) > 0.0005 ||
                Math.abs(state.px - state.tx) > 0.05 ||
                Math.abs(state.py - state.ty) > 0.05 ||
                Math.abs(state.pvx) + Math.abs(state.pvy) > 0.05
            ) {
                busy = true;
            }
            writeStage();

            for (var i = 0; i < deck.length; i++) {
                var card = deck[i];
                if (card.phase === "drag") {
                    busy = true;
                    write(card);
                    continue;
                }
                var target = targetOf(card, time);
                var moving = card.phase === "exit" || card.phase === "enter";
                integrate(card, target, moving ? exitOmega : restOmega, moving ? 1 : restZeta, dt);
                if (card.phase === "exit") {
                    var base = getSlot(0);
                    var travelled = (card.x - base.x) * card.dir.x + (card.y - base.y) * card.dir.y;
                    if (travelled >= clearance(card.dir)) {
                        card.phase = "rest";
                        card.top = 0;
                        card.hold = 0;
                    }
                } else if (card.phase === "enter") {
                    var b = getSlot(0);
                    if (card.y - b.y >= clearance(DOWN)) {
                        card.phase = "rest";
                        card.under = false;
                        card.hold = 0;
                    }
                }
                if (card.hold > time || card.phase !== "rest") busy = true;
                for (var ai = 0; ai < AXES.length; ai++) {
                    var axis = AXES[ai];
                    var limit = axis === "p" ? 0.001 : 0.02;
                    if (Math.abs(target[axis] - card[axis]) > limit || Math.abs(card.v[axis]) > limit) busy = true;
                }
                write(card);
            }

            if (busy) {
                state.raf = requestAnimationFrame(frame);
            } else {
                state.last = 0;
                for (var j = 0; j < deck.length; j++) {
                    if (deck[j].top && deck[j].phase === "rest") deck[j].top = 0;
                }
            }
        }

        function wake() {
            if (!state.raf && !state.destroyed) state.raf = requestAnimationFrame(frame);
        }

        function paused() {
            return (
                !cfg.autoplay ||
                count < 2 ||
                (cfg.pauseOnHover && state.overCard) ||
                Boolean(state.drag) ||
                !state.inView ||
                document.visibilityState === "hidden"
            );
        }

        function schedule() {
            clearTimeout(state.timer);
            state.timer = 0;
            if (paused() || state.destroyed) return;
            state.timer = global.setTimeout(function () {
                state.timer = 0;
                shift(1);
            }, Math.max(400, cfg.delay));
        }

        function settleOrder(time, stagger) {
            state.order.forEach(function (index, position) {
                var card = deck[index];
                if (card.pos === position) return;
                card.from = card.pos;
                card.pos = position;
                card.hold = time + Math.max(0, position) * stagger;
            });
        }

        function shift(direction, opts) {
            if (count < 2 || state.destroyed) return;
            opts = opts || {};
            var time = performance.now();
            var stagger = 0.05 / cfg.speed;
            if (direction > 0) {
                var front = deck[state.order[0]];
                state.order = state.order.slice(1).concat([front.index]);
                settleOrder(time, stagger * 1000);
                front.phase = "exit";
                front.dir = opts.dir || DOWN;
                front.tilt = opts.tilt || 0;
                front.top = ++state.layers;
                front.under = false;
                front.nudge = 0;
                front.hold = 0;
                if (opts.velocity) {
                    front.v.x = opts.velocity.x;
                    front.v.y = opts.velocity.y;
                }
            } else {
                var back = deck[state.order[count - 1]];
                state.order = [back.index].concat(state.order.slice(0, count - 1));
                settleOrder(time, stagger * 1000);
                back.phase = "enter";
                back.top = 0;
                back.under = true;
                back.nudge = 0;
                back.hold = 0;
            }
            deck.forEach(function (c) {
                if (c.phase === "rest") c.nudge = 0;
            });
            if (cfg.onChange) cfg.onChange(state.order[0]);
            wake();
            schedule();
        }

        function goToPosition(position) {
            state.queue.forEach(clearTimeout);
            state.queue = [];
            if (position <= 0) return;
            var gap = 110 / cfg.speed;
            for (var i = 0; i < position; i++) {
                state.queue.push(global.setTimeout(function () { shift(1); }, i * gap));
            }
        }

        function goToIndex(targetIndex) {
            var pos = state.order.indexOf(targetIndex);
            if (pos > 0) goToPosition(pos);
        }

        function fit() {
            var w = root.clientWidth;
            var h = root.clientHeight;
            var scale = Math.min(1, w / bounds.width, h > 0 ? h / bounds.height : 1);
            state.scale = scale > 0 ? scale : 1;
            stage.style.transform = "translate(-50%, -50%) scale(" + state.scale.toFixed(4) + ")";
        }

        function onMove(event) {
            if (event.pointerType !== "touch") {
                var box = root.getBoundingClientRect();
                var px = event.clientX - box.left;
                var py = event.clientY - box.top;
                var nx = clamp((px / Math.max(1, box.width)) * 2 - 1, -1, 1);
                var ny = clamp((py / Math.max(1, box.height)) * 2 - 1, -1, 1);
                state.tx = nx * cfg.parallax * 0.35 * bounds.width;
                state.ty = ny * cfg.parallax * 0.35 * bounds.height;
                state.hovered = true;
                var overCard = Boolean(event.target && event.target.closest && event.target.closest("[data-swap-index]"));
                if (overCard !== state.overCard) {
                    state.overCard = overCard;
                    schedule();
                }
                wake();
            }
            var drag = state.drag;
            if (!drag || drag.id !== event.pointerId) return;
            var dx = (event.clientX - drag.startX) / state.scale;
            var dy = (event.clientY - drag.startY) / state.scale;
            if (!drag.active) {
                if (Math.hypot(dx, dy) < 5) return;
                drag.active = true;
                state.dragged = true;
                var card = deck[drag.index];
                card.phase = "drag";
                card.v = { x: 0, y: 0, z: 0, r: 0, p: 0 };
                if (root.setPointerCapture) root.setPointerCapture(event.pointerId);
                root.style.cursor = "grabbing";
            }
            var dCard = deck[drag.index];
            var base = getSlot(0);
            dCard.x = base.x + dx;
            dCard.y = base.y + dy;
            dCard.z = base.z;
            dCard.r = clamp(dx * 0.035, -9, 9);
            dCard.p = 0;
            var t = performance.now();
            drag.samples.push({ x: dCard.x, y: dCard.y, t: t });
            while (drag.samples.length > 2 && t - drag.samples[0].t > 90) drag.samples.shift();
            var prog = clamp(Math.hypot(dx, dy) / (Math.min(cfg.width, cfg.height) * 0.3), 0, 1);
            var nextCard = deck[state.order[1]];
            if (nextCard && nextCard.phase === "rest") nextCard.nudge = -0.22 * prog;
            wake();
        }

        function onLeave(event) {
            if (event.pointerType === "touch") return;
            if (state.drag && state.drag.active) return;
            state.hovered = false;
            state.overCard = false;
            state.tx = 0;
            state.ty = 0;
            schedule();
            wake();
        }

        function onDown(event) {
            state.dragged = false;
            if (!cfg.draggable || event.button > 0 || count < 2) return;
            var target = event.target && event.target.closest ? event.target.closest("[data-swap-index]") : null;
            if (!target || !root.contains(target)) return;
            var index = Number(target.getAttribute("data-swap-index"));
            if (index !== state.order[0] || deck[index].phase !== "rest") return;
            state.drag = {
                id: event.pointerId,
                index: index,
                startX: event.clientX,
                startY: event.clientY,
                active: false,
                samples: []
            };
            schedule();
        }

        function onUp(event) {
            var drag = state.drag;
            if (!drag || drag.id !== event.pointerId) return;
            state.drag = null;
            root.style.cursor = "";
            if (!drag.active) {
                schedule();
                return;
            }
            if (root.releasePointerCapture) {
                try { root.releasePointerCapture(event.pointerId); } catch (e) {}
            }
            var card = deck[drag.index];
            var base = getSlot(0);
            var first = drag.samples[0];
            var lastSample = drag.samples[drag.samples.length - 1];
            var span = first && lastSample ? Math.max(0.016, (lastSample.t - first.t) / 1000) : 1;
            var velocity = first && lastSample && lastSample !== first
                ? { x: (lastSample.x - first.x) / span, y: (lastSample.y - first.y) / span }
                : { x: 0, y: 0 };
            var offset = { x: card.x - base.x, y: card.y - base.y };
            var distance = Math.hypot(offset.x, offset.y);
            var fling = Math.hypot(velocity.x, velocity.y);
            var nextCard = deck[state.order[1]];
            if (nextCard) nextCard.nudge = 0;

            if (event.type !== "pointercancel" && (distance > Math.min(cfg.width, cfg.height) * 0.3 || fling > 700)) {
                var aim = { x: offset.x + velocity.x * 0.12, y: offset.y + velocity.y * 0.12 };
                var len = Math.hypot(aim.x, aim.y) || 1;
                card.phase = "rest";
                shift(1, { dir: { x: aim.x / len, y: aim.y / len }, tilt: card.r, velocity: velocity });
            } else {
                card.phase = "rest";
                card.v.x = velocity.x;
                card.v.y = velocity.y;
                wake();
                schedule();
            }
        }

        function onClick(event) {
            if (state.dragged) {
                state.dragged = false;
                return;
            }
            var target = event.target && event.target.closest ? event.target.closest("[data-swap-index]") : null;
            if (!target || !root.contains(target)) return;
            var index = Number(target.getAttribute("data-swap-index"));
            if (cfg.onCardClick) cfg.onCardClick(index);
            var pos = state.order.indexOf(index);
            if (pos > 0) goToPosition(pos);
        }

        function onKeyDown(event) {
            if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                shift(1);
            } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                shift(-1);
            }
        }

        function onVisibility() {
            schedule();
        }

        if (cfg.intro && !reduce) {
            deck.forEach(function (c) {
                c.from = 0;
                c.hold = now0 + (c.pos * 70) / cfg.speed;
            });
            if (stage.animate) {
                stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
            }
        } else {
            deck.forEach(function (c) {
                var sl = getSlot(c.pos);
                c.x = sl.x; c.y = sl.y; c.z = sl.z; c.r = sl.r; c.p = sl.p;
            });
        }

        fit();
        writeStage();
        deck.forEach(write);
        if (cfg.onChange) cfg.onChange(state.order[0]);
        wake();

        var ro = "ResizeObserver" in global ? new ResizeObserver(fit) : null;
        if (ro) ro.observe(root);
        else global.addEventListener("resize", fit);

        var io = "IntersectionObserver" in global
            ? new IntersectionObserver(function (entries) {
                var last = entries[entries.length - 1];
                state.inView = last ? last.isIntersecting : true;
                schedule();
            })
            : null;
        if (io) io.observe(root);

        root.addEventListener("pointermove", onMove);
        root.addEventListener("pointerleave", onLeave);
        root.addEventListener("pointerdown", onDown);
        root.addEventListener("pointerup", onUp);
        root.addEventListener("pointercancel", onUp);
        root.addEventListener("click", onClick);
        root.addEventListener("keydown", onKeyDown);
        document.addEventListener("visibilitychange", onVisibility);
        schedule();

        return {
            next: function () { shift(1); },
            prev: function () { shift(-1); },
            goTo: goToIndex,
            getCurrent: function () { return state.order[0]; },
            destroy: function () {
                state.destroyed = true;
                cancelAnimationFrame(state.raf);
                clearTimeout(state.timer);
                state.queue.forEach(clearTimeout);
                if (ro) ro.disconnect();
                else global.removeEventListener("resize", fit);
                if (io) io.disconnect();
                root.removeEventListener("pointermove", onMove);
                root.removeEventListener("pointerleave", onLeave);
                root.removeEventListener("pointerdown", onDown);
                root.removeEventListener("pointerup", onUp);
                root.removeEventListener("pointercancel", onUp);
                root.removeEventListener("click", onClick);
                root.removeEventListener("keydown", onKeyDown);
                document.removeEventListener("visibilitychange", onVisibility);
            }
        };
    }

    global.createCardSwap = createCardSwap;
})(window);
