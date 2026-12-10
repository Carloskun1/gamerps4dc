/* DCM // NEXHEN — DARK DIMENSION
   Lógica de la portada: detecta el firmware, arma la ejecución y
   mantiene el campo de partículas a un coste mínimo (30 fps, ≤64 puntos). */

(function () {
  "use strict";

  var CHAIN = {
    "14.00": { patch: "1400.bin" },
    "14.02": { patch: "1402.bin" }
  };

  var PAYLOADS = {
    nexhen: "nexhen.bin",
    goldhen: "goldhen_2.4b18.14.bin"
  };

  var root = document.documentElement;
  var fw = detect();
  var key = fw && CHAIN[fw] ? fw : null;

  /* ---------- detección ---------- */

  function detect() {
    var ua = navigator.userAgent || "";
    var m = ua.match(/PlayStation\s*4[\/ ](\d+)\.(\d+)/i);
    if (m) return m[1] + "." + m[2];
    m = ua.match(/PlayStation\s*5[\/ ](\d+)\.(\d+)/i);
    if (m) return "PS5-" + m[1] + "." + m[2];
    return null;
  }

  function text(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function paint() {
    root.setAttribute("data-fw", key ? key : "none");

    if (!fw) {
      text("sysFw", "Sin consola detectada");
      text("rowFw", "—");
      text("rowState", "solo PS4");
      text("rowPatch", "—");
      text("rowPayload", "—");
      hint("Abre este host en el navegador de la PS4. Este build solo ataca 14.00 y 14.02.", true);
      return;
    }

    text("sysFw", "FW " + fw + (key ? " · listo" : " · no soportado"));
    text("rowFw", fw);

    if (!key) {
      text("rowState", "no soportado");
      text("rowPatch", "—");
      text("rowPayload", "—");
      hint("El firmware " + fw + " no tiene etapa de kernel en este build: no se ejecutará nada.", true);
      return;
    }

    text("rowState", "en espera");
    text("rowPatch", CHAIN[key].patch);
    text("rowPayload", "nexhen.bin / goldhen");
    text("patchName", CHAIN[key].patch);
    hint("Firmware " + fw + " detectado. Elige qué ejecutar.", false);

    var tiles = document.querySelectorAll(".tile");
    for (var i = 0; i < tiles.length; i++) {
      var t = tiles[i];
      if (t.getAttribute("data-fwkey") === key) {
        t.className = t.className.replace(/\s*on\b/, "") + " on";
      }
    }
  }

  function hint(msg, warn) {
    var el = document.getElementById("hint");
    if (!el) return;
    el.textContent = msg;
    el.className = warn ? "hint warn" : "hint";
  }

  /* ---------- acciones ---------- */

  function run(mode) {
    if (!fw) {
      hint("Sin PS4 detectada: abre esta página desde la consola.", true);
      return;
    }
    if (!key) {
      hint("FW " + fw + " sin etapa de kernel en este build.", true);
      return;
    }
    var payload = PAYLOADS[mode] || PAYLOADS.goldhen;
    location.href = "host.html?afterglow=1&mode=" + mode +
      "&payload=" + encodeURIComponent(payload);
  }

  function wire(id, fn) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("click", function (e) {
      if (e && e.preventDefault) e.preventDefault();
      fn();
    }, false);
  }

  wire("runNexhen", function () { run("nexhen"); });
  wire("runGoldhen", function () { run("goldhen"); });
  wire("installCache", function () { location.href = "cache.html"; });

  /* ---------- efectos ---------- */

  var FX_KEY = "dcm.fx";
  var reduced = false;
  try {
    reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}
  var fxOn = true;
  try {
    fxOn = localStorage.getItem(FX_KEY) !== "off";
  } catch (e) {}
  if (reduced) fxOn = false;

  var toggle = document.getElementById("fxToggle");
  if (toggle) {
    toggle.textContent = fxOn ? "Efectos: on" : "Efectos: off";
    toggle.addEventListener("click", function () {
      fxOn = !fxOn;
      try { localStorage.setItem(FX_KEY, fxOn ? "on" : "off"); } catch (e) {}
      toggle.textContent = fxOn ? "Efectos: on" : "Efectos: off";
      root.className = fxOn ? "dcm" : "dcm fx-off";
      if (fxOn) start(); else stop();
    }, false);
  }
  root.className = fxOn ? "dcm" : "dcm fx-off";

  /* Campo de partículas con profundidad. Se pausa al ocultar la página y
     nunca pasa de 64 puntos para no cargar la GPU de la consola. */
  var canvas = document.getElementById("dimension");
  var ctx = null;
  var pts = [];
  var raf = null;
  var running = false;
  var last = 0;
  var w = 0, h = 0;
  var DPR = 1;

  function setup() {
    if (!canvas || !canvas.getContext) return false;
    ctx = canvas.getContext("2d");
    return !!ctx;
  }

  function resize() {
    if (!ctx) return;
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * DPR);
    canvas.height = Math.floor(h * DPR);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    seed();
  }

  function seed() {
    var count = Math.floor((w * h) / 26000);
    if (count > 64) count = 64;
    if (count < 18) count = 18;
    pts = [];
    for (var i = 0; i < count; i++) {
      pts.push({
        x: Math.random() * w,
        y: Math.random() * h,
        z: 0.3 + Math.random() * 0.7,
        r: 0.4 + Math.random() * 1.4,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.06 - Math.random() * 0.18,
        hue: Math.random() < 0.22 ? "63,227,214" : (Math.random() < 0.5 ? "110,160,255" : "180,120,255")
      });
    }
  }

  function frame(t) {
    if (!running) return;
    raf = window.requestAnimationFrame(frame);
    if (t - last < 33) return;
    last = t;

    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -8) { p.y = h + 8; p.x = Math.random() * w; }
      if (p.x < -8) p.x = w + 8;
      if (p.x > w + 8) p.x = -8;
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + p.hue + "," + (0.10 + p.z * 0.42).toFixed(3) + ")";
      ctx.arc(p.x, p.y, p.r * p.z, 0, 6.2832, false);
      ctx.fill();
    }
  }

  function start() {
    if (!ctx || running) return;
    running = true;
    resize();
    raf = window.requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = null;
    if (ctx) ctx.clearRect(0, 0, w, h);
  }

  if (fxOn && setup()) {
    start();
    window.addEventListener("resize", function () {
      if (running) resize();
    }, false);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else if (fxOn) start();
    }, false);
  }

  paint();
})();
