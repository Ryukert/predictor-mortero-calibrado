// Pruebas (npm run probar), en Chrome o Edge sin ventana:
//   - lo compilado (assets/, index.html, sw.js) corresponde a src/: si no, hay que correr npm run construir;
//   - la página no pide nada fuera del propio sitio (sin CDN) y no da errores;
//   - los resultados son los mismos que daba la página original (mezcla inicial y los cinco presets de obra);
//   - funciona sin internet después de la primera visita y al abrir el archivo con doble clic.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let total = 0, fallas = 0;
const ok = (c, t) => { total++; if (!c) fallas++; console.log((c ? "  ok    " : "  FALLA ") + t); };

// ── 1. Lo compilado está al día ──
const GENERADOS = ["assets/app.js", "assets/app.css", "index.html", "sw.js"];
const leer = (f) => fs.readFileSync(path.join(RAIZ, f), "utf8").replace(/\r\n/g, "\n");
const antes = GENERADOS.map(leer);
execFileSync(process.execPath, [path.join(RAIZ, "herramientas", "construir.mjs")], { cwd: RAIZ, stdio: "ignore" });
const cambiados = GENERADOS.filter((f, i) => leer(f) !== antes[i]);
ok(cambiados.length === 0, "lo compilado corresponde a src/" + (cambiados.length ? " — estaba atrasado: " + cambiados.join(", ") + " (ya se regeneró; súbelo)" : ""));

// ── Cálculos (src/calculos.mjs) contra valores de tablas ──
const C = await import(pathToFileURL(path.join(RAIZ, "src", "calculos.mjs")).href);
const casi = (a, b, tol = 5e-4) => Math.abs(a - b) <= tol;
ok(casi(C.cuantilT(0.975, 8), 2.306) && casi(C.cuantilT(0.95, 2), 2.92) && casi(C.cuantilT(0.975, 2), 4.303) && casi(C.cuantilT(0.9, 30), 1.3104),
  "t de Student igual que las tablas: t(0.975; 8) = 2.306, t(0.95; 2) = 2.920, t(0.975; 2) = 4.303, t(0.90; 30) = 1.310");
ok(C.NIVELES.map((n) => C.cuantilNormal(n).toFixed(3)).join(" ") === "0.842 1.036 1.282 1.645", "z normal al 80, 85, 90 y 95 %: 0.842, 1.036, 1.282, 1.645");
ok(casi(C.resistenciaDiseno(150, 0.2), 100) && casi(C.mediaRequerida(75, 0.2), 112.5) && C.tipoMortero(124.9) === "Tipo II" && C.tipoMortero(125) === "Tipo I" && C.tipoMortero(74.9) === "No cumple",
  "NTC-Mampostería ec. 2.5.1: fj* = f̄/(1 + 2.5c) y la clasificación Tipo I ≥ 125, Tipo II ≥ 75");
const mz = { cemento: 50, arena: 114, gs: 2.65 };
const w2 = C.aguaParaResistencia(mz, 112.5);
ok(casi(C.resistencia28({ ...mz, agua: w2 }), 112.5, 1e-6) && C.aguaParaResistencia({ cemento: 1, arena: 500, gs: 2.65 }, 112.5) === null,
  "el agua máxima cae justo en la resistencia buscada, y es null cuando ninguna cantidad de agua la alcanza");

// ── Servidor local con los archivos del proyecto ──
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".txt": "text/plain" };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html";
  const f = path.join(RAIZ, u);
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const BASE = "http://127.0.0.1:" + srv.address().port;

const CANDIDATOS = [process.env.NAVEGADOR, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "/Applications/Chromium.app/Contents/MacOS/Chromium"];
const EJECUTABLE = CANDIDATOS.find((p) => p && fs.existsSync(p));
if (!EJECUTABLE) { console.error("No se encontró Chrome, Edge ni Chromium: instala uno o indica su ruta en la variable NAVEGADOR."); process.exit(1); }
const nav = await puppeteer.launch({ executablePath: EJECUTABLE, headless: true, args: process.env.CI ? ["--no-sandbox"] : [] });

