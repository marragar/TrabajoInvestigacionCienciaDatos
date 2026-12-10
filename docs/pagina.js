// Solo totales por grupo, tomados de la memoria del trabajo. Ningún dato personal.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var NS = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function el(tag, parent, text, cls) {
    var e = document.createElement(tag);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }
  var dec = function (v, d) { return v.toLocaleString("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var num = function (v) { return v.toLocaleString("es-ES", { useGrouping: "always" }); };

  // --- Globo de datos ---
  var globo = $("globo");
  function mostrar(x, y, fill) {
    globo.textContent = "";
    fill(globo);
    globo.hidden = false;
    var r = globo.getBoundingClientRect();
    globo.style.left = Math.max(8, Math.min(x + 14, innerWidth - r.width - 8)) + "px";
    globo.style.top = Math.max(8, y - r.height - 12) + "px";
  }
  function ocultar() { globo.hidden = true; }
  addEventListener("scroll", ocultar, { passive: true });

  // --- Portada: 100 líneas ordenadas por nota; entran 27 ---
  (function () {
    var s = 7, rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    var H = 5.4, W = 400, g = svg("svg", { viewBox: "0 0 " + W + " " + (100 * H + 22) }, $("listado"));
    for (var i = 0; i < 100; i++) {
      var dentro = i < 27, y = i * H + (dentro ? 0 : 22), color = dentro ? "#12372f" : "#a9c0b3";
      if (Math.floor(i / 3) % 2 === 0) svg("rect", { x: 0, y: y - 0.8, width: W, height: H, fill: "#e3efe0" }, g);
      var a = 44 + rnd() * 50;
      svg("rect", { x: 4, y: y, width: a, height: 3, fill: color }, g);
      svg("rect", { x: 4 + a + 5, y: y, width: 24 + rnd() * 30, height: 3, fill: color }, g);
      svg("rect", { x: 165, y: y, width: 70 + rnd() * 125, height: 3, fill: color }, g);
      svg("rect", { x: 378, y: y, width: 18, height: 3, fill: color }, g);
    }
    var c = 27 * H + 10;
    svg("line", { x1: 0, x2: W, y1: c, y2: c, stroke: "#d9480f", "stroke-width": 2 }, g);
  })();

  // --- Extracción: la misma solicitud en cuatro formatos reales ---
  var T = function (w) { return { tapado: w }; };
  var FORMATOS = [
    { anio: "2010", cab: ["Solicitante (Perceptor)", "Punt.", "Descripción: Org. Públicos Línea 1", "Causa deneg."],
      fila: [[T(150), ", ", T(60), " (UNIVERSIDAD DE LEÓN, ", T(70), ")"], [["78,5"]], "SENSORES DE BAJO COSTE PARA EL RIEGO DEL VIÑEDO", "Inexistencia de crédito"],
      nota: "La nota va de 0 a 100, y el nombre, el DNI y la universidad comparten una sola celda." },
    { anio: "2017", cab: [["ReferenAci)a"], "Perceptor (Beneficiario)", "Puntuación", "Descripción: Finalidades concedidas"],
      fila: ["LE000P17", [T(150), ", ", T(60), " (UNIVERSIDAD DE LEON, ", T(70), ")"], [["7,85"]], "SENSORES DE BAJO COSTE PARA EL RIEGO DEL VIÑEDO"],
      nota: "La nota pasa a ir de 0 a 10. Y el PDF esconde texto invisible que se mezcla con el de verdad: «Referencia» se lee «ReferenAci)a»." },
    { anio: "2021", cab: ["Referencia", ["Petición"], "Puntuación", "Finalidad"],
      fila: ["LE000P20", [T(150), ", ", T(60), " (", ["Petición n.º 12."], " UNIVERSIDAD DE LEÓN, ", T(70), ")"], "7,85", "SENSORES DE BAJO COSTE PARA EL RIEGO DEL VIÑEDO"],
      nota: "Aparece el número de petición, metido dentro de la misma celda que todo lo demás." },
    { anio: "2026", cab: [["Referencia"], "Petición", "Puntuación", "Descripción", "Causa"],
      fila: ["LE000P25", [T(150), ", ", T(60), " (", ["Universidad de León"], ", ", T(70), ")"], "7,85", "Sensores de bajo coste para el riego del viñedo", "Inexistencia de crédito"],
      nota: "La universidad deja de ir en mayúsculas. Y las no concedidas, que en 2010 no tenían referencia, ahora sí la llevan." }
  ];
  function celda(td, v) {
    (Array.isArray(v) ? v : [v]).forEach(function (p) {
      if (typeof p === "string") td.appendChild(document.createTextNode(p));
      else if (Array.isArray(p)) el("mark", td, p[0]);
      else { var t = el("span", td, undefined, "tapado"); t.style.width = p.tapado * 0.62 + "px"; t.title = "Dato personal, tapado"; }
    });
  }
  function selector(caja, nombres, pintar, inicial) {
    var botones = nombres.map(function (n, i) {
      var b = el("button", caja, n); b.type = "button";
      b.onclick = function () { elegir(i); };
      return b;
    });
    function elegir(i) {
      botones.forEach(function (b, j) { b.setAttribute("aria-pressed", String(i === j)); });
      pintar(i);
    }
    elegir(inicial || 0);
  }
  selector($("anios"), FORMATOS.map(function (f) { return f.anio; }), function (i) {
    var f = FORMATOS[i], t = $("fila-pdf"); t.textContent = "";
    var h = el("tr", el("thead", t)), b = el("tr", el("tbody", t));
    // Un texto suelto dentro de una lista va resaltado: es lo que cambia ese año.
    f.cab.forEach(function (c) { var th = el("th", h); th.scope = "col"; celda(th, Array.isArray(c) ? [c] : c); });
    f.fila.forEach(function (c) { celda(el("td", b), c); });
    $("nota-pdf").textContent = f.nota;
  });

  // --- Clasificación ---
  var CASOS = [
    { n: "Coinciden", t: "Nuevos tratamientos para la osteoporosis en pacientes mayores", a: "Ciencias de la Salud", b: "Ciencias de la Salud", f: "Los dos dicen lo mismo, así que la respuesta se da por buena." },
    { n: "No coinciden", t: "Aprovechamiento de residuos forestales como combustible", a: "Ingenierías", b: "Ciencias, resto", f: "No hay acuerdo: el caso pasa a revisión manual." },
    { n: "Depende de qué se mire", t: "Inteligencia artificial para mejorar el aprendizaje en las aulas", a: "Educación", b: "Educación", f: "Por la descripción es Educación, pero quien lo pide trabaja en un departamento de Informática. Al buscar a la persona sale Ingenierías, y esa es la rama que se usa." }
  ];
  selector($("casos"), CASOS.map(function (c) { return c.n; }), function (i) {
    var c = CASOS[i];
    $("voto-caso").textContent = "«" + c.t + "»";
    $("voto-a").textContent = c.a; $("voto-b").textContent = c.b; $("voto-fin").textContent = c.f;
  });

  // --- Por sexo y convocatoria (figura 1.1): [año, aceptadas H, total H, aceptadas M, total M] ---
  var ANIOS = [[2010, 73, 207, 41, 140], [2014, 45, 237, 13, 116], [2015, 47, 254, 20, 121], [2016, 49, 93, 14, 40], [2017, 45, 84, 15, 35], [2019, 37, 94, 13, 55], [2021, 72, 169, 28, 93], [2024, 29, 150, 7, 88], [2025, 27, 136, 14, 86], [2026, 27, 109, 14, 74]]
    .map(function (r) { return { anio: r[0], h: 100 * r[1] / r[2], m: 100 * r[3] / r[4] }; });
  function dibujarAnios() {
    var caja = $("g-anios"), W = Math.max(320, caja.clientWidth), H = W < 600 ? 280 : 360, L = 40, R = W < 600 ? 12 : 84, A = 12, B = 30;
    caja.textContent = "";
    var g = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Gráfica de líneas. En las diez convocatorias el porcentaje de los hombres supera al de las mujeres. La tabla con los datos está debajo." }, caja);
    var x = function (a) { return L + (a - 2010) / 16 * (W - L - R); }, y = function (v) { return A + (1 - v / 60) * (H - A - B); };
    [0, 20, 40, 60].forEach(function (v) {
      svg("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "reja" }, g);
      svg("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, g, v + "\u00a0%");
    });
    ANIOS.forEach(function (d) {
      if (W < 600 && [2015, 2017, 2025].indexOf(d.anio) >= 0) return;
      svg("text", { x: x(d.anio), y: H - 8, "text-anchor": "middle" }, g, d.anio);
    });
    var guia = svg("line", { y1: A, y2: H - B, stroke: "#12372f", "stroke-width": 1, visibility: "hidden" }, g);
    [["h", "#2b6cb0", "Hombres"], ["m", "#d9480f", "Mujeres"]].forEach(function (s) {
      svg("path", { d: "M" + ANIOS.map(function (d) { return x(d.anio).toFixed(1) + " " + y(d[s[0]]).toFixed(1); }).join("L"), fill: "none", stroke: s[1], "stroke-width": 2.5, "stroke-linejoin": "round" }, g);
      ANIOS.forEach(function (d) { svg("circle", { cx: x(d.anio), cy: y(d[s[0]]), r: 4.5, fill: s[1], stroke: "#fbfdf9", "stroke-width": 2 }, g); });
      if (W >= 600) svg("text", { x: W - R + 12, y: y(ANIOS[9][s[0]]) + (s[0] === "h" ? 1 : 8), class: "fuerte" }, g, s[2]);
    });
    g.addEventListener("pointermove", function (ev) {
      var r = g.getBoundingClientRect(), px = (ev.clientX - r.left) * W / r.width;
      var d = ANIOS.reduce(function (a, b) { return Math.abs(x(b.anio) - px) < Math.abs(x(a.anio) - px) ? b : a; });
      guia.setAttribute("x1", x(d.anio)); guia.setAttribute("x2", x(d.anio)); guia.setAttribute("visibility", "visible");
      mostrar(r.left + x(d.anio) * r.width / W, r.top + y(d.h) * r.height / H, function (c) {
        el("span", c, "Convocatoria de " + d.anio); el("br", c);
        [["h", "#7db4ea", "hombres"], ["m", "#ff8a5c", "mujeres"]].forEach(function (s, i) {
          if (i) el("br", c);
          el("i", c).style.background = s[1]; el("b", c, dec(d[s[0]], 0) + "\u00a0%"); el("span", c, " " + s[2]);
        });
      });
    });
    g.addEventListener("pointerleave", function () { guia.setAttribute("visibility", "hidden"); ocultar(); });
  }
  (function () {
    var t = el("table", $("t-anios")), h = el("tr", el("thead", t));
    ["Año", "Hombres", "Mujeres", "Diferencia en puntos"].forEach(function (c) { el("th", h, c).scope = "col"; });
    var b = el("tbody", t);
    ANIOS.forEach(function (d) {
      var f = el("tr", b); el("th", f, String(d.anio)).scope = "row";
      el("td", f, dec(d.h, 1) + "\u00a0%"); el("td", f, dec(d.m, 1) + "\u00a0%"); el("td", f, dec(d.h - d.m, 1));
    });
  })();

  // --- Barras (figuras 4.6 y 4.15) ---
  function barras(id, datos, tope) {
    datos.sort(function (a, b) { return b[1] / b[2] - a[1] / a[2]; }).forEach(function (d) {
      var p = 100 * d[1] / d[2], f = el("div", $(id), undefined, "barra");
      el("span", f, d[0]);
      var c = el("div", f); el("i", c).style.width = "calc((100% - 3.8rem) * " + (p / tope).toFixed(4) + ")";
      el("b", c, dec(p, 0) + "\u00a0%");
      f.addEventListener("pointermove", function (ev) {
        mostrar(ev.clientX, ev.clientY, function (g) { el("b", g, num(d[1]) + " de " + num(d[2])); el("br", g); el("span", g, "solicitudes aceptadas"); });
      });
      f.addEventListener("pointerleave", ocultar);
      el("span", f, num(d[1]) + " aceptadas de " + num(d[2]) + " solicitudes", "oculto");
    });
  }
  barras("g-ramas", [["Ciencias de la Salud", 256, 786], ["Matemáticas y Física", 49, 151], ["Ciencias, resto", 136, 472], ["Educación", 11, 101], ["Ciencias Sociales, resto", 46, 276], ["Filosofía y Letras", 59, 221], ["Ingenierías", 69, 299]], 50);
  barras("g-centros", [["CSIC", 54, 119], ["Universidad de Burgos", 71, 240], ["Universidad de Salamanca", 197, 743], ["Universidad de Valladolid", 189, 755], ["Universidad de León", 92, 390]], 50);

  // --- Sorteo: se barajan las mismas plazas entre las mismas solicitudes ---
  var AZ = { h: 1533, m: 848, ok: 630, real: 100 * 451 / 1533 - 100 * 179 / 848, casos: [], ultimo: null };
  function sortear() {
    var quedan = AZ.ok, total = AZ.h + AZ.m, mujeres = 0;
    for (var i = 0; i < AZ.m; i++) if (Math.random() * (total - i) < quedan) { quedan--; mujeres++; }
    return 100 * (AZ.ok - mujeres) / AZ.h - 100 * mujeres / AZ.m;
  }
  function dibujarAzar() {
    var caja = $("g-azar"), W = Math.max(320, caja.clientWidth), H = W < 600 ? 240 : 300, A = 44, B = 46, M = 10, paso = 0.5;
    caja.textContent = "";
    var g = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": "Histograma de las diferencias obtenidas al azar, agrupadas alrededor de cero. La diferencia real, 8,3 puntos, queda fuera." }, caja);
    var x = function (v) { return M + (v + 10) / 20 * (W - 2 * M); }, cubos = {}, max = 1;
    AZ.casos.forEach(function (v) { var c = Math.floor(v / paso); cubos[c] = (cubos[c] || 0) + 1; max = Math.max(max, cubos[c]); });
    var esc = (H - A - B) / Math.max(max, 12);
    for (var c in cubos) {
      var v = +c * paso, h = cubos[c] * esc, ult = AZ.ultimo !== null && Math.floor(AZ.ultimo / paso) === +c;
      var an = x(v + paso) - x(v) - 2, r = Math.min(3, h);
      svg("path", { d: "M" + (x(v) + 1) + " " + (H - B) + "v" + (-(h - r)) + "q0 " + -r + " " + r + " " + -r + "h" + (an - 2 * r) + "q" + r + " 0 " + r + " " + r + "v" + (h - r) + "z", fill: ult ? "#12372f" : "#5f8f80" }, g);
    }
    svg("line", { x1: M, x2: W - M, y1: H - B, y2: H - B, stroke: "#12372f" }, g);
    [-10, -5, 0, 5, 10].forEach(function (t) { svg("text", { x: x(t), y: H - B + 18, "text-anchor": t === -10 ? "start" : t === 10 ? "end" : "middle" }, g, (t > 0 ? "+" : t < 0 ? "−" : "") + Math.abs(t)); });
    svg("text", { x: M, y: H - 6 }, g, W < 600 ? "Más ellas" : "Se acepta más a las mujeres");
    svg("text", { x: W - M, y: H - 6, "text-anchor": "end" }, g, W < 600 ? "Más ellos" : "Se acepta más a los hombres");
    svg("line", { x1: x(AZ.real), x2: x(AZ.real), y1: 24, y2: H - B, stroke: "#d9480f", "stroke-width": 3 }, g);
    svg("text", { x: Math.min(x(AZ.real), W - M), y: 15, "text-anchor": "end", class: "fuerte" }, g, "Lo que pasó: 8,3 puntos");
    var n = AZ.casos.length, fuera = AZ.casos.filter(function (v) { return Math.abs(v) >= AZ.real; }).length;
    $("azar-texto").textContent = n === 0 ? "Aún no hay sorteos." : n === 1 ? "En este sorteo, la diferencia es de " + dec(Math.abs(AZ.casos[0]), 1) + " puntos." :
      "En " + num(n) + " sorteos, una diferencia tan grande ha salido " + (fuera === 0 ? "cero veces." : fuera === 1 ? "una vez." : num(fuera) + " veces.");
  }
  function tirar(n) { for (var i = 0; i < n; i++) AZ.casos.push(AZ.ultimo = sortear()); if (n > 1) AZ.ultimo = null; dibujarAzar(); }
  $("azar-uno").onclick = function () { tirar(1); };
  $("azar-mil").onclick = function () { tirar(1000); };
  $("azar-cero").onclick = function () { AZ.casos = []; AZ.ultimo = null; dibujarAzar(); };

  // --- Regresión logística (cuadro 5.6): [grupo, comparado con, OR, bajo, alto, significativo] ---
  var MODELO = [
    ["Mujeres", "frente a hombres", 0.702, 0.568, 0.868, 1],
    ["Sociales y Humanidades", "frente a Salud y Experimentales", 0.618, 0.482, 0.793, 1],
    ["Técnica", "frente a Salud y Experimentales", 0.832, 0.656, 1.056, 0],
    ["León", "frente a Valladolid", 0.917, 0.683, 1.232, 0],
    ["Salamanca", "frente a Valladolid", 1.093, 0.861, 1.389, 0],
    ["Burgos", "frente a Valladolid", 1.295, 0.933, 1.797, 0]
  ];
  function dibujarModelo() {
    var caja = $("g-modelo"), W = Math.max(320, caja.clientWidth), movil = W < 700, F = movil ? 78 : 54, I = movil ? 14 : 270, D = movil ? 56 : 70, A = 34, H = A + MODELO.length * F + 34;
    caja.textContent = "";
    var g = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": MODELO.map(function (m) { return m[0] + " " + m[1] + ": " + dec(m[2], 2) + ", intervalo de " + dec(m[3], 2) + " a " + dec(m[4], 2); }).join(". ") }, caja);
    var x = function (v) { return I + Math.log(v / 0.45) / Math.log(2 / 0.45) * (W - I - D); };
    svg("text", { x: x(1) - 10, y: 14, "text-anchor": "end" }, g, "Menos opciones");
    svg("text", { x: x(1) + 10, y: 14 }, g, "Más opciones");
    [0.5, 0.75, 1, 1.5, 2].forEach(function (v) {
      svg("line", { x1: x(v), x2: x(v), y1: A - 10, y2: H - 26, class: "reja", style: v === 1 ? "stroke:#12372f;stroke-width:2" : "" }, g);
      svg("text", { x: x(v), y: H - 8, "text-anchor": "middle" }, g, dec(v, v % 1 && v * 10 % 1 ? 2 : v % 1 ? 1 : 0));
    });
    MODELO.forEach(function (m, i) {
      var y = A + i * F + (movil ? 50 : F / 2), color = m[5] ? "#d9480f" : "#4a665d";
      var t = svg("text", { x: 0, y: movil ? y - 24 : y - 3, class: "fuerte" }, g, m[0]);
      if (movil) { t.setAttribute("style", "paint-order:stroke;stroke:#e3efe0;stroke-width:5px"); svg("tspan", { style: "font-weight:400;fill:#4a665d" }, t, " " + m[1].replace("Salud y Experimentales", "Salud y Exp.")); }
      else svg("text", { x: 0, y: y + 15 }, g, m[1]);
      svg("line", { x1: x(m[3]), x2: x(m[4]), y1: y, y2: y, stroke: color, "stroke-width": 3, "stroke-linecap": "round" }, g);
      svg("circle", { cx: x(m[2]), cy: y, r: 6.5, fill: m[5] ? color : "#e3efe0", stroke: color, "stroke-width": 3 }, g);
      svg("text", { x: W, y: y + 5, "text-anchor": "end", class: "fuerte" }, g, dec(m[2], 2));
      var zona = svg("rect", { x: 0, y: y - F / 2, width: W, height: F, fill: "transparent" }, g);
      zona.addEventListener("pointermove", function (ev) {
        mostrar(ev.clientX, ev.clientY, function (c) { el("b", c, dec(m[2], 3)); el("br", c); el("span", c, "Intervalo: " + dec(m[3], 3) + " a " + dec(m[4], 3) + ". " + (m[5] ? "Diferencia significativa." : "No se puede afirmar que haya diferencia.")); });
      });
      zona.addEventListener("pointerleave", ocultar);
    });
  }

  function todo() { dibujarAnios(); dibujarAzar(); dibujarModelo(); }
  var ancho = 0;
  function ajustar() { if (innerWidth !== ancho) { ancho = innerWidth; todo(); } }
  addEventListener("resize", ajustar);
  for (var i = 0; i < 1000; i++) AZ.casos.push(sortear());
  ajustar();

  // --- Paso actual en la barra ---
  var enlaces = [].slice.call(document.querySelectorAll(".pasos a"));
  var partes = enlaces.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  function situar() {
    var n = -1;
    partes.forEach(function (p, i) { if (p.getBoundingClientRect().top < innerHeight * 0.4) n = i; });
    enlaces.forEach(function (a, i) {
      if (i === n && !a.hasAttribute("aria-current")) {
        a.setAttribute("aria-current", "step");
        var ol = a.closest("ol"); ol.scrollTo({ left: a.offsetLeft - ol.offsetLeft - 20 });
      } else if (i !== n) a.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", situar, { passive: true });
  situar();
})();
