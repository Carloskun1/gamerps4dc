/* DCM // NEXHEN — DARK DIMENSION
   Lógica de la portada: detecta el firmware y arma la ejecución.
   El fondo es estático: sin canvas, sin bucle de dibujo, sin animaciones. */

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

  paint();
})();