// Valores de la página original (con React, Recharts y Babel de CDN), leídos el 23 de noviembre de 2026:
// [a/c, resistencia a 28 días, rendimiento en L] y el lote de prueba de 0.01 m³ [cemento kg, agua L, arena kg].
const ESPERADO = {
  inicial: "0.76 | 163.8 | 99.8 || 5.01 kg, 3.81 L, 11.42 kg",
  "1:2": "0.57 | 305.4 | 73.4 || 6.81 kg, 3.88 L, 9.71 kg",
  "1:3": "0.76 | 163.8 | 99.8 || 5.01 kg, 3.81 L, 11.42 kg",
  "1:4": "0.95 | 87.9 | 126.2 || 3.96 kg, 3.76 L, 12.42 kg",
  "1:5": "1.14 | 43.9 | 152.6 || 3.28 kg, 3.74 L, 13.07 kg",
  "1:6": "1.33 | 27.6 | 179 || 2.79 kg, 3.72 L, 13.53 kg",
};
const resultados = (p) => p.evaluate(() => [...document.querySelectorAll(".text-3xl")].map((e) => e.textContent.trim()).join(" | ") + " || " +
  [...document.querySelectorAll(".bg-slate-50 .text-slate-900")].map((e) => e.textContent.trim()).filter((t) => /^\d/.test(t)).join(", "));
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
// La imagen que usa la capa de fondo (body::before) se puede descargar y decodificar.
const fondoCargado = (p) => p.evaluate(() => {
  const url = (getComputedStyle(document.body, "::before").backgroundImage.match(/url\("?([^")]+)"?\)/) || [])[1];
  if (!url) return false;
  const img = new Image(); img.src = url;
  return img.decode().then(() => img.naturalWidth > 0, () => false);
});

