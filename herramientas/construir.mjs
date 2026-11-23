// Construye la página a partir de src/ (npm run construir). Lo generado se sube al repositorio, así que la página se
// abre con doble clic o en cualquier servidor sin instalar nada:
//   assets/app.js    src/app.jsx compilado, con React 18.3.1, ReactDOM y Recharts 2.1.9 adentro (versiones fijas)
//   assets/app.css   Tailwind 3.4.17 con solo las clases que se usan
//   index.html       src/index.html con la huella de cada archivo (?v=…), para que el navegador no use uno viejo
//   sw.js            modo sin conexión, con la lista de archivos y su versión
// Antes la página bajaba React, Recharts, Tailwind y Babel de CDN en cada visita y Babel compilaba en el navegador.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const en = (...p) => path.join(RAIZ, ...p);
// Huella sobre el contenido con saltos LF: igual en Windows (CRLF) y en GitHub (LF).
const huella = (archivo) => createHash("sha256").update(fs.readFileSync(en(archivo), "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 10);

fs.mkdirSync(en("assets", "fuentes"), { recursive: true });

// Montserrat, la tipografía que recomienda el manual de identidad de la UAGro. Variable (un archivo para todos los
// grosores), solo latín: cubre el español completo (á, ñ, ¿, ², ³…). Fontsource 5.3.0, licencia SIL OFL 1.1.
const MONTSERRAT = en("node_modules", "@fontsource-variable", "montserrat");
fs.copyFileSync(path.join(MONTSERRAT, "files", "montserrat-latin-wght-normal.woff2"), en("assets", "fuentes", "montserrat.woff2"));
fs.copyFileSync(path.join(MONTSERRAT, "LICENSE"), en("assets", "fuentes", "montserrat-LICENCIA-OFL.txt"));

await build({
  entryPoints: [en("src", "app.jsx")],
  outfile: en("assets", "app.js"),
  bundle: true,
  format: "iife",            // script normal (no módulo): también funciona al abrir el archivo con doble clic
  jsx: "automatic",
  minify: true,
  target: ["es2018"],
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "linked",  // licencias de React y Recharts en assets/app.js.LEGAL.txt
  logLevel: "warning",
});

execFileSync(process.execPath, [en("node_modules", "tailwindcss", "lib", "cli.js"),
  "-c", en("tailwind.config.js"), "-i", en("src", "estilos.css"), "-o", en("assets", "app.css"), "--minify"],
  { cwd: RAIZ, stdio: ["ignore", "ignore", "pipe"] });

const js = huella("assets/app.js"), css = huella("assets/app.css");
fs.writeFileSync(en("index.html"), fs.readFileSync(en("src", "index.html"), "utf8")
  .replace("__HUELLA_JS__", js).replace("__HUELLA_CSS__", css));

const ARCHIVOS = ["./", "index.html", "assets/app.js?v=" + js, "assets/app.css?v=" + css, "assets/icono.svg", "assets/fuentes/montserrat.woff2", "assets/fondo.webp", "assets/fondo-movil.webp","assets/uagro.png", "assets/miidt.jpg", "assets/registro-sw.js", "manifest.webmanifest"];
fs.writeFileSync(en("sw.js"), `// Modo sin conexión. Archivo generado por herramientas/construir.mjs: no se edita a mano.
// La primera visita guarda la página; después funciona sin internet. Con red, siempre se pide lo más nuevo.
const CACHE = "mortero-${js}-${css}";
const ARCHIVOS = ${JSON.stringify(ARCHIVOS)};
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: e.request.mode === "navigate" }).then((r) => r || caches.match("index.html"))));
});
`);

const kb = (f) => (fs.statSync(en(f)).size / 1024).toFixed(0) + " KB";
console.log(`Listo: assets/app.js ${kb("assets/app.js")} (huella ${js}) · assets/app.css ${kb("assets/app.css")} (huella ${css}) · index.html · sw.js`);
