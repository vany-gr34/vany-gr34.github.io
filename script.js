/* =========================================================
   Kaouthar Hamdan — rose garden portfolio (elegant day, haunted night)
   Plain JavaScript, no libraries.
   ========================================================= */
(function () {
  "use strict";

  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduce = calm.matches;
  var SVG = "http://www.w3.org/2000/svg";
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };

  function el(name, attrs, parent) {
    var node = document.createElementNS(SVG, name);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }
  function rose(parent, x, y, size, extra) {
    var u = el("use", { href: "#rose", x: x - size / 2, y: y - size / 2, width: size, height: size }, parent);
    if (extra) u.setAttribute("class", extra);
    return u;
  }

  /* ---------- rose vines on the hero edges ---------- */
  document.querySelectorAll(".vine").forEach(function (svg, side) {
    var flip = side === 1;
    var g = el("g", flip ? { transform: "translate(260 0) scale(-1 1)" } : {}, svg);
    var stems = [
      { d: "M20 700 C70 600 10 520 60 440 C110 360 40 300 90 220 C130 160 100 110 140 60", w: "" },
      { d: "M60 440 C120 420 150 380 190 390", w: "thin" },
      { d: "M90 220 C140 230 170 200 200 170", w: "thin" },
      { d: "M40 590 C90 580 120 540 170 560", w: "thin" }
    ];
    stems.forEach(function (s, i) {
      var p = el("path", { d: s.d, class: "stem " + s.w }, g);
      // thorns: hidden by day, they grow out at night
      if (p.getTotalLength) {
        var total = p.getTotalLength(), gap = i === 0 ? 34 : 26;
        for (var t = 18, k = 0; t < total - 10; t += gap, k++) {
          var a = p.getPointAtLength(t), b2 = p.getPointAtLength(t + 1);
          var ang = Math.atan2(b2.y - a.y, b2.x - a.x) * 180 / Math.PI + (k % 2 ? 90 : -90);
          var holder = el("g", { transform: "translate(" + a.x.toFixed(1) + " " + a.y.toFixed(1) + ") rotate(" + (ang + 90).toFixed(1) + ")" }, g);
          var th = el("path", { d: "M-3 0 L0 -" + (i === 0 ? 11 : 7) + " L3 0Z", class: "thorn" }, holder);
          th.style.transitionDelay = (k * 0.04) + "s";
        }
      }
      if (!reduce) {
        var len = p.getTotalLength ? p.getTotalLength() : 800;
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
        p.style.transition = "stroke-dashoffset 4.5s cubic-bezier(.22,.8,.24,1) " + (0.3 + i * 0.5) + "s";
        requestAnimationFrame(function () { requestAnimationFrame(function () { p.style.strokeDashoffset = 0; }); });
      }
    });
    var leaves = [[45, 640, -40], [70, 500, 30], [50, 380, -30], [100, 290, 40], [110, 160, -20], [150, 400, 60], [130, 560, 20]];
    leaves.forEach(function (l, i) {
      el("path", {
        d: "M0 0 C10 -14 30 -14 40 0 C30 14 10 14 0 0Z",
        class: "lf" + (i % 2 ? " d" : ""),
        transform: "translate(" + l[0] + " " + l[1] + ") rotate(" + l[2] + ") scale(.62)"
      }, g);
    });
    var blooms = [[140, 62, 54], [200, 172, 34], [190, 392, 42], [170, 560, 36], [60, 442, 26]];
    blooms.forEach(function (b, i) {
      var u = rose(g, b[0], b[1], b[2]);
      u.style.animationDelay = (-i * 0.7) + "s";
      if (reduce) return;
      var wait = 2.2 + i * 0.4;
      u.style.transform = "scale(0)";
      u.style.transition = "transform 2.2s cubic-bezier(.22,.8,.24,1) " + wait + "s";
      requestAnimationFrame(function () { requestAnimationFrame(function () { u.style.transform = "scale(1)"; }); });
      // start the gentle sway once it has bloomed
      setTimeout(function () { u.style.transition = ""; u.style.transform = ""; u.setAttribute("class", "bl"); }, (wait + 2.3) * 1000);
    });
  });

  /* ---------- nav: scrolled state, mobile menu, scroll-spy ---------- */
  var nav = document.querySelector(".nav");
  var menuBtn = document.querySelector(".menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }

  var links = {};
  document.querySelectorAll('.nav nav a[href^="#"]').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        for (var id in links) links[id].classList.remove("active");
        if (links[en.target.id]) links[en.target.id].classList.add("active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- day garden / night garden ---------- */
  var root = document.documentElement;
  var moodBtn = document.querySelector(".mood-btn");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var moodListeners = [];
  function isNight() { return root.getAttribute("data-mood") === "night"; }
  function applyMood(night, save) {
    if (night) root.setAttribute("data-mood", "night"); else root.removeAttribute("data-mood");
    if (moodBtn) {
      moodBtn.setAttribute("aria-pressed", night ? "true" : "false");
      moodBtn.title = night ? "Bring the daylight back" : "Switch the garden to night";
    }
    if (themeMeta) themeMeta.setAttribute("content", night ? "#0b0f0d" : "#f6ece8");
    document.querySelectorAll("[data-night]").forEach(function (n) {
      n.innerHTML = n.getAttribute(night ? "data-night" : "data-day");
    });
    if (save) { try { localStorage.setItem("kh-garden", night ? "night" : "day"); } catch (e) {} }
    moodListeners.forEach(function (fn) { fn(night); });
  }
  if (moodBtn) moodBtn.addEventListener("click", function () { applyMood(!isNight(), true); });
  applyMood(isNight(), false);

  /* ---------- the garden fairy: Petal by day, Thorn by night ---------- */
  (function fairy() {
    var wrap = document.querySelector(".fairy-wrap");
    if (!wrap) return;
    var btn = wrap.querySelector(".fairy");
    var say = wrap.querySelector(".fairy-say");
    var lines = {
      day: [
        "Hello! I'm Petal, I look after this garden.",
        "Kaouthar grew every project here. Have a look!",
        "She's looking for a 6-month PFE from February 2027.",
        "Psst… try the moon button at the top.",
        "Hehe, that tickles!"
      ],
      night: [
        "I've been watching you…",
        "Don't look behind you.",
        "The roses here bite.",
        "You shouldn't have turned off the light.",
        "Stay a little longer… forever."
      ]
    };
    var turn = { day: 0, night: 0 };
    var hideTimer = 0;
    function speak(text, ms) {
      clearTimeout(hideTimer);
      say.textContent = text;
      requestAnimationFrame(function () { say.classList.add("show"); });
      hideTimer = setTimeout(function () { say.classList.remove("show"); }, ms || 3800);
    }

    // her eyes follow the visitor
    var px = window.innerWidth / 2, py = window.innerHeight / 2, lastMove = 0;
    var pupils = btn.querySelectorAll(".pupil");
    var heads = btn.querySelectorAll(".fy-head");
    function look(x, y) {
      var r = btn.getBoundingClientRect();
      if (!r.width) return;
      var cx = r.left + r.width / 2, cy = r.top + r.height * 0.36;
      var dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1;
      var reach = isNight() ? 3.4 : 2.8;
      var k = Math.min(1, d / 160);
      pupils.forEach(function (p) {
        p.style.transform = "translate(" + (dx / d * reach * k).toFixed(2) + "px," + (dy / d * reach * k).toFixed(2) + "px)";
      });
      var tilt = Math.max(-1, Math.min(1, dx / 500)) * (isNight() ? 10 : 7);
      heads.forEach(function (h) { h.style.transform = "rotate(" + tilt.toFixed(1) + "deg)"; });
      wrap.classList.toggle("near", d < 190);
    }
    window.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; lastMove = Date.now(); look(px, py); }, { passive: true });
    window.addEventListener("pointerdown", function (e) { px = e.clientX; py = e.clientY; lastMove = Date.now(); look(px, py); }, { passive: true });
    // when nobody moves, she glances around the garden
    setInterval(function () {
      if (Date.now() - lastMove < 4000) return;
      look(rand(0, window.innerWidth), rand(0, window.innerHeight));
    }, 1700);

    // big in the hero, then she follows you down to the corner
    function place() { wrap.classList.toggle("at-top", (window.scrollY || 0) < window.innerHeight * 0.45); look(px, py); }
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    place();

    function burst() {
      if (reduce) return;
      var r = btn.getBoundingClientRect();
      for (var i = 0; i < 14; i++) {
        var sp = document.createElement("span");
        sp.className = "fy-spark";
        var a = (i / 14) * Math.PI * 2;
        sp.style.left = r.left + r.width / 2 + "px";
        sp.style.top = r.top + r.height * 0.45 + "px";
        sp.style.setProperty("--dx", (Math.cos(a) * rand(40, 80)).toFixed(0) + "px");
        sp.style.setProperty("--dy", (Math.sin(a) * rand(40, 80)).toFixed(0) + "px");
        document.body.appendChild(sp);
        setTimeout(function (n) { n.remove(); }.bind(null, sp), 950);
      }
    }
    btn.addEventListener("click", function () {
      var mood = isNight() ? "night" : "day";
      speak(lines[mood][turn[mood]++ % lines[mood].length]);
      burst();
      if (reduce) return;
      var cls = mood === "night" ? "shriek" : "cheer";
      wrap.classList.remove(cls); void wrap.offsetWidth; wrap.classList.add(cls);
      setTimeout(function () { wrap.classList.remove(cls); }, 1300);
      if (mood === "night") {
        document.body.classList.remove("shake"); void document.body.offsetWidth; document.body.classList.add("shake");
        setTimeout(function () { document.body.classList.remove("shake"); }, 500);
      }
    });

    moodListeners.push(function (night) {
      speak(night ? "…oh. You turned off the light." : "Phew, the sun is back!", 3000);
      burst();
    });
    setTimeout(function () {
      speak(isNight() ? "I see you…" : "Hello! I'm Petal. Click me!", 4200);
    }, 2600);
  })();

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  function settle(node) {
    // once it has landed, drop the reveal classes so hover transitions work normally
    setTimeout(function () { node.classList.remove("reveal", "in"); node.style.transitionDelay = ""; }, 1600);
  }
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (n) { n.classList.add("in", "seen-h"); if (n.classList.contains("stop")) n.classList.add("seen"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var n = en.target;
        var sibs = n.parentElement ? Array.prototype.filter.call(n.parentElement.children, function (c) { return c.classList.contains("reveal"); }) : [];
        var idx = Math.max(0, sibs.indexOf(n));
        n.style.transitionDelay = Math.min(idx, 5) * 90 + "ms";
        n.classList.add("in", "seen-h");
        if (n.classList.contains("stop")) n.classList.add("seen");
        io.unobserve(n);
        settle(n);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (n) { io.observe(n); });
  }

  /* ---------- project filters ---------- */
  var chips = document.querySelectorAll(".chip");
  var projects = document.querySelectorAll(".project");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle("is-on", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      projects.forEach(function (p) {
        var tags = (p.getAttribute("data-tags") || "").split(" ");
        var show = f === "all" || tags.indexOf(f) !== -1;
        p.classList.toggle("is-hidden", !show);
        if (show && !reduce && p.animate) {
          p.animate([{ transform: "translateY(12px)", opacity: 0 }, { transform: "none", opacity: 1 }],
            { duration: 700, easing: "cubic-bezier(.22,.8,.24,1)" });
        }
      });
    });
  });

  /* ---------- scroll: nav shadow, hill parallax, growing trail ---------- */
  var hills = document.querySelectorAll("[data-depth]");
  var trail = document.querySelector(".trail");
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("scrolled", y > 30);
    if (!reduce && y < window.innerHeight * 1.2) {
      hills.forEach(function (h) {
        var d = parseFloat(h.getAttribute("data-depth")) || 0;
        h.style.transform = "translate3d(" + (px * d * -18) + "px," + (y * d * 0.7) + "px,0)";
      });
    }
    if (trail) {
      var r = trail.getBoundingClientRect();
      var vh = window.innerHeight;
      var g = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
      trail.style.setProperty("--grow", reduce ? 1 : g.toFixed(3));
    }
  }
  var px = 0;
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  if (!reduce) {
    window.addEventListener("pointermove", function (e) {
      px = e.clientX / window.innerWidth - 0.5;
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
  }
  onScroll();

  if (reduce) return;

  /* ---------- pointer: card glow, night lantern, sparkle trail ---------- */
  var lantern = document.querySelector(".lantern");
  var lastSpark = 0;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  document.addEventListener("pointermove", function (e) {
    var card = e.target.closest && e.target.closest(".project, .bed, .petal, .stop .card");
    if (card) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    }
    if (lantern && isNight()) {
      lantern.style.setProperty("--lx", e.clientX + "px");
      lantern.style.setProperty("--ly", e.clientY + "px");
    }
    var now = performance.now();
    if (finePointer && now - lastSpark > 45) {
      lastSpark = now;
      var sp = document.createElement("span");
      sp.className = "spark";
      sp.style.left = e.clientX + "px"; sp.style.top = e.clientY + "px";
      sp.style.setProperty("--dx", rand(-14, 14) + "px");
      sp.style.setProperty("--dy", rand(10, 34) + "px");
      document.body.appendChild(sp);
      setTimeout(function () { sp.remove(); }, 1150);
    }
  }, { passive: true });

  /* ---------- falling petals and leaves ---------- */
  var canvas = document.getElementById("petals");
  var ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
  var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
  var bits = [];
  var running = true;
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var want = Math.round(Math.min(34, Math.max(12, W / 46)));
    while (bits.length < want) bits.push(newBit(true));
    bits.length = want;
  }
  var palettes = {
    day: { petals: ["#efcdd0", "#e6b8be", "#dba5ad", "#f3dcdc"], leaves: ["#bccfb7", "#a3bb9f"] },
    night: { petals: ["#6b1626", "#8e1d31", "#4a1019", "#a3263b"], leaves: ["#3b3631", "#57514a"] }
  };
  function tint(leaf) { var pal = palettes[isNight() ? "night" : "day"]; return pick(leaf ? pal.leaves : pal.petals); }
  moodListeners.push(function () { bits.forEach(function (b) { b.c = tint(b.leaf); }); });
  function newBit(anywhere) {
    var leaf = Math.random() < 0.25;
    return {
      x: rand(-20, W + 20), y: anywhere ? rand(-H, H) : rand(-60, -10),
      s: rand(5, 11), vy: rand(0.25, 0.7), vx: rand(-0.15, 0.3),
      a: rand(0, Math.PI * 2), va: rand(-0.012, 0.012),
      wob: rand(0, Math.PI * 2), wv: rand(0.006, 0.016), o: rand(0.45, 0.8),
      leaf: leaf, c: tint(leaf)
    };
  }
  function drawBit(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.a);
    ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(p.wob)));
    ctx.globalAlpha = p.o;
    ctx.fillStyle = p.c;
    ctx.beginPath();
    if (p.leaf) {
      ctx.moveTo(-p.s, 0);
      ctx.quadraticCurveTo(0, -p.s * 0.75, p.s, 0);
      ctx.quadraticCurveTo(0, p.s * 0.75, -p.s, 0);
    } else {
      ctx.moveTo(0, p.s * 0.7);
      ctx.bezierCurveTo(-p.s, 0, -p.s * 0.6, -p.s * 0.9, 0, -p.s * 0.45);
      ctx.bezierCurveTo(p.s * 0.6, -p.s * 0.9, p.s, 0, 0, p.s * 0.7);
    }
    ctx.fill();
    ctx.restore();
  }
  var wind = 0, windT = 0;
  function frame() {
    if (!running) return;
    // a soft gust every so often
    windT += 0.004;
    wind = Math.max(0, Math.sin(windT)) * Math.max(0, Math.sin(windT * 2.7)) * 1.4;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < bits.length; i++) {
      var p = bits[i];
      p.wob += p.wv; p.a += p.va;
      p.x += p.vx + Math.sin(p.wob) * 0.6 + wind;
      p.y += p.vy;
      if (p.y > H + 30 || p.x < -40 || p.x > W + 40) bits[i] = newBit(false);
      drawBit(p);
    }
    requestAnimationFrame(frame);
  }
  if (ctx) {
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(frame);
  }

  /* ---------- dragonflies ---------- */
  var flyers = document.querySelector(".flyers");
  var flies = [];
  function addFly() {
    var wrap = document.createElement("div");
    wrap.className = "fly";
    var df = document.getElementById("dragonfly"), mo = document.getElementById("moth");
    wrap.innerHTML = '<svg class="df" viewBox="-60 -40 120 90" overflow="visible">' + (df ? df.innerHTML : "") + "</svg>" +
      '<svg class="mo" viewBox="-60 -40 120 90" overflow="visible">' + (mo ? mo.innerHTML : "") + "</svg>";
    flyers.appendChild(wrap);
    var f = { node: wrap, x: rand(0, window.innerWidth), y: rand(80, window.innerHeight * 0.7), tx: 0, ty: 0, ang: 0, rest: 0, speed: rand(0.9, 1.4) };
    retarget(f);
    flies.push(f);
  }
  function retarget(f) {
    f.tx = rand(30, window.innerWidth - 90);
    f.ty = rand(80, window.innerHeight - 120);
    f.rest = Math.random() < (isNight() ? 0.15 : 0.5) ? rand(90, 220) : 0;
  }
  function flyFrame() {
    if (!running) return;
    flies.forEach(function (f) {
      if (f.rest > 0) { f.rest--; }
      else {
        var dx = f.tx - f.x, dy = f.ty - f.y;
        var dist = Math.hypot(dx, dy);
        if (dist < 8) retarget(f);
        else {
          var night = isNight();
          var step = Math.min(f.speed * (night ? 1.5 : 1), dist);
          var jit = night ? 1.6 : 0.35; // moths flutter, dragonflies glide
          f.x += dx / dist * step + Math.sin(Date.now() / (night ? 90 : 260) + f.speed * 7) * jit;
          f.y += dy / dist * step + Math.cos(Date.now() / (night ? 110 : 300) + f.speed * 5) * jit;
          var target = Math.atan2(dy, dx) * 180 / Math.PI;
          var diff = ((target - f.ang + 540) % 360) - 180;
          f.ang += diff * 0.05;
        }
      }
      f.node.style.transform = "translate3d(" + f.x.toFixed(1) + "px," + f.y.toFixed(1) + "px,0) rotate(" + (f.ang + 90).toFixed(1) + "deg)";
    });
    requestAnimationFrame(flyFrame);
  }
  if (flyers) {
    var n = window.innerWidth < 700 ? 1 : 3;
    for (var k = 0; k < n; k++) addFly();
    requestAnimationFrame(flyFrame);
  }

  /* ---------- pause everything when the tab is hidden ---------- */
  document.addEventListener("visibilitychange", function () {
    var was = running;
    running = !document.hidden;
    if (running && !was) { if (ctx) requestAnimationFrame(frame); if (flyers) requestAnimationFrame(flyFrame); }
  });
  calm.addEventListener && calm.addEventListener("change", function (e) {
    if (e.matches) { running = false; if (ctx) ctx.clearRect(0, 0, W, H); if (flyers) flyers.innerHTML = ""; }
  });
})();
