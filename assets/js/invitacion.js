/* ===== Invitación · Valentina ===== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     ✏️  DATOS DEL EVENTO (lo único que hay que tocar)
     ------------------------------------------------------------------ */
  var CONFIG = {
    nombre: "Valentina",
    fecha: "2027-01-09T21:30:00-03:00",          // fecha y hora del evento (hora de Argentina)
    limiteConfirmar: "2026-12-07T23:59:59-03:00", // último momento para confirmar (7/12)
    whatsapp: "5493385597245",                    // 54 9 + característica + número, sin 0 ni 15
    mapa: "https://www.google.com/maps/search/?api=1&query=Centro+Empleados+de+Comercio+Laboulaye"
  };

  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  var DOW = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];

  var root = document.documentElement;
  var reducir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ponerTexto(id, t) { var e = $(id); if (e) e.textContent = t; }
  function waLink(texto) { return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(texto); }
  function hash(i, j) { var s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }

  /* ---------- Fecha del evento (se lee del texto para no depender del huso horario) ---------- */
  var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(CONFIG.fecha);
  var anio = +m[1], mes = +m[2], dia = +m[3], hora = m[4], min = m[5];
  var diaSemana = new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay();
  var textoFecha = DIAS[diaSemana] + " " + dia + " de " + MESES[mes - 1] + " de " + anio;

  ponerTexto("hero-fecha", textoFecha);
  ponerTexto("f-sem", DIAS[diaSemana]);
  ponerTexto("f-dia", String(dia));
  ponerTexto("f-mes", MESES[mes - 1] + " de " + anio);
  ponerTexto("f-hora", hora + ":" + min);
  ponerTexto("final-fecha", pad(dia) + " · " + pad(mes) + " · " + anio);

  /* ---------- Enlaces de WhatsApp y mapa ---------- */
  var bMapa = $("btn-mapa"); if (bMapa) bMapa.href = CONFIG.mapa;
  var bConf = $("btn-confirmar");
  if (bConf) bConf.href = waLink("Hola! Quiero confirmar mi asistencia a los 15 de " + CONFIG.nombre + " 🎉. Mi nombre es: ");
  var tel = $("tel"); if (tel) tel.href = "tel:+" + CONFIG.whatsapp;

  /* ---------- Calendario con la fecha marcada ---------- */
  (function () {
    var cont = $("calendario");
    ponerTexto("cal-titulo", MESES[mes - 1].charAt(0).toUpperCase() + MESES[mes - 1].slice(1) + " " + anio);
    var html = "";
    DOW.forEach(function (d) { html += '<div class="inv-cal-dow" role="columnheader">' + d + "</div>"; });
    var primero = (new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay() + 6) % 7;   // semana desde el lunes
    var total = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
    for (var i = 0; i < primero; i++) html += '<div class="inv-cal-dia inv-cal-dia--vacio" aria-hidden="true"></div>';
    for (var d = 1; d <= total; d++) {
      if (d === dia) html += '<div class="inv-cal-dia inv-cal-dia--marca" role="gridcell" aria-label="' + textoFecha + '" aria-current="date">' + d + "</div>";
      else html += '<div class="inv-cal-dia" role="gridcell">' + d + "</div>";
    }
    cont.innerHTML = html;
  })();

  /* ---------- Cuenta regresiva ---------- */
  (function () {
    var meta = new Date(CONFIG.fecha).getTime();
    function tick() {
      var ms = meta - Date.now();
      if (ms <= 0) {
        ["cd-d", "cd-h", "cd-m", "cd-s"].forEach(function (id) { ponerTexto(id, "00"); });
        var fin = $("cd-fin"); if (fin) fin.hidden = false;
        return false;
      }
      var s = Math.floor(ms / 1000);
      ponerTexto("cd-d", pad(Math.floor(s / 86400)));
      ponerTexto("cd-h", pad(Math.floor((s % 86400) / 3600)));
      ponerTexto("cd-m", pad(Math.floor((s % 3600) / 60)));
      ponerTexto("cd-s", pad(s % 60));
      return true;
    }
    if (tick()) {
      var t = setInterval(function () { if (!tick()) clearInterval(t); }, 1000);
    }
  })();

  /* ---------- Tiempo para confirmar ---------- */
  (function () {
    var e = $("plazo"); if (!e) return;
    var ms = new Date(CONFIG.limiteConfirmar).getTime() - Date.now();
    var f = /^(\d{4})-(\d{2})-(\d{2})/.exec(CONFIG.limiteConfirmar);
    var txt = (+f[3]) + " de " + MESES[+f[2] - 1];
    if (ms <= 0) { e.textContent = "El plazo para confirmar finalizó"; return; }
    var dias = Math.floor(ms / 86400000);
    var quedan = dias >= 2 ? "Quedan " + dias + " días." : (dias === 1 ? "Queda 1 día." : "¡Último día!");
    e.innerHTML = quedan + " Confirmá hasta el <strong>" + txt + "</strong>";
  })();

  /* ---------- Recomendar canción (se envía por WhatsApp) ---------- */
  (function () {
    var form = $("form-cancion"), input = $("cancion"), err = $("cancion-error");
    if (!form) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var c = input.value.replace(/\s+/g, " ").trim();
      if (!c) { err.textContent = "Escribí la canción y el artista 🎶"; input.focus(); return; }
      err.textContent = "";
      var url = waLink("Hola " + CONFIG.nombre + "! Te recomiendo esta canción para tu fiesta: " + c + " 🎶");
      var w = window.open(url, "_blank", "noopener");
      if (!w) window.location.href = url;
    });
    input.addEventListener("input", function () { err.textContent = ""; });
  })();

  /* ---------- Tipografía lista → mostrar los textos script ---------- */
  (function () {
    function lista() { root.classList.add("inv-fuente"); }
    if (document.fonts && document.fonts.load && window.Promise) {
      var cargas = [document.fonts.load('64px "AlexBrushLocal"'), document.fonts.load('64px "Alex Brush"')]
        .map(function (p) { return p.catch(function () {}); });
      Promise.race([Promise.all(cargas), new Promise(function (r) { setTimeout(r, 2500); })]).then(lista);
    } else { lista(); }
  })();

  /* ---------- Aparecer al hacer scroll ---------- */
  (function () {
    var els = document.querySelectorAll(".inv-rev");
    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < els.length; i++) els[i].classList.add("inv-in");
      return;
    }
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("inv-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  })();

  /* ---------- Chispas dentro del escenario oscuro ---------- */
  (function () {
    var esc = document.querySelector(".inv-escenario");
    if (!esc) return;
    for (var i = 0; i < 12; i++) {
      var w = document.createElement("div"), s = document.createElement("i");
      w.className = "inv-chispa";
      s.style.cssText = "--t:" + (7 + Math.random() * 13) + "px;--dur:" + (2 + Math.random() * 3) + "s;--del:" + (-Math.random() * 4) + "s";
      w.style.left = (3 + Math.random() * 94) + "%";
      w.style.top = (3 + Math.random() * 94) + "%";
      w.appendChild(s); esc.insertBefore(w, esc.firstChild);
    }
  })();

  /* ---------- Franja de espejitos (mosaico) ---------- */
  (function () {
    var cv = document.querySelector(".inv-franja canvas");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    function pintar() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var w = cv.clientWidth || window.innerWidth, h = cv.clientHeight || 30;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var T = 15, cols = Math.ceil(w / T), filas = Math.ceil(h / T);
      for (var f = 0; f < filas; f++) {
        for (var c = 0; c < cols; c++) {
          var v = 70 + hash(c, f + 7) * 170;
          var g = ctx.createLinearGradient(0, f * T, 0, (f + 1) * T);
          g.addColorStop(0, "rgb(" + Math.min(255, v + 30) + "," + Math.min(255, v + 30) + "," + Math.min(255, v + 38) + ")");
          g.addColorStop(1, "rgb(" + (v * 0.7 | 0) + "," + (v * 0.7 | 0) + "," + (v * 0.78 | 0) + ")");
          ctx.fillStyle = g; ctx.fillRect(c * T, f * T, T, T);
        }
      }
      ctx.strokeStyle = "rgba(15,16,22,.7)"; ctx.lineWidth = 1; ctx.beginPath();
      for (var x = 0; x <= w; x += T) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, h); }
      for (var y = 0; y <= h; y += T) { ctx.moveTo(0, y + .5); ctx.lineTo(w, y + .5); }
      ctx.stroke();
    }
    pintar();
    var tmr; window.addEventListener("resize", function () { clearTimeout(tmr); tmr = setTimeout(pintar, 150); });
  })();

  /* ---------- Destellos de fondo + brillo en las tarjetas (siguen al scroll) ---------- */
  (function () {
    var cont = $("estrellas");
    var estrellas = [];
    var H = window.innerHeight;
    var cantidad = window.innerWidth < 600 ? 14 : 26;
    for (var i = 0; i < cantidad; i++) {
      var w = document.createElement("div"), s = document.createElement("i");
      var t = 8 + Math.random() * 16;
      w.className = "inv-est";
      s.style.cssText = "--t:" + t + "px;--dur:" + (2 + Math.random() * 3) + "s;--del:" + (-Math.random() * 4) + "s";
      w.style.left = Math.random() * 100 + "%";
      w.appendChild(s); cont.appendChild(w);
      estrellas.push({ el: w, y0: Math.random() * H, f: 0.12 + Math.random() * 0.8 });
    }

    var brillos = document.querySelectorAll(".inv-card, .inv-escenario, .inv-spot-in, .inv-franja");
    var pendiente = false;

    function actualizar() {
      pendiente = false;
      var sy = window.pageYOffset || root.scrollTop || 0;
      root.style.setProperty("--sy", sy);
      if (reducir) return;

      for (var i = 0; i < estrellas.length; i++) {
        var e = estrellas[i];
        var y = (((e.y0 - sy * e.f) % H) + H) % H;
        e.el.style.transform = "translate3d(0," + y.toFixed(1) + "px,0)";
      }
      for (var k = 0; k < brillos.length; k++) {
        var r = brillos[k].getBoundingClientRect();
        if (r.bottom < 0 || r.top > H) continue;
        var p = (r.top + r.height / 2) / H;                         // 0 = arriba, 1 = abajo
        var pos = ((0.5 - p) * 1.5 + 0.5) * 100;                    // posición del brillo
        brillos[k].style.setProperty("--g", pos.toFixed(1) + "%");
      }
    }
    function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(actualizar); } }

    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", function () { H = window.innerHeight; pedir(); });
    actualizar();
  })();

  /* ---------- Bolas de espejos (canvas) ---------- */
  var INCLINACION = 0.38;
  var LUZ = (function () { var v = [-0.5, 0.6, 0.65], n = Math.hypot(v[0], v[1], v[2]); return [v[0] / n, v[1] / n, v[2] / n]; })();

  function crearBola(canvas, vel) {
    var ctx = canvas.getContext("2d");
    var W = canvas.width, CX = W / 2, CY = W / 2, R = W / 2 - 4, K = W / 640;
    var chica = W <= 360;                                  // las bolas chicas llevan menos espejitos (más livianas)
    var BANDAS = chica ? 12 : 20, POR_ECUADOR = chica ? 26 : 40;
    var dir = vel < 0 ? -1 : 1, base = Math.abs(vel);
    var b = { visible: true, giro: Math.random() * 6, vel: base, ultimo: 0 };

    function punto(lat, lon) {
      var l = lon + b.giro;
      var x = Math.cos(lat) * Math.sin(l), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(l);
      var c = Math.cos(INCLINACION), s = Math.sin(INCLINACION);
      var y2 = y * c - z * s, z2 = y * s + z * c;
      return { x: x, y: y2, z: z2, sx: CX + R * x, sy: CY - R * y2 };
    }

    b.dibujar = function (ahora) {
      var dt = b.ultimo ? Math.min(0.05, (ahora - b.ultimo) / 1000) : 0.016;
      b.ultimo = ahora;
      b.vel += (base - b.vel) * Math.min(1, dt * 1.6);
      b.giro += dir * b.vel * dt;
      var t = ahora / 1000;

      ctx.clearRect(0, 0, W, W);
      ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fillStyle = "#1b1b24"; ctx.fill();

      var destellos = [], dlat = Math.PI / BANDAS;
      for (var i = 0; i < BANDAS; i++) {
        var lat0 = -Math.PI / 2 + i * dlat, lat1 = lat0 + dlat, latC = (lat0 + lat1) / 2;
        var n = Math.max(5, Math.round(POR_ECUADOR * Math.cos(latC))), dlon = (Math.PI * 2) / n;
        for (var j = 0; j < n; j++) {
          var lon0 = j * dlon, lon1 = lon0 + dlon, c = punto(latC, lon0 + dlon / 2);
          if (c.z < 0.03) continue;
          var bri = 0.5 + 0.5 * Math.sin(t * 2.2 + hash(i, j) * 40);
          var d = Math.max(0, c.x * LUZ[0] + c.y * LUZ[1] + c.z * LUZ[2]);
          var v = Math.max(20, Math.min(255, 35 + 220 * (0.3 * d + 0.7 * bri * (0.35 + 0.65 * c.z))));
          var p = [punto(lat0, lon0), punto(lat0, lon1), punto(lat1, lon1), punto(lat1, lon0)];
          ctx.beginPath(); ctx.moveTo(p[0].sx, p[0].sy);
          for (var k = 1; k < 4; k++) ctx.lineTo(p[k].sx, p[k].sy);
          ctx.closePath();
          ctx.fillStyle = "rgb(" + (v | 0) + "," + (v | 0) + "," + (Math.min(255, v + 14) | 0) + ")";
          ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = Math.max(1, K); ctx.stroke();
          if (bri > 0.96 && c.z > 0.25) destellos.push({ x: c.sx, y: c.sy, f: (bri - 0.96) / 0.04 });
        }
      }

      var sombra = ctx.createRadialGradient(CX - R * .25, CY - R * .3, R * .2, CX, CY, R);
      sombra.addColorStop(0, "rgba(0,0,0,0)"); sombra.addColorStop(.7, "rgba(0,0,0,.18)"); sombra.addColorStop(1, "rgba(0,0,0,.75)");
      ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fillStyle = sombra; ctx.fill();
      var brillo = ctx.createRadialGradient(CX - R * .38, CY - R * .42, 0, CX - R * .38, CY - R * .42, R * .35);
      brillo.addColorStop(0, "rgba(255,255,255,.75)"); brillo.addColorStop(1, "rgba(255,255,255,0)");
      ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fillStyle = brillo; ctx.fill();

      var kk = chica ? Math.max(K, 1.1) : K;                 // destellos legibles también en las bolas chicas
      ctx.save(); ctx.shadowColor = "#fff"; ctx.shadowBlur = 14 * kk; ctx.strokeStyle = "#fff"; ctx.lineCap = "round";
      for (var s = 0; s < destellos.length; s++) {
        var e = destellos[s], r = (8 + 22 * e.f) * kk;
        ctx.lineWidth = 2 * kk; ctx.beginPath();
        ctx.moveTo(e.x - r, e.y); ctx.lineTo(e.x + r, e.y); ctx.moveTo(e.x, e.y - r); ctx.lineTo(e.x, e.y + r); ctx.stroke();
        ctx.lineWidth = kk; ctx.beginPath();
        ctx.moveTo(e.x - r * .5, e.y - r * .5); ctx.lineTo(e.x + r * .5, e.y + r * .5);
        ctx.moveTo(e.x - r * .5, e.y + r * .5); ctx.lineTo(e.x + r * .5, e.y - r * .5); ctx.stroke();
      }
      ctx.restore();
    };

    canvas.addEventListener("click", function () { b.vel = 6; });   // tocar una bola la hace girar rápido
    return b;
  }

  var canvases = document.querySelectorAll("canvas[data-bola]");
  var bolas = [];
  for (var c = 0; c < canvases.length; c++) {
    var v0 = parseFloat(canvases[c].getAttribute("data-vel"));
    bolas.push(crearBola(canvases[c], isNaN(v0) ? 0.45 : v0));
  }

  if (reducir) {
    bolas.forEach(function (b) { b.dibujar(1000); });
  } else {
    if ("IntersectionObserver" in window) {
      var vis = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          for (var i = 0; i < bolas.length; i++) if (canvases[i] === e.target) { bolas[i].visible = e.isIntersecting; bolas[i].ultimo = 0; }
        });
      });
      for (var q = 0; q < canvases.length; q++) vis.observe(canvases[q]);
    }
    (function bucle(ahora) {
      for (var i = 0; i < bolas.length; i++) if (bolas[i].visible) bolas[i].dibujar(ahora);
      requestAnimationFrame(bucle);
    })(performance.now());
  }
})();
