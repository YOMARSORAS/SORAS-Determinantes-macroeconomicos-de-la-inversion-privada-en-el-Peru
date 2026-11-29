// =====================================================================
// app.js: arma el sitio leyendo los archivos del repositorio.
// Normalmente no necesitas editar este archivo: los textos están en contenido.js.
// =====================================================================
(function () {
  "use strict";
  const C = window.CONTENIDO;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const REPO_URL = `https://github.com/${C.usuarioGithub}/${C.repositorio}`;
  const blob = (ruta) => `${REPO_URL}/blob/${C.rama}/${ruta}`;
  const AZUL = "#1f4e79", NARANJA = "#c55a11";

  const ICONOS = {
    libro: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
    capas: '<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>',
    lista: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    matraz: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 15h9"/>',
    barras: '<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7"/><rect x="11" y="7" width="3" height="11"/><rect x="16" y="4" width="3" height="14"/>',
    balanza: '<path d="M12 4v16M7 20h10M5 8h14"/><path d="m5 8-3 6h6zM19 8l-3 6h6z"/>',
    check: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m9 12 2 2 4-4"/>',
    tendencia: '<path d="M3 17 9 11l4 4 8-8"/><circle cx="21" cy="7" r="1.5"/>',
    pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  };
  const icono = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONOS[n] || ICONOS.libro}</svg>`;

  const fmt = (v, d) => (v === null || v === undefined || Number.isNaN(v)) ? "–" :
    v.toLocaleString("es-PE", { minimumFractionDigits: d, maximumFractionDigits: d });
  const decimales = (v) => Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 100 ? 1 : 2;

  async function texto(ruta) {
    const r = await fetch(ruta, { cache: "no-store" });
    if (!r.ok) throw new Error(`${ruta}: HTTP ${r.status}`);
    return r.text();
  }
  async function csv(ruta) {
    const t = await texto(ruta);
    return Papa.parse(t.trim(), { header: true, dynamicTyping: true, skipEmptyLines: true });
  }
  async function existe(ruta) {
    try { const r = await fetch(ruta, { method: "HEAD", cache: "no-store" }); return r.ok; } catch { return false; }
  }

  // ===================================================================
  // INICIO
  // ===================================================================
  function pintarInicio(base, hipotesis) {
    $("#curso").textContent = `${C.curso} · ${C.tema}`;
    $("#titulo").textContent = C.titulo;
    $("#autor").textContent = `${C.autor} · Código ${C.codigo}`;
    $("#objetivo").textContent = C.objetivo;
    const aceptadas = hipotesis.filter((h) => h.aceptada).length;
    const filas = base ? base.length : 0;
    const desde = base && base.length ? base[0].fecha : "", hasta = base && base.length ? base[base.length - 1].fecha : "";
    const cifras = [
      [filas || "–", `meses de datos (${desde} a ${hasta})`],
      ["2", "vías de extracción: API y web scraping"],
      ["6", "variables del modelo"],
      [hipotesis.length ? `${aceptadas} de ${hipotesis.length}` : "–", "hipótesis aceptadas"],
    ];
    $("#cifras").innerHTML = cifras.map(([b, s]) => `<div class="cifra"><b>${b}</b><span>${s}</span></div>`).join("");
    const tarjetas = [
      ["#explorador", "salidas/figura1_evolucion.png", "Explorador de datos", "312 meses de inversión, PBI, tasa, tipo de cambio, términos de intercambio y expectativas"],
      ["#articulo", "salidas/figura6_van_proyecto.png", "El artículo por secciones", "Del criterio del VAN a la evidencia para el Perú, 2000-2025"],
      ["#resultados", "salidas/figura8_largo_plazo.png", "Resultados del modelo ARDL", "Efectos de largo plazo, hipótesis, tablas y figuras"],
    ];
    $("#tarjetas").innerHTML = tarjetas.map(([h, img, t, p]) =>
      `<a class="tarjeta" href="${h}"><div class="imagen" style="background-image:url('${img}')"></div>
       <div class="texto"><div><h3>${t}</h3><p>${p}</p></div><span class="flecha">→</span></div></a>`).join("");
  }

  // ===================================================================
  // EXPLORADOR
  // ===================================================================
  const E = { mensual: null, trimestral: null, grafico: null, etapa: null };

  function datosActuales() { return $("#selFrecuencia").value === "mensual" ? E.mensual : E.trimestral; }
  function clavePeriodo(f) { return $("#selFrecuencia").value === "mensual" ? "fecha" : "trimestre"; }
  function aPeriodo(ym, final) { // "2004-01" -> "2004Q1" si es trimestral
    if ($("#selFrecuencia").value === "mensual") return ym;
    const [a, m] = ym.split("-").map(Number);
    return `${a}Q${Math.floor((m - 1) / 3) + 1}`;
  }

  function prepararExplorador() {
    const vars = Object.keys(C.variables);
    $("#selVariable").innerHTML = vars.map((v) => `<option value="${v}">${C.variables[v].nombre}</option>`).join("");
    $("#selComparar").innerHTML = `<option value="">Sin comparar</option>` + vars.map((v) => `<option value="${v}">${C.variables[v].nombre}</option>`).join("");
    $("#selVariable").value = "inversion_privada";
    $("#selComparar").value = "tasa_corporativa";
    $("#etapas").innerHTML = `<button class="etapa activa" data-e="">Todo</button>` +
      C.etapas.map((e) => `<button class="etapa" data-e="${e.id}" title="${esc(e.rasgo)}">${e.id} · ${e.nombre}</button>`).join("");
    $("#etapas").addEventListener("click", (ev) => {
      const b = ev.target.closest(".etapa"); if (!b) return;
      document.querySelectorAll(".etapa").forEach((x) => x.classList.toggle("activa", x === b));
      E.etapa = C.etapas.find((e) => e.id === b.dataset.e) || null;
      fijarRango(); dibujar();
    });
    $("#selFrecuencia").addEventListener("change", () => { llenarPeriodos(); dibujar(); });
    ["#selVariable", "#selComparar"].forEach((s) => $(s).addEventListener("change", dibujar));
    ["#selDesde", "#selHasta"].forEach((s) => $(s).addEventListener("change", () => {
      E.etapa = null; document.querySelectorAll(".etapa").forEach((x, i) => x.classList.toggle("activa", i === 0)); dibujar();
    }));
    $("#btnPng").addEventListener("click", () => {
      if (!E.grafico) return;
      const a = document.createElement("a"); a.href = E.grafico.toBase64Image("image/png", 1);
      a.download = `grafico_${$("#selVariable").value}.png`; a.click();
    });
    $("#btnCsv").addEventListener("click", descargarExcel);
    llenarPeriodos();
  }

  function llenarPeriodos() {
    const d = datosActuales(); if (!d) return;
    const k = clavePeriodo();
    const ops = d.map((r) => `<option value="${r[k]}">${r[k]}</option>`).join("");
    $("#selDesde").innerHTML = ops; $("#selHasta").innerHTML = ops;
    fijarRango();
  }
  function fijarRango() {
    const d = datosActuales(); if (!d) return;
    const k = clavePeriodo();
    if (E.etapa) { $("#selDesde").value = aPeriodo(E.etapa.desde); $("#selHasta").value = aPeriodo(E.etapa.hasta); }
    else { $("#selDesde").value = d[0][k]; $("#selHasta").value = d[d.length - 1][k]; }
    $("#notaEtapa").textContent = E.etapa ? E.etapa.rasgo : "";
  }

  function filtrar() {
    const d = datosActuales(), k = clavePeriodo();
    const a = $("#selDesde").value, b = $("#selHasta").value;
    return d.filter((r) => r[k] >= a && r[k] <= b);
  }

  function resumen(filas, v) {
    const pares = filas.map((r) => [r[clavePeriodo()], r[v]]).filter((p) => typeof p[1] === "number");
    if (!pares.length) return null;
    const vals = pares.map((p) => p[1]);
    const ult = pares[pares.length - 1], pri = pares[0];
    const max = pares.reduce((m, p) => (p[1] > m[1] ? p : m));
    const tipo = C.variables[v].tipo;
    const cambio = tipo === "nivel" ? (ult[1] / pri[1] - 1) * 100 : ult[1] - pri[1];
    const unidadCambio = tipo === "nivel" ? "%" : tipo === "tasa" ? " p.p." : " pts.";
    return { ult, pri, max, prom: vals.reduce((s, x) => s + x, 0) / vals.length, cambio, unidadCambio };
  }

  function dibujar() {
    const filas = filtrar(); if (!filas.length) return;
    const k = clavePeriodo();
    const v = $("#selVariable").value, w = $("#selComparar").value;
    const info = C.variables[v];
    const s = resumen(filas, v);
    const d = s ? decimales(s.prom) : 2;
    $("#kpis").innerHTML = s ? [
      ["Último dato", `${fmt(s.ult[1], d)}`, s.ult[0]],
      ["Promedio del periodo", fmt(s.prom, d), info.unidad],
      [`Cambio desde ${s.pri[0]}`, `${s.cambio > 0 ? "+" : ""}${fmt(s.cambio, 1)}${s.unidadCambio}`, ""],
      ["Máximo", fmt(s.max[1], d), s.max[0]],
    ].map(([t, b, n]) => `<div class="kpi"><span>${t}</span><b>${b}</b><span>${esc(n)}</span></div>`).join("")
      : `<div class="kpi"><span>Sin datos en este periodo</span><b>–</b></div>`;
    $("#tituloGrafico").textContent = info.nombre + (w ? ` y ${C.variables[w].nombre.toLowerCase()}` : "");
    const reconstruido = (variable) => {
      const m = C.variables[variable].marca;
      return (ctx) => (m && $("#selFrecuencia").value === "mensual" && filas[ctx.p1DataIndex] && filas[ctx.p1DataIndex][m] === 1) ? [5, 4] : undefined;
    };
    $("#fuenteGrafico").textContent = `Fuente: ${info.via}` + (w ? ` · ${C.variables[w].via}` : "") +
      (v === "inversion_privada" && $("#selFrecuencia").value === "mensual" ? " · Mensualizada por Denton" : "");
    const conjuntos = [{
      label: `${info.nombre} (${info.unidad})`, data: filas.map((r) => r[v]), borderColor: AZUL, backgroundColor: AZUL,
      borderWidth: 2, pointRadius: 0, tension: .15, yAxisID: "y", spanGaps: false, segment: { borderDash: reconstruido(v) },
    }];
    if (w && w !== v) conjuntos.push({
      label: `${C.variables[w].nombre} (${C.variables[w].unidad})`, data: filas.map((r) => r[w]), borderColor: NARANJA, backgroundColor: NARANJA,
      borderWidth: 1.6, pointRadius: 0, tension: .15, yAxisID: "y2", segment: { borderDash: reconstruido(w) },
    });
    const config = {
      type: "line",
      data: { labels: filas.map((r) => r[k]), datasets: conjuntos },
      options: {
        responsive: true, maintainAspectRatio: false, animation: { duration: 250 },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 14, font: { family: "DM Sans" } } },
          tooltip: { callbacks: { label: (c) => ` ${c.dataset.label.split(" (")[0]}: ${fmt(c.parsed.y, decimales(c.parsed.y))}` } },
        },
        scales: {
          x: { ticks: { maxTicksLimit: 12, font: { family: "DM Sans" } }, grid: { display: false } },
          y: { position: "left", ticks: { color: AZUL }, grid: { color: "#eee8df" } },
          y2: { display: conjuntos.length > 1, position: "right", ticks: { color: NARANJA }, grid: { display: false } },
        },
      },
      plugins: [{ id: "fondo", beforeDraw: (ch) => { const x = ch.ctx; x.save(); x.fillStyle = "#fff"; x.fillRect(0, 0, ch.width, ch.height); x.restore(); } }],
    };
    if (E.grafico) E.grafico.destroy();
    E.grafico = new Chart($("#grafico"), config);
  }

  function descargarExcel() {
    const filas = filtrar(), k = clavePeriodo();
    const v = $("#selVariable").value, w = $("#selComparar").value;
    const cols = [k, v].concat(w && w !== v ? [w] : []);
    const datos = filas.map((r) => Object.fromEntries(cols.map((c) => [c, r[c]])));
    if (window.XLSX) {
      const hoja = XLSX.utils.json_to_sheet(datos), libro = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(libro, hoja, "datos");
      XLSX.writeFile(libro, `datos_${v}.xlsx`);
    } else {
      const t = [cols.join(",")].concat(datos.map((r) => cols.map((c) => r[c] ?? "").join(","))).join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + t], { type: "text/csv" }));
      a.download = `datos_${v}.csv`; a.click();
    }
  }

  // ===================================================================
  // ARTÍCULO (rueda de secciones)
  // ===================================================================
  let seccionActual = -1;
  function pintarRueda() {
    const r = $("#rueda");
    r.innerHTML = `<div class="rueda-centro">${icono("tendencia")}</div>`;
    const n = C.secciones.length;
    C.secciones.forEach((s, i) => {
      const ang = (i / n) * 2 * Math.PI - Math.PI / 2 + Math.PI / n;
      const x = 50 + 39 * Math.cos(ang), y = 50 + 39 * Math.sin(ang);
      const b = el("button", "nodo", `${icono(s.icono)}<span>${esc(s.titulo)}</span>`);
      b.style.left = `${x}%`; b.style.top = `${y}%`;
      b.addEventListener("click", () => abrirSeccion(i));
      r.appendChild(b);
    });
    $("#btnAnterior").onclick = () => abrirSeccion(seccionActual <= 0 ? n - 1 : seccionActual - 1);
    $("#btnSiguiente").onclick = () => abrirSeccion((seccionActual + 1) % n);
    $("#btnReiniciar").onclick = () => { seccionActual = -1; $("#articuloCaja").classList.remove("abierto"); marcarNodo(); };
  }
  function marcarNodo() { document.querySelectorAll(".nodo").forEach((b, i) => b.classList.toggle("activo", i === seccionActual)); }

  async function abrirSeccion(i) {
    seccionActual = i; marcarNodo();
    const s = C.secciones[i];
    $("#articuloCaja").classList.add("abierto");
    const d = $("#detalle");
    d.innerHTML = `<h3>${esc(s.titulo)}</h3>` + s.texto.map((p) => `<p>${esc(p)}</p>`).join("") + `<div class="adjuntos" id="adjuntos"></div><div id="tablasSeccion"></div>`;
    const adj = $("#adjuntos");
    (s.figuras || []).forEach((f) => adj.appendChild(tarjetaFigura(f)));
    for (const t of s.tablas || []) {
      const caja = el("div", "tabla-caja"); caja.style.marginTop = "18px";
      $("#tablasSeccion").appendChild(caja); await pintarTabla(t, caja);
    }
    if (window.innerWidth < 1000) d.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function pintarDescargas() {
    const items = [["articulo", "Artículo (PDF)"], ["beamer", "Beamer (PDF)"], ["poster", "Póster (PDF)"]];
    const caja = $("#descargas");
    for (const [k, t] of items) {
      if (await existe(C.archivos[k])) caja.insertAdjacentHTML("beforeend", `<a class="descarga" href="${C.archivos[k]}" target="_blank" rel="noopener">↓ ${t}</a>`);
    }
  }

  // ===================================================================
  // RESULTADOS
  // ===================================================================
  async function leerHipotesis() {
    try {
      const { data } = await csv("salidas/tabla6_granger_diagnostico_hipotesis.csv");
      return data.filter((r) => String(r.Panel || "").startsWith("C.")).map((r) => ({
        codigo: String(r.Prueba).split(":")[0],
        texto: String(r.Prueba).split(":").slice(1).join(":").trim(),
        evidencia: String(r["Estadístico"] ?? ""),
        aceptada: String(r["Conclusión"]).toUpperCase().startsWith("ACEPTADA"),
      }));
    } catch { return []; }
  }
  function pintarHipotesis(h) {
    $("#hipotesis").innerHTML = h.length ? h.map((x) =>
      `<div class="hipo ${x.aceptada ? "si" : "no"}"><span class="estado">${x.codigo} · ${x.aceptada ? "ACEPTADA" : "RECHAZADA"}</span>
       <h4>${esc(x.texto.charAt(0).toUpperCase() + x.texto.slice(1))}</h4><p>${esc(x.evidencia)}</p></div>`).join("")
      : `<p class="vacio">No se encontró salidas/tabla6_granger_diagnostico_hipotesis.csv.</p>`;
  }

  async function pintarTabla(nombre, caja) {
    caja.innerHTML = `<p class="vacio">Cargando…</p>`;
    try {
      const { data, meta } = await csv(`salidas/${nombre}.csv`);
      const cols = meta.fields;
      const cab = cols.map((c, i) => `<th>${esc(c && !c.startsWith("Unnamed") ? c : (i === 0 ? "" : ""))}</th>`).join("");
      const cuerpo = data.map((r) => `<tr>${cols.map((c) => {
        const v = r[c]; const num = typeof v === "number";
        const t = num ? (Number.isInteger(v) ? v : Math.round(v * 1000) / 1000) : (v ?? "");
        return `<td class="${num ? "num" : ""}">${esc(t)}</td>`;
      }).join("")}</tr>`).join("");
      caja.innerHTML = `<div class="acciones"><h4>${esc(C.tablas[nombre] || nombre)}</h4>
        <span><a href="salidas/${nombre}.csv" download>CSV</a> · <a href="salidas/${nombre}.tex" download>LaTeX</a></span></div>
        <table><thead><tr>${cab}</tr></thead><tbody>${cuerpo}</tbody></table>
        <p class="fuente">Elaboración propia con datos del BCRP. Generada por codigo/04_analisis.py.</p>`;
    } catch (e) { caja.innerHTML = `<p class="vacio">No se encontró salidas/${nombre}.csv.</p>`; }
  }
  function pintarPestanas() {
    const nombres = Object.keys(C.tablas);
    const p = $("#pestanasTablas");
    p.innerHTML = nombres.map((n, i) => `<button class="pestana ${i === 0 ? "activa" : ""}" data-t="${n}">Tabla ${i + 1}</button>`).join("");
    p.addEventListener("click", (ev) => {
      const b = ev.target.closest(".pestana"); if (!b) return;
      p.querySelectorAll(".pestana").forEach((x) => x.classList.toggle("activa", x === b));
      pintarTabla(b.dataset.t, $("#tablaCaja"));
    });
    pintarTabla(nombres[0], $("#tablaCaja"));
  }

  function tarjetaFigura(nombre, numero) {
    const f = el("figure", "figura",
      `<img src="salidas/${nombre}.png" alt="${esc(C.figuras[nombre] || nombre)}" loading="lazy">
       <figcaption>${numero ? `<b>Figura ${numero}.</b> ` : ""}${esc(C.figuras[nombre] || nombre)}</figcaption>`);
    f.querySelector("img").addEventListener("error", () => f.remove());
    f.addEventListener("click", () => abrirVisor(nombre));
    return f;
  }
  function pintarGaleria() {
    const g = $("#galeria");
    Object.keys(C.figuras).forEach((n, i) => g.appendChild(tarjetaFigura(n)));
  }
  function abrirVisor(nombre) {
    $("#visorImg").src = `salidas/${nombre}.png`;
    $("#visorImg").alt = C.figuras[nombre] || nombre;
    $("#visorTexto").innerHTML = `<span>${esc(C.figuras[nombre] || nombre)}</span><a href="salidas/${nombre}.pdf" target="_blank" rel="noopener">Abrir en PDF</a>`;
    $("#visor").hidden = false;
  }
  $("#visorCerrar").addEventListener("click", () => ($("#visor").hidden = true));
  $("#visor").addEventListener("click", (e) => { if (e.target.id === "visor") $("#visor").hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("#visor").hidden = true; });

  // ===================================================================
  // DATOS Y CÓDIGO
  // ===================================================================
  async function pintarDatos() {
    const pasos = [
      ["Vía 1: API", "Siete series de BCRPData en JSON, una consulta por serie, con reintentos y registro en el log.",
        [["codigo/01_extraccion_api.py", "Script"], ["datos_crudos/datos_crudos_api_" + C.codigo + ".csv", "Datos crudos"]]],
      ["Vía 2: web scraping", "Tablas HTML de la Encuesta de Expectativas del BCRP con BeautifulSoup, revisión de robots.txt y pausas de 2 s.",
        [["codigo/02_scraping_web.py", "Script"], ["datos_crudos/datos_crudos_scraping_" + C.codigo + ".csv", "Datos crudos"], ["incidencias_fuente.md", "Incidencias"]]],
      ["Limpieza e integración", "Base mensual 2000-2025: Denton para la inversión, reconstrucción marcada de la tasa y de las expectativas.",
        [["codigo/03_limpieza_datos.py", "Script"], [C.archivos.baseMensual, "Base procesada"], ["diccionario_variables.md", "Diccionario"]]],
      ["Análisis", "Raíz unitaria, ARDL con prueba de límites, Granger, diagnóstico y estabilidad. Genera las tablas y figuras.",
        [["codigo/04_analisis.py", "Script"], ["log_ejecucion.txt", "Log de ejecución"], ["requirements.txt", "Librerías"]]],
    ];
    $("#flujo").innerHTML = pasos.map(([t, p, enl]) =>
      `<div class="paso"><h4>${t}</h4><p>${p}</p>${enl.map(([r, n]) => `<a href="${blob(r)}" target="_blank" rel="noopener">${n} ↗</a>`).join("")}</div>`).join("");

    let hash = "No encontrado en README.md";
    try { const m = (await texto(C.archivos.readme)).match(/SHA-256[^:\n]*:\s*`?([0-9a-f]{64})/i); if (m) hash = m[1]; } catch { }
    const ver = $("#verificacion");
    ver.innerHTML = `<div class="caja-ver"><h4>Integridad de la base</h4>
        <p>SHA-256 de <code>${esc(C.archivos.baseMensual)}</code>:</p><p><code>${hash}</code></p>
        <p><a href="${C.archivos.baseMensual}" download>Descargar la base mensual (CSV)</a> · <a href="${C.archivos.baseTrimestral}" download>trimestral</a></p></div>
      <div class="caja-ver" id="cajaRepo"><h4>Repositorio</h4>
        <ul><li><a href="${REPO_URL}" target="_blank" rel="noopener">${C.usuarioGithub}/${C.repositorio}</a></li>
        <li><a href="${blob("README.md")}" target="_blank" rel="noopener">README con el orden de ejecución</a></li>
        <li id="commits">Consultando historial de commits…</li></ul></div>`;
    try {
      const r = await fetch(`https://api.github.com/repos/${C.usuarioGithub}/${C.repositorio}/commits?per_page=100&sha=${C.rama}`);
      const lista = await r.json();
      if (Array.isArray(lista) && lista.length) {
        const ult = new Date(lista[0].commit.author.date).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
        $("#commits").innerHTML = `<a href="${REPO_URL}/commits/${C.rama}" target="_blank" rel="noopener">${lista.length} commits</a>; el último el ${ult}`;
        $("#actualizado").textContent = `Actualizado el ${ult}`;
      } else $("#commits").textContent = "Historial disponible en GitHub.";
    } catch { $("#commits").textContent = "Historial disponible en GitHub."; }
  }

  // ===================================================================
  // REFERENCIAS (se leen de referencias.bib)
  // ===================================================================
  function leerBib(t) {
    t = t.split("\n").filter((l) => !l.trim().startsWith("%")).join("\n");
    const salida = [];
    const re = /@(\w+)\s*\{\s*([^,\s]+)\s*,/g;
    let m;
    while ((m = re.exec(t))) {
      let i = re.lastIndex, nivel = 1;
      while (i < t.length && nivel > 0) { if (t[i] === "{") nivel++; else if (t[i] === "}") nivel--; i++; }
      const cuerpo = t.slice(re.lastIndex, i - 1);
      const campos = {};
      const rc = /(\w+)\s*=\s*/g; let c;
      while ((c = rc.exec(cuerpo))) {
        let j = rc.lastIndex, val = "";
        if (cuerpo[j] === "{") {
          let n = 0, k = j;
          for (; k < cuerpo.length; k++) { if (cuerpo[k] === "{") n++; else if (cuerpo[k] === "}") { n--; if (n === 0) break; } }
          val = cuerpo.slice(j + 1, k); rc.lastIndex = k + 1;
        } else if (cuerpo[j] === '"') { const k = cuerpo.indexOf('"', j + 1); val = cuerpo.slice(j + 1, k); rc.lastIndex = k + 1; }
        else { const k = cuerpo.slice(j).search(/[,\n]/); val = cuerpo.slice(j, k < 0 ? undefined : j + k); rc.lastIndex = j + (k < 0 ? 0 : k); }
        campos[c[1].toLowerCase()] = limpiarTex(val);
      }
      salida.push({ tipo: m[1].toLowerCase(), clave: m[2], ...campos, autorBruto: campos.author || "" });
      re.lastIndex = i;
    }
    return salida;
  }
  function limpiarTex(s) {
    return s.replace(/\\&/g, "&").replace(/\\'\{?(\w)\}?/g, (_, l) => ({ a: "á", e: "é", i: "í", o: "ó", u: "ú" }[l] || l))
      .replace(/\\~\{?n\}?/g, "ñ").replace(/--/g, "–").replace(/[{}]/g, "").replace(/\s+/g, " ").trim();
  }
  function autoresAPA(a) {
    if (!a) return "";
    const lista = a.split(/\s+and\s+/i).map((p) => {
      if (!p.includes(",")) return p.trim();
      const [ape, nom] = p.split(",").map((x) => x.trim());
      const ini = nom.includes(".") ? nom : nom.split(/[\s-]+/).filter(Boolean).map((x) => x[0].toUpperCase() + ".").join(" ");
      return `${ape}, ${ini}`;
    });
    if (lista.length === 1) return lista[0];
    if (lista.length > 20) return lista.slice(0, 19).join(", ") + ", ... " + lista[lista.length - 1];
    return lista.length === 2 ? `${lista[0]} y ${lista[1]}` : lista.slice(0, -1).join(", ") + " y " + lista[lista.length - 1];
  }
  function grupoRef(r) {
    if (["dataset", "online", "misc"].includes(r.tipo) && /banco central|bcrp/i.test(r.author || "")) return "Fuentes de datos";
    if (Number(r.year) >= 2022) return "Evidencia 2022-2026";
    return "Teoría y método";
  }
  async function pintarReferencias() {
    let refs = [];
    try { refs = leerBib(await texto(C.archivos.referencias)); } catch { }
    if (!refs.length) { $("#listaRef").innerHTML = `<p class="vacio">Sube tu archivo referencias.bib a la carpeta sitio/.</p>`; return; }
    refs.forEach((r) => { r.grupo = grupoRef(r); r.apa = autoresAPA(r.author); });
    refs.sort((a, b) => a.apa.localeCompare(b.apa, "es"));
    const grupos = ["Todas", "Evidencia 2022-2026", "Teoría y método", "Fuentes de datos"];
    let grupo = "Todas";
    $("#chipsRef").innerHTML = grupos.map((g, i) => {
      const n = g === "Todas" ? refs.length : refs.filter((r) => r.grupo === g).length;
      return `<button class="etapa ${i === 0 ? "activa" : ""}" data-g="${g}">${g} (${n})</button>`;
    }).join("");
    const pintar = () => {
      const q = $("#buscarRef").value.toLowerCase();
      const vis = refs.filter((r) => (grupo === "Todas" || r.grupo === grupo) &&
        `${r.apa} ${r.title} ${r.journal || ""} ${r.publisher || ""} ${r.year}`.toLowerCase().includes(q));
      $("#listaRef").innerHTML = vis.map((r) => {
        const fuente = r.journal ? `<i>${esc(r.journal)}</i>${r.volume ? `, <i>${esc(r.volume)}</i>` : ""}${r.number ? `(${esc(r.number)})` : ""}${r.pages ? `, ${esc(r.pages)}` : ""}` : esc(r.publisher || r.type || "");
        const enlace = r.doi ? `<a href="https://doi.org/${esc(r.doi)}" target="_blank" rel="noopener">https://doi.org/${esc(r.doi)}</a>` : (r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a>` : "");
        return `<div class="ref"><div class="icono-ref">${icono("pdf")}</div><div>
          <h4>${esc(r.apa)} (${esc(r.year || "s. f.")}). ${esc(r.title || "")}</h4>
          <p>${fuente}${enlace ? ". " + enlace : ""}</p><p>${r.grupo}</p></div></div>`;
      }).join("") || `<p class="vacio">No hay referencias que coincidan.</p>`;
    };
    $("#chipsRef").addEventListener("click", (ev) => {
      const b = ev.target.closest(".etapa"); if (!b) return;
      grupo = b.dataset.g; $("#chipsRef").querySelectorAll(".etapa").forEach((x) => x.classList.toggle("activa", x === b)); pintar();
    });
    $("#buscarRef").addEventListener("input", pintar);
    pintar();
  }

  // ===================================================================
  // ARRANQUE
  // ===================================================================
  async function iniciar() {
    $("#menuBoton").addEventListener("click", () => $("#menu").classList.toggle("abierto"));
    $("#menu").addEventListener("click", () => $("#menu").classList.remove("abierto"));
    $("#pie").innerHTML = `<span>${esc(C.autor)} · ${esc(C.codigo)} · Elaboración propia con datos del Banco Central de Reserva del Perú</span>
      <span><a href="${REPO_URL}" target="_blank" rel="noopener">Repositorio en GitHub</a> · <span id="actualizado"></span></span>`;
    try { E.mensual = (await csv(C.archivos.baseMensual)).data.map((r) => ({ ...r, fecha: String(r.fecha) })); } catch (e) { console.error(e); }
    try { E.trimestral = (await csv(C.archivos.baseTrimestral)).data.map((r) => ({ ...r, trimestre: String(r.trimestre) })); } catch (e) { console.error(e); }
    const hip = await leerHipotesis();
    pintarInicio(E.mensual, hip);
    if (E.mensual) { prepararExplorador(); dibujar(); }
    else $("#kpis").innerHTML = `<div class="kpi"><span>No se pudo leer ${esc(C.archivos.baseMensual)}</span><b>–</b></div>`;
    if (!E.trimestral) $("#selFrecuencia").querySelector('[value="trimestral"]').disabled = true;
    pintarRueda(); pintarDescargas();
    pintarHipotesis(hip); pintarPestanas(); pintarGaleria();
    pintarDatos(); pintarReferencias();
  }
  iniciar();
})();
