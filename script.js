(function () {
  "use strict";

  var DAYS = window.ADVENT_DAYS || [];
  var byDay = {};
  DAYS.forEach(function (d) { byDay[d.day] = d; });

  // ---------- settings ----------
  var params = new URLSearchParams(window.location.search);
  var PREVIEW = params.get("preview") === "true";
  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  function reduceMotion() { return reduceMotionQuery.matches; }

  var STORE_OPENED = "advent-for-mom:opened";
  var STORE_SNOW = "advent-for-mom:snow";

  // The drawer order on the house (mixed up like a real advent calendar).
  // "window" is the one decorative spot with a candle in it.
  var ORDER = [
    13, 4, 19, 8, 1, 16,
    10, 21, 6, "window", 15, 3,
    18, 11, 23, 2, 20, 7,
    5, 14, 9, 22, 12, 17
  ];

  // ---------- safe storage (never breaks the page) ----------
  function storeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storeSet(key, value) {
    if (PREVIEW) return; // preview mode never saves anything
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  var opened = {};
  if (!PREVIEW) {
    try {
      var saved = JSON.parse(storeGet(STORE_OPENED) || "[]");
      if (Array.isArray(saved)) saved.forEach(function (n) { opened[n] = true; });
    } catch (e) { /* ignore */ }
  }
  function rememberOpened(day) {
    opened[day] = true;
    storeSet(STORE_OPENED, JSON.stringify(Object.keys(opened).map(Number)));
  }

  // ---------- date logic (visitor's own device date) ----------
  function isUnlocked(day) {
    if (PREVIEW) return true;
    var now = new Date();
    var month = now.getMonth(); // 0 = January, 11 = December
    if (month === 11) return now.getDate() >= day;
    if (month === 0) return true; // the holidays linger into January
    return false;
  }

  // ---------- build the house ----------
  var drawersEl = document.getElementById("drawers");
  var slot24 = document.getElementById("drawer-24-slot");

  function makeDrawer(day) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "drawer " + (day % 2 ? "drawer--burgundy" : "drawer--green");
    btn.dataset.day = day;

    var front = document.createElement("span");
    front.className = "drawer__front";
    front.setAttribute("aria-hidden", "true");
    front.innerHTML =
      '<span class="drawer__plate"><span class="drawer__num">' + day + "</span></span>" +
      '<span class="drawer__knob"></span>';
    btn.appendChild(front);
    return btn;
  }

  function makeDrawer24() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "drawer drawer--24";
    btn.dataset.day = 24;
    btn.innerHTML =
      '<span class="drawer__front" aria-hidden="true">' +
        '<span class="drawer__knob drawer__knob--l"></span>' +
        '<span class="drawer__center">' +
          '<span class="drawer__plate"><span class="drawer__num">24</span></span>' +
          '<span class="drawer__sub">Christmas Eve</span>' +
        "</span>" +
        '<span class="drawer__knob drawer__knob--r"></span>' +
        '<span class="ribbon"></span>' +
        '<svg class="bow" viewBox="0 0 60 44" focusable="false">' +
          '<path d="M30 20 C20 6 4 4 5 16 C6 26 20 25 30 20 Z" fill="#C9A961" stroke="#8a6d34" stroke-width=".8"/>' +
          '<path d="M30 20 C40 6 56 4 55 16 C54 26 40 25 30 20 Z" fill="#C9A961" stroke="#8a6d34" stroke-width=".8"/>' +
          '<path d="M28 22 L20 42 L25 39 L27 43 Z M32 22 L40 42 L35 39 L33 43 Z" fill="#b8974f"/>' +
          '<ellipse cx="30" cy="20" rx="5" ry="4.5" fill="#d9bf7c" stroke="#8a6d34" stroke-width=".8"/>' +
        "</svg>" +
      "</span>";
    return btn;
  }

  function makeWindow() {
    var w = document.createElement("div");
    w.className = "window";
    w.setAttribute("role", "presentation");
    w.innerHTML = '<span class="window__frame"><span class="window__candle"></span></span><span class="window__sill"></span>';
    return w;
  }

  var drawerButtons = {};

  ORDER.forEach(function (item) {
    var cell = document.createElement("div");
    cell.setAttribute("role", "listitem");
    if (item === "window") {
      cell.setAttribute("role", "presentation");
      cell.appendChild(makeWindow());
    } else {
      var b = makeDrawer(item);
      drawerButtons[item] = b;
      cell.appendChild(b);
    }
    drawersEl.appendChild(cell);
  });

  var b24 = makeDrawer24();
  drawerButtons[24] = b24;
  slot24.appendChild(b24);

  function refreshDrawer(day) {
    var btn = drawerButtons[day];
    var unlocked = isUnlocked(day);
    var isOpen = !!opened[day];
    btn.classList.toggle("is-locked", !unlocked);
    btn.classList.toggle("is-open", isOpen && unlocked);
    var label = "December " + day + (day === 24 ? ", Christmas Eve" : "");
    if (!unlocked) label += ", not yet";
    else if (isOpen) label += ", opened";
    btn.setAttribute("aria-label", label);
  }

  Object.keys(drawerButtons).forEach(function (d) { refreshDrawer(Number(d)); });

  if (PREVIEW) document.getElementById("preview-badge").hidden = false;

  // ---------- toast ----------
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2800);
  }

  // ---------- modal ----------
  var modal = document.getElementById("modal");
  var card = modal.querySelector(".card");
  var cardDate = document.getElementById("card-date");
  var cardTitle = document.getElementById("card-title");
  var cardPoem = document.getElementById("card-poem");
  var cardAuthor = document.getElementById("card-author");
  var lastDrawer = null;
  var busy = false;

  function fillCard(day) {
    var d = byDay[day] || { title: "", poem: "", lang: "en", author: "" };
    var poem = String(d.poem || "").trim();
    cardDate.textContent = "December " + day;
    cardTitle.textContent = d.title || "";
    cardPoem.textContent = poem;
    var isKo = d.lang === "ko";
    cardPoem.classList.toggle("ko", isKo);
    cardPoem.setAttribute("lang", isKo ? "ko" : "en");
    // short lines = verse: keep the block centered but the lines left-aligned
    var lines = poem.split("\n").filter(function (l) { return l.trim(); });
    var longest = lines.reduce(function (m, l) { return Math.max(m, l.length); }, 0);
    cardPoem.classList.toggle("is-verse", lines.length > 1 && longest < 70);
    cardAuthor.textContent = d.author ? "— " + d.author : "";
    card.classList.toggle("is-letter", day === 24);
    card.scrollTop = 0;
  }

  function showModal() {
    modal.hidden = false;
    document.documentElement.classList.add("modal-open");
    // next frame so the fade-in transition runs
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { modal.classList.add("is-shown"); });
    });
  }

  function focusClose() {
    var closeBtn = modal.querySelector(".card__close");
    try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); }
  }

  function flyPaper(btn, done) {
    // A sheet of paper rises out of the drawer and unfolds into the card.
    modal.classList.add("is-flying");
    showModal();
    var from = btn.getBoundingClientRect();
    var to = card.getBoundingClientRect();
    var paper = document.createElement("div");
    paper.className = "paper-fly";
    paper.style.left = to.left + "px";
    paper.style.top = to.top + "px";
    paper.style.width = to.width + "px";
    paper.style.height = to.height + "px";
    document.body.appendChild(paper);

    var slipW = from.width * 0.64;
    var slipH = from.height * 0.26;
    var sx = slipW / to.width;
    var sy = slipH / to.height;
    var x0 = from.left + (from.width - slipW) / 2 - to.left;
    var y0 = from.top + from.height * 0.1 - to.top;
    var rise = Math.min(from.height * 0.9, 90);

    var anim = paper.animate([
      { transform: "translate(" + x0 + "px," + y0 + "px) scale(" + sx + "," + sy + ")", opacity: 0.6 },
      { transform: "translate(" + x0 + "px," + (y0 - rise) + "px) scale(" + sx + "," + sy * 1.3 + ")", opacity: 1, offset: 0.32 },
      { transform: "translate(0,0) scale(1,1)", opacity: 1 }
    ], { duration: 1150, easing: "cubic-bezier(.3,.6,.25,1)", fill: "forwards" });

    anim.onfinish = function () {
      modal.classList.remove("is-flying");
      // let the real card fade in on top, then remove the paper
      requestAnimationFrame(function () {
        paper.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: "forwards" })
          .onfinish = function () { paper.remove(); };
        done();
      });
    };
  }

  function openDay(day) {
    if (busy) return;
    var btn = drawerButtons[day];
    if (!isUnlocked(day)) {
      showToast("not yet ✨ come back on December " + day);
      if (!reduceMotion()) {
        btn.classList.remove("is-nudged");
        void btn.offsetWidth;
        btn.classList.add("is-nudged");
        setTimeout(function () { btn.classList.remove("is-nudged"); }, 650);
      }
      return;
    }

    lastDrawer = btn;
    fillCard(day);
    rememberOpened(day);

    if (reduceMotion() || typeof document.body.animate !== "function") {
      refreshDrawer(day);
      showModal();
      focusClose();
      return;
    }

    busy = true;
    btn.classList.add("is-pulling");
    setTimeout(function () {
      flyPaper(btn, function () {
        refreshDrawer(day);
        focusClose();
        busy = false;
      });
    }, 520);
  }

  function closeModal() {
    if (modal.hidden || busy) return;
    modal.classList.remove("is-shown");
    document.documentElement.classList.remove("modal-open");
    var wait = reduceMotion() ? 0 : 450;
    setTimeout(function () {
      modal.hidden = true;
      if (lastDrawer) {
        lastDrawer.classList.remove("is-pulling");
        try { lastDrawer.focus({ preventScroll: true }); } catch (e) { lastDrawer.focus(); }
      }
    }, wait);
  }

  document.addEventListener("click", function (e) {
    var drawer = e.target.closest(".drawer");
    if (drawer) { openDay(Number(drawer.dataset.day)); return; }
    if (e.target.closest("[data-close]")) closeModal();
  });

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape" || e.key === "Esc") { closeModal(); return; }
    if (e.key === "Tab") {
      // keep focus inside the card
      var closeBtn = modal.querySelector(".card__close");
      e.preventDefault();
      closeBtn.focus();
    }
  });

  // ---------- snowfall ----------
  var canvas = document.getElementById("snow");
  var ctx = canvas.getContext && canvas.getContext("2d");
  var toggle = document.getElementById("snow-toggle");
  var toggleLabel = toggle.querySelector(".snow-toggle__label");
  var flakes = [];
  var running = false;
  var rafId = null;
  var W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    if (ctx) ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var target = Math.round(Math.min(34, Math.max(14, W / 42)));
    while (flakes.length < target) flakes.push(newFlake(true));
    flakes.length = target;
  }

  function newFlake(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      r: 0.8 + Math.random() * 2.2,
      vy: 0.18 + Math.random() * 0.38,
      sway: 0.25 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      a: 0.35 + Math.random() * 0.45
    };
  }

  var last = 0;
  function tick(t) {
    if (!running) return;
    var dt = last ? Math.min((t - last) / 16.67, 3) : 1;
    last = t;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.phase += 0.008 * dt;
      f.y += f.vy * dt;
      f.x += Math.sin(f.phase) * f.sway * 0.3 * dt;
      if (f.y > H + 10) { flakes[i] = newFlake(false); continue; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245,237,224," + f.a + ")";
      ctx.fill();
    }
    rafId = requestAnimationFrame(tick);
  }

  function setSnow(on, save) {
    if (!ctx) on = false;
    running = on;
    toggle.setAttribute("aria-pressed", on ? "true" : "false");
    toggle.setAttribute("aria-label", on ? "Snow is on. Turn snow off" : "Snow is off. Turn snow on");
    toggleLabel.textContent = on ? "snow on" : "snow off";
    if (save) storeSet(STORE_SNOW, on ? "on" : "off");
    cancelAnimationFrame(rafId);
    if (on) {
      canvas.style.display = "";
      last = 0;
      rafId = requestAnimationFrame(tick);
    } else {
      if (ctx) ctx.clearRect(0, 0, W, H);
      canvas.style.display = "none";
    }
  }

  resize();
  window.addEventListener("resize", resize);

  var snowPref = storeGet(STORE_SNOW);
  var snowOn = snowPref ? snowPref === "on" : !reduceMotion();
  setSnow(snowOn, false);

  toggle.addEventListener("click", function () { setSnow(!running, true); });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { cancelAnimationFrame(rafId); }
    else if (running) { last = 0; rafId = requestAnimationFrame(tick); }
  });

  if (reduceMotionQuery.addEventListener) {
    reduceMotionQuery.addEventListener("change", function () {
      if (reduceMotion()) setSnow(false, false);
    });
  }
})();