try {
  // ── 2. Sin CDN, sin errores y mismos resultados ──
  const p = await nav.newPage();
  await p.setViewport({ width: 1280, height: 900 });
  const fuera = [], errores = [];
  p.on("request", (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith("data:")) fuera.push(r.url()); });
  p.on("pageerror", (e) => errores.push(e.message));
  p.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); });
  await p.goto(BASE + "/", { waitUntil: "networkidle0" });
  await p.waitForSelector("h1", { timeout: 15000 });
  ok(/Predictor de Resistencia de Morteros/.test(await p.$eval("h1", (e) => e.textContent)), "la calculadora se dibuja");
  ok(fuera.length === 0, "no pide nada fuera del propio sitio (sin CDN)" + (fuera.length ? ": " + fuera.slice(0, 3).join(", ") : ""));
  ok(await p.evaluate(() => document.querySelectorAll(".recharts-surface").length > 0), "la gráfica de Recharts se dibuja");
  // Botón «Descargar Excel»: el enlace lleva al libro y lo que baja es un .xlsx (un ZIP: empieza con «PK»).
  const excel = await p.evaluate(async () => {
    const a = document.querySelector("#descargar-excel");
    if (!a) return null;
    const r = await fetch(a.href); const b = new Uint8Array(await r.arrayBuffer());
    return { texto: a.textContent.trim(), status: r.status, kb: Math.round(b.length / 1024), zip: b[0] === 0x50 && b[1] === 0x4b };
  });
  ok(excel && excel.texto === "Descargar Excel" && excel.status === 200 && excel.zip && excel.kb > 50,
    "el botón «Descargar Excel» baja el libro" + (excel ? ` (${excel.status}, ${excel.kb} KB)` : ": no está el enlace"));
  ok(await p.evaluate(() => getComputedStyle(document.querySelector("h1")).fontWeight === "700"), "los estilos de Tailwind se aplican");
  // Colores institucionales de la UAGro (manual de identidad gráfica): azul #183262, rojo #BC2132, gris #434244.
  const colores = await p.evaluate(() => ({
    boton: getComputedStyle([...document.querySelectorAll("button")].find((b) => /Imprimir/.test(b.textContent))).backgroundColor,
    acento: getComputedStyle(document.querySelector("header span.bg-red-600")).backgroundColor,
    linea: getComputedStyle(document.querySelector("header")).borderBottomColor,
  }));
  ok(colores.boton === "rgb(24, 50, 98)" && colores.linea === "rgb(24, 50, 98)" && colores.acento === "rgb(188, 33, 50)",
    "colores institucionales: azul #183262 en botón y línea, rojo #BC2132 en el acento (" + Object.values(colores).join(", ") + ")");
  // Fondo de pantalla: una capa fija detrás de todo, con la imagen del propio sitio, y el encabezado en tarjeta blanca.
  const fondo = await p.evaluate(() => ({
    imagen: getComputedStyle(document.body, "::before").backgroundImage,
    fija: getComputedStyle(document.body, "::before").position,
    tarjeta: getComputedStyle(document.querySelector("header")).backgroundColor,
  }));
  ok(/assets\/fondo\.webp/.test(fondo.imagen) && fondo.fija === "fixed" && fondo.tarjeta === "rgb(255, 255, 255)" && (await fondoCargado(p)),
    "el fondo de pantalla carga del propio sitio, fijo, y el encabezado va en tarjeta blanca");
  // Tipografía del manual de identidad: Montserrat, servida por el propio sitio.
  const tipo = await p.evaluate(() => document.fonts.ready.then(() => ({
    familia: getComputedStyle(document.querySelector("h1")).fontFamily,
    cargada: [...document.fonts].some((f) => f.family.replace(/"/g, "") === "Montserrat" && f.status === "loaded"),
  })));
  ok(/^"?Montserrat/.test(tipo.familia) && tipo.cargada, "la tipografía es Montserrat y se carga del propio sitio (" + tipo.familia.split(",")[0] + ")");
  const logos = () => p.evaluate(() => [...document.querySelectorAll("header img")].map((i) => ({ src: i.getAttribute("src"), alt: i.alt, ok: i.complete && i.naturalWidth > 0, w: Math.round(i.getBoundingClientRect().width) })));
  let lg = await logos();
  const lados = await p.evaluate(() => { const [a, b] = [...document.querySelectorAll("header img")].map((i) => i.getBoundingClientRect()); const h1 = document.querySelector("h1").getBoundingClientRect(); return a && b && a.right <= h1.left && b.left >= h1.right; });
  ok(lg.length === 2 && lg.every((l) => l.ok && l.alt && l.w === 112) && /uagro/.test(lg[0].src) && /miidt/.test(lg[1].src) && lados,
    "los logotipos de la UAGro (izquierda) y la MIIDT (derecha) flanquean el título a 112 px, con texto alternativo (" + lg.map((l) => l.src + " " + l.w + "px").join(", ") + ")");
  ok((await resultados(p)) === ESPERADO.inicial, "la mezcla inicial da lo mismo que la página original (" + (await resultados(p)) + ")");
  // ── Campos (punto 4): borrar o escribir algo inválido no cambia el cálculo ──
  const escribir = async (sel, texto) => { await p.click(sel, { clickCount: 3 }); await p.keyboard.press("Backspace"); if (texto) await p.type(sel, texto); await pausa(150); };
  await escribir("#cemento-lab", "");
  let c = await p.evaluate(() => ({ invalido: document.querySelector("#cemento-lab").getAttribute("aria-invalid"), aviso: document.querySelector("#cemento-lab-aviso")?.textContent || "" }));
  ok((await resultados(p)) === ESPERADO.inicial && c.invalido === "true" && /se calcula con 50/.test(c.aviso), "borrar «Cemento» ya no lleva la resistencia a 0: se sigue calculando con 50 y el campo lo avisa");
  // Salir del campo con un clic en otra cosa: el clic llega a su destino (la página no se mueve) y el aviso sigue.
  await p.click("#lote-cubos"); await pausa(150);
  ok(await p.evaluate(() => document.querySelector("#lote-cubos").checked && document.querySelector("#cemento-lab").getAttribute("aria-invalid") === "true"),
    "con el campo vacío, un clic en otra opción sí la marca (nada se mueve al salir) y el campo sigue avisando");
  await p.click("#lote-volumen"); await pausa(150);
  await escribir("#cemento-lab", "-5");
  ok((await resultados(p)) === ESPERADO.inicial, "un número negativo no se acepta");
  await escribir("#cemento-lab", "60");
  ok((await resultados(p)) !== ESPERADO.inicial && (await p.$eval("#cemento-lab", (e) => e.getAttribute("aria-invalid"))) === "false", "un número válido sí cambia el cálculo");
  await escribir("#cemento-lab", "50");
  ok((await resultados(p)) === ESPERADO.inicial, "y al regresar a 50 vuelve al resultado inicial");
  // ── Módulo de finura retirado; vacíos, agua requerida y estadística (versión 1.6.0) ──
  ok(await p.evaluate(() => !document.querySelector("#modulo-finura") && ![...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "MF")),
    "el módulo de finura ya no está (ni el campo ni la gráfica MF)");
  const texto = (sel) => p.$eval(sel, (e) => e.textContent.trim());
  const vac = [await texto("#vacios-contenido"), await texto("#vacios-relacion"), await texto("#vacios-pasta")].join(" | ");
  ok(vac === "39.6 % | 0.656 | 2.01", "vacíos de la arena con Gs 2.65 y P.V.S.C. 1600: n = 39.6 %, e = 0.656, pasta/vacíos = 2.01 (" + vac + ")");
  const ag = [await texto("#agua-minima"), await texto("#agua-tipo2"), await texto("#agua-tipo1"), await texto("#agua-actual")].join(" | ");
  ok(ag === "10.3 L | 49.4 L | 34.4 L | 38.0 L" && /dentro de la ventana/.test(await texto("#agua-estado")),
    "cruce por agua requerida: mínima 10.3 L (llena vacíos), máxima 49.4 L (Tipo II) y 34.4 L (Tipo I); 38 L está dentro (" + ag + ")");
  const fila95 = () => p.evaluate(() => [...[...document.querySelectorAll("#tabla-confianza tbody tr")].pop().cells].map((c) => c.textContent.trim()).join(" "));
  const est = () => p.evaluate(() => ["est-media", "est-desviacion", "est-cv", "est-fj"].map((i) => document.getElementById(i).textContent).join(" | "));
  ok((await est()) === "163.8 | 32.8 | 20.0 | 109.2" && (await fila95()) === "95 % 1.645 109.9 2.306 138.6 – 188.9",
    "desviación estándar del modelo σ = 0.20·f̄ = 32.8, fj* = 109.2 y al 95 %: f̄ − 1.645σ = 109.9, media 138.6–188.9 con t(8) = 2.306 (" + (await fila95()) + ")");
  ok((await p.$$eval("#tabla-confianza tbody tr th", (ths) => ths.map((t) => t.textContent).join(","))) === "80 %,85 %,90 %,95 %", "los intervalos de confianza se revisan al 80, 85, 90 y 95 %");
  await p.type("#ensayes", "110, 120, 130"); await pausa(150);
  ok((await est()) === "120.0 | 10.0 | 8.3 | 80.0" && (await fila95()) === "95 % 1.645 103.6 4.303 95.2 – 144.8",
    "con ensayes 110, 120, 130: σ = 10.0, CV 8.3 %, fj* = 80.0 y al 95 % la media va de 95.2 a 144.8 con t(2) = 4.303 (" + (await fila95()) + ")");
  await p.type("#ensayes", ", abc"); await pausa(150);
  ok((await p.$eval("#ensayes", (e) => e.getAttribute("aria-invalid"))) === "true" && (await est()) === "120.0 | 10.0 | 8.3 | 80.0", "un ensaye que no es número se marca y no se toma en cuenta");
  await escribir("#ensayes", ""); // triple clic y borrar: Ctrl+A no selecciona todo en macOS
  ok((await p.$eval("#ensayes", (e) => e.value)) === "" && (await est()) === "163.8 | 32.8 | 20.0 | 109.2", "al borrar los ensayes vuelve a la predicción del modelo");
  await p.click("#elaboracion-industrial"); await pausa(150);
  ok(/^163\.8 \| 16\.4 \| 10\.0 \| 131\.0$/.test(await est()) && /fj\* \(Tipo I\)/.test(await p.evaluate(() => document.getElementById("est-fj").closest("div").textContent)),
    "industrializado (c = 0.10): σ = 16.4 y fj* = 131.0, Tipo I (" + (await est()) + ")");
  await p.click("#elaboracion-obra"); await pausa(150);
  await escribir("#pvsc-arena", "2000");
  ok((await texto("#vacios-contenido")) === "24.5 %" && (await resultados(p)) === ESPERADO.inicial, "el peso volumétrico compactado cambia los vacíos, no la resistencia");
  await escribir("#pvsc-arena", "1600");
  await escribir("#densidad-arena", "4");
  ok((await p.$eval("#densidad-arena", (e) => e.getAttribute("aria-invalid"))) === "true" && (await resultados(p)) === ESPERADO.inicial, "una densidad de arena fuera de 2.0–3.2 se marca y no se usa");
  await escribir("#densidad-arena", "2.65");

  // ── Etiquetas (punto 5) y botones (punto 7) ──
  const sinNombre = await p.evaluate(() => [...document.querySelectorAll("input, select, textarea")].filter((e) => !(e.labels && e.labels.length) && !e.getAttribute("aria-label")).map((e) => e.id || e.name || e.type));
  ok(sinNombre.length === 0, "todos los campos tienen su etiqueta ligada (htmlFor/aria-label)" + (sinNombre.length ? ": faltan " + sinNombre.join(", ") : ""));
  ok(await p.$eval("label[for=cemento-lab]", (l) => { l.click(); return document.activeElement.id === "cemento-lab"; }), "tocar la etiqueta enfoca su campo");
  const pulsado = () => p.evaluate(() => [...document.querySelectorAll("[aria-pressed=true]")].map((b) => b.textContent.trim()).join(","));
  ok((await pulsado()) === "Laboratorio,Tiempo", "los botones de alternar dicen cuál está activo (aria-pressed): " + (await pulsado()));
  const iconos = await p.evaluate(() => [...document.querySelectorAll("svg")].filter((s) => !s.closest(".recharts-wrapper, .recharts-legend-wrapper")).map((s) => s.getAttribute("aria-hidden")));
  ok(iconos.length > 0 && iconos.every((a) => a === "true"), `los ${iconos.length} íconos decorativos no los lee el lector de pantalla (aria-hidden)`);

  // ── Lote de prueba como opciones excluyentes (punto 6) ──
  const radios = await p.$$eval("input[type=radio][name=tipo-lote]", (rs) => rs.map((r) => r.value + (r.checked ? "*" : "")).join(","));
  ok(radios === "volumen*,cubos,cilindros", "el lote es un grupo de tres opciones excluyentes: " + radios);
  await p.click("#lote-cubos"); await pausa(150);
  ok(await p.evaluate(() => !!document.querySelector("#num-probetas") && document.querySelectorAll("input[name=tipo-lote]:checked").length === 1), "elegir cubos muestra el número de probetas (y solo una opción queda marcada)");
  await escribir("#num-probetas", "2.5");
  ok((await p.$eval("#num-probetas", (e) => e.getAttribute("aria-invalid"))) === "true", "el número de probetas debe ser entero");
  await escribir("#num-probetas", "6");
  await p.click("#lote-volumen"); await pausa(150);
  ok((await resultados(p)) === ESPERADO.inicial, "de vuelta al lote por volumen, todo da lo mismo que al principio");

  await p.evaluate(() => [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Obra").click());
  await pausa(200);
  ok((await pulsado()) === "Obra,Tiempo", "al pasar a Obra, el botón activo cambia");
  for (const preset of ["1:2", "1:3", "1:4", "1:5", "1:6"]) {
    await p.evaluate((t) => [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === t).click(), preset);
    await pausa(150);
    const r = await resultados(p);
    ok(r === ESPERADO[preset], `preset ${preset}: igual que la original (${r})`);
  }
  for (const vista of ["Curva A/C", "Agua", "Tiempo"]) {
    await p.evaluate((t) => [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === t).click(), vista);
    await pausa(200);
  }
  ok(errores.length === 0, "sin errores de JavaScript al usarla (presets y las tres gráficas)" + (errores.length ? ": " + errores.slice(0, 2).join(" | ") : ""));

  // ── 3. Sin internet ──
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.reload({ waitUntil: "networkidle0" });   // el service worker ya controla la página
  await p.setOfflineMode(true);
  await p.reload({ waitUntil: "domcontentloaded" });
  const sinRed = await p.waitForSelector("h1", { timeout: 15000 }).then(() => true, () => false);
  ok(sinRed && (await resultados(p)) === ESPERADO.inicial, "sin internet, después de la primera visita, abre y calcula igual");
  await pausa(300);
  ok((await logos()).every((l) => l.ok), "y los logotipos también se ven sin internet");
  ok(await fondoCargado(p), "y el fondo de pantalla también se ve sin internet");
  ok(await p.evaluate(() => document.fonts.ready.then(() => document.fonts.check("700 16px Montserrat") && [...document.fonts].some((f) => f.family.replace(/"/g, "") === "Montserrat" && f.status === "loaded"))),
    "y la tipografía Montserrat también carga sin internet");
  await p.setOfflineMode(false);
  await p.close();

  // ── 4. Doble clic (file://) ──
  const f = await nav.newPage();
  const erroresF = [];
  f.on("pageerror", (e) => erroresF.push(e.message));
  await f.goto(pathToFileURL(path.join(RAIZ, "index.html")).href, { waitUntil: "load" });
  const abre = await f.waitForSelector("h1", { timeout: 15000 }).then(() => true, () => false);
  ok(abre && erroresF.length === 0, "abierta con doble clic (file://) funciona igual" + (erroresF.length ? ": " + erroresF[0] : ""));
  await f.close();
} finally {
  await nav.close();
  srv.close();
}

console.log(`\nPredictor de mortero: ${total - fallas} de ${total} pruebas bien` + (fallas ? ` · ${fallas} FALLAS` : ""));
process.exit(fallas ? 1 : 0);
