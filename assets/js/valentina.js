/* ===== Valentina · pantalla de entrada (bola de espejos) ===== */
(function () {
  "use strict";

  var root = document.getElementById("valentina-intro");
  if (!root) return;

  // A qué página ir al tocar la bola: se cambia en el HTML (data-destino)
  var DESTINO = root.getAttribute("data-destino") || "invitacion.html";

  var luces  = root.querySelector(".vi-luces");
  var canvas = root.querySelector(".vi-lienzo");
  var zoom   = root.querySelector(".vi-zoom");
  var boton  = root.querySelector(".vi-boton");
  var flash  = root.querySelector(".vi-flash");
  var ctx    = canvas.getContext("2d");

  /* ---------- Mostrar el título cuando la tipografía esté lista ---------- */
  function lista() { root.classList.add("vi-lista"); }
  if (document.fonts && document.fonts.load && window.Promise) {
    var cargas = [
      document.fonts.load('64px "AlexBrushLocal"'),
      document.fonts.load('64px "Alex Brush"')
    ].map(function (p) { return p.catch(function () {}); });
    Promise.race([
      Promise.all(cargas),
      new Promise(function (r) { setTimeout(r, 2500); })
    ]).then(lista);
  } else {
    lista();
  }

  /* ---------- Reflejos de luz de fondo ---------- */
  for (var i = 0; i < 16; i++) {
    var d = document.createElement("div");
    var t = 30 + Math.random() * 90;
    d.className = "vi-luz";
    d.style.cssText =
      "width:" + t + "px;height:" + t + "px;" +
      "left:" + Math.random() * 100 + "%;top:" + Math.random() * 100 + "%;" +
      "--dx:" + (Math.random() - .5) * 160 + "px;--dy:" + (Math.random() - .5) * 160 + "px;" +
      "--dur:" + (5 + Math.random() * 6) + "s;--tit:" + (1.5 + Math.random() * 3) + "s;" +
      "animation-delay:" + (-Math.random() * 6) + "s";
    luces.appendChild(d);
  }

  /* ---------- Bola de espejos dibujada en canvas ---------- */
  var W = canvas.width, CX = W / 2, CY = W / 2, R = W / 2 - 6;
  var K = W / 640;                 // escala de líneas y destellos
  var BANDAS = 20;                 // filas de espejitos
  var POR_ECUADOR = 40;            // espejitos en el ecuador
  var INCLINACION = 0.38;          // inclinación del eje
  var L = norm([-0.5, 0.6, 0.65]); // dirección de la luz

  function norm(v) { var m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; }
  function hash(i, j) { var s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }

  function punto(lat, lon, giro) {
    var l = lon + giro;
    var x = Math.cos(lat) * Math.sin(l);
    var y = Math.sin(lat);
    var z = Math.cos(lat) * Math.cos(l);
    var c = Math.cos(INCLINACION), s = Math.sin(INCLINACION);
    var y2 = y * c - z * s, z2 = y * s + z * c;
    return { x: x, y: y2, z: z2, sx: CX + R * x, sy: CY - R * y2 };
  }

  var giro = 0, velocidad = 0.45, velocidadMeta = 0.45, ultimo = performance.now();

  function dibujar(ahora) {
    var dt = Math.min(0.05, (ahora - ultimo) / 1000);
    ultimo = ahora;
    velocidad += (velocidadMeta - velocidad) * Math.min(1, dt * 4);
    giro += velocidad * dt;
    var t = ahora / 1000;

    ctx.clearRect(0, 0, W, W);

    // base oscura de la esfera
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = "#1b1b24"; ctx.fill();

    var destellos = [];
    var dlat = Math.PI / BANDAS;

    for (var i = 0; i < BANDAS; i++) {
      var lat0 = -Math.PI / 2 + i * dlat, lat1 = lat0 + dlat;
      var latC = (lat0 + lat1) / 2;
      var n = Math.max(5, Math.round(POR_ECUADOR * Math.cos(latC)));
      var dlon = (Math.PI * 2) / n;

      for (var j = 0; j < n; j++) {
        var lon0 = j * dlon, lon1 = lon0 + dlon, lonC = lon0 + dlon / 2;
        var c = punto(latC, lonC, giro);
        if (c.z < 0.03) continue;                                   // cara de atrás

        var h = hash(i, j);
        var b = 0.5 + 0.5 * Math.sin(t * 2.2 + h * 40);             // cada espejo refleja distinto
        var d = Math.max(0, c.x * L[0] + c.y * L[1] + c.z * L[2]);
        var v = 35 + 220 * (0.3 * d + 0.7 * b * (0.35 + 0.65 * c.z));
        v = Math.max(20, Math.min(255, v));

        var p = [
          punto(lat0, lon0, giro), punto(lat0, lon1, giro),
          punto(lat1, lon1, giro), punto(lat1, lon0, giro)
        ];
        ctx.beginPath();
        ctx.moveTo(p[0].sx, p[0].sy);
        for (var k = 1; k < 4; k++) ctx.lineTo(p[k].sx, p[k].sy);
        ctx.closePath();
        ctx.fillStyle = "rgb(" + (v | 0) + "," + (v | 0) + "," + (Math.min(255, v + 14) | 0) + ")";
        ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,.55)";
        ctx.lineWidth = K;
        ctx.stroke();

        if (b > 0.96 && c.z > 0.25) destellos.push({ x: c.sx, y: c.sy, f: (b - 0.96) / 0.04 });
      }
    }

    // sombreado de esfera + brillo principal
    var sombra = ctx.createRadialGradient(CX - R * .25, CY - R * .3, R * .2, CX, CY, R);
    sombra.addColorStop(0, "rgba(0,0,0,0)");
    sombra.addColorStop(.7, "rgba(0,0,0,.18)");
    sombra.addColorStop(1, "rgba(0,0,0,.75)");
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = sombra; ctx.fill();

    var brillo = ctx.createRadialGradient(CX - R * .38, CY - R * .42, 0, CX - R * .38, CY - R * .42, R * .35);
    brillo.addColorStop(0, "rgba(255,255,255,.75)");
    brillo.addColorStop(1, "rgba(255,255,255,0)");
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fillStyle = brillo; ctx.fill();

    // destellos en forma de estrella
    ctx.save();
    ctx.shadowColor = "#fff"; ctx.shadowBlur = 14 * K;
    ctx.strokeStyle = "#fff"; ctx.lineCap = "round";
    for (var s = 0; s < destellos.length; s++) {
      var e = destellos[s], r = (8 + 22 * e.f) * K;
      ctx.lineWidth = 2 * K;
      ctx.beginPath();
      ctx.moveTo(e.x - r, e.y); ctx.lineTo(e.x + r, e.y);
      ctx.moveTo(e.x, e.y - r); ctx.lineTo(e.x, e.y + r);
      ctx.stroke();
      ctx.lineWidth = K;
      ctx.beginPath();
      ctx.moveTo(e.x - r * .5, e.y - r * .5); ctx.lineTo(e.x + r * .5, e.y + r * .5);
      ctx.moveTo(e.x - r * .5, e.y + r * .5); ctx.lineTo(e.x + r * .5, e.y - r * .5);
      ctx.stroke();
    }
    ctx.restore();

    requestAnimationFrame(dibujar);
  }
  requestAnimationFrame(dibujar);

  /* ---------- Tocar la bola: entrar ---------- */
  var entro = false;

  boton.addEventListener("click", function () {
    if (entro) return;
    entro = true;
    velocidadMeta = 7;                                       // gira rapidísimo
    root.classList.add("vi-saliendo");
    zoom.classList.add("vi-entrando");                       // nos metemos en la bola
    setTimeout(function () { flash.classList.add("vi-ver"); }, 1100);
    setTimeout(function () { window.location.href = DESTINO; }, 1600);
  });

  // Si vuelven con el botón "atrás", dejamos todo como al principio
  window.addEventListener("pageshow", function (ev) {
    if (!ev.persisted) return;
    entro = false;
    velocidadMeta = 0.45;
    root.classList.remove("vi-saliendo");
    zoom.classList.remove("vi-entrando");
    flash.classList.remove("vi-ver");
  });
})();
