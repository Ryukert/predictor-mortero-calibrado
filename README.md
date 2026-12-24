# Predictor de mortero calibrado (NTC-DECM)

Calculadora web de dosificación y resistencia de morteros, calibrada con las NTC-DECM.

**En línea:** https://predictor-mortero-calibrado.vercel.app (Vercel publica la rama `main` en cada push; `vercel.json` y `.vercelignore` hacen que sirva lo compilado tal cual, sin instalar ni compilar).

## Cómo abrirla

- **Doble clic en `index.html`**: funciona sin instalar nada y sin internet.
- **En un servidor** (por ejemplo Vercel, o `python -m http.server 8080`): después de la primera visita también
  funciona sin internet (modo sin conexión con `sw.js`) y se puede instalar como app en el celular.

## Qué calcula

- **Resistencia a 7, 14 y 28 días**, relación a/c, rendimiento y lote de prueba (modelo calibrado Suárez-Salazar / Plazola).
- **Relación de vacíos de la arena** a partir de su densidad relativa (Gs) y su peso volumétrico seco compactado
  (P.V.S.C.): contenido de vacíos n = 1 − P.V.S.C./(Gs·1000), relación de vacíos e = n/(1 − n), y si la pasta
  alcanza a llenar esos vacíos (pasta/vacíos ≥ 1).
- **Cruce por la cantidad de agua requerida** (gráfica «Agua»): con el mismo cemento y arena, el agua mínima con la
  que la pasta llena los vacíos y la máxima con la que la resistencia de diseño todavía llega a Tipo II (75) o
  Tipo I (125). El agua de la mezcla debe quedar entre las dos (NTC-Mampostería §2.5.3 d: la mínima que sea trabajable).
- **Desviación estándar e intervalos de confianza al 80, 85, 90 y 95 %**: resistencia de diseño
  fj* = f̄/(1 + 2.5c) (NTC-Mampostería §2.5.1, c = 0.20 en obra, 0.10 industrializado), valor característico
  f̄ − z·σ e intervalo de la media f̄ ± t·σ/√n (t de Student). Sin ensayes usa σ = c·f̄ y n = 9 cubos (mínimo de
  la NTC); con 3 o más resultados de ensaye usa su media y su desviación estándar.

El módulo de finura (MF) y su gráfica se quitaron en la 1.6.0.

## Cómo está hecha

Todo es del propio proyecto, sin CDN. Antes la página bajaba React, Recharts, Tailwind y Babel de CDN en cada visita
y Babel compilaba el código en el navegador; con 4G lento tardaba 7.8 s en aparecer y no funcionaba sin internet.
Ahora tarda unos 2 s y baja 173 KB (antes 964 KB), con el mismo resultado: las capturas de la versión anterior y de
esta son idénticas píxel a píxel.

```
src/app.jsx              Código de la calculadora (React)
src/calculos.mjs         Cálculos sin React: volúmenes, vacíos, agua requerida y estadística (las pruebas los llaman directo)
src/estilos.css          Estilos (Tailwind) y formato de impresión en media carta
src/index.html           Plantilla de la página
herramientas/construir.mjs   Compila src/ → index.html, assets/app.js, assets/app.css y sw.js
herramientas/verificar.mjs   Pruebas en Chrome sin ventana
herramientas/excel/      Genera y verifica el libro de Excel (Python)
excel/                   Predictor-mortero-calibrado.xlsx: la calculadora en Excel (se descarga desde la página)
assets/                  Lo compilado (se sube al repositorio), los logotipos (128 px), el ícono y el registro del modo sin conexión
img/                     Originales: uagro-original.png (sello UAGro, 2238 px), miidt-original.jpg (MIIDT) y
                         fondo-original.png (fondo de pantalla; en assets/ va como fondo.webp y fondo-movil.webp)
```

Versiones fijas (sin `^`): React 18.3.1, Recharts 2.1.9 (la misma de antes; ver `.npmrc`), Tailwind 3.4.19,
esbuild 0.28.2, Montserrat (Fontsource 5.3.1). Nada cambia solo: Dependabot propone las actualizaciones una vez al mes y pasan por las pruebas.
Dependabot no propone versiones mayores de React, Tailwind ni puppeteer: cada una pide una migración aparte
(Tailwind 4 cambia la compilación, puppeteer 25 la forma en que las pruebas escriben y React 19 no lo admite Recharts 2.1.9).
En los PRs de Dependabot, `.github/workflows/compilar-dependabot.yml` compila la página, sube lo compilado a la rama del PR
y corre las pruebas; el resultado aparece en el commit nuevo como «pruebas (compilado por Actions)».

## Hacer un cambio

```bash
npm ci                 # una vez
# editar src/app.jsx o src/estilos.css
npm run construir      # genera index.html, assets/app.js, assets/app.css y sw.js
npm run probar         # pruebas
```

**No se edita `index.html` ni `assets/app.*` a mano**: se generan desde `src/`. Lo compilado se sube junto con el
cambio; si se olvida, `npm run probar` (y GitHub Actions) lo detecta.

Las pruebas revisan que lo compilado corresponda a `src/`, que la página no pida nada fuera del propio sitio, que la
mezcla inicial y los cinco presets de obra den exactamente lo mismo que la versión original, que los vacíos, el agua
requerida, la t de Student y los intervalos den lo esperado, que funcione sin internet y abierta con doble clic. Corren en GitHub Actions en cada push.

## Libro de Excel

Se descarga con el botón **Descargar Excel** del encabezado de la página
(https://predictor-mortero-calibrado.vercel.app/excel/Predictor-mortero-calibrado.xlsx).
`excel/Predictor-mortero-calibrado.xlsx` tiene toda la calculadora con fórmulas: se cambian los datos en la hoja
**Datos** (celdas amarillas) y todo se recalcula. Pestañas: Portada, Datos, Constantes, Laboratorio, Campo, Presets de
obra, Vacíos y agua, Estadística, Lote de prueba, Gráficas, Reporte Lab y Reporte Campo (media carta, con etiquetas).

Usa las mismas fórmulas que `src/calculos.mjs`; el agua máxima se despeja de forma exacta en lugar de la bisección de la
página, con el mismo resultado. **Si cambia un cálculo de la página, se cambia también en `herramientas/excel/generar.py`**
y se vuelve a generar:

```bash
python3 -m venv .venv-excel && .venv-excel/bin/pip install -r herramientas/excel/requisitos.txt   # una vez
.venv-excel/bin/python herramientas/excel/generar.py      # escribe excel/Predictor-mortero-calibrado.xlsx
.venv-excel/bin/python herramientas/excel/verificar.py    # evalúa todas las fórmulas y compara con la página
.venv-excel/bin/python herramientas/excel/verificar.py 110 120 130   # lo mismo, con ensayes
```

## Ramas y versiones

Versión actual: **1.8.1**. Los cambios de cada versión están en [`CHANGELOG.md`](CHANGELOG.md) (versionado semántico).

| Rama | Para qué |
| --- | --- |
| `main` | Lo publicado: Vercel lo sirve en la dirección pública. Solo recibe `develop` y ramas `release/…`. |
| `develop` | Integración: aquí se juntan los cambios antes de publicarlos. |
| `feature/<tema>`, `fix/<tema>` | Una función o una corrección. Sale de `develop` y vuelve a `develop`. |
| `release/vX.Y.Z` | Una rama por versión. Sale de `develop`, ahí se sube la versión (`package.json` y `CHANGELOG.md`) y de ahí pasa a `main`. **No se borra**: queda como registro de lo que se publicó. |

Cada versión publicada tiene su rama `release/vX.Y.Z` y su etiqueta anotada `vX.Y.Z`, desde la 1.0.0:

```bash
git tag -l                                  # todas las versiones
git switch --detach v1.2.0                  # ver la calculadora tal como era en la 1.2.0
```

Publicar una versión:

```bash
git switch -c release/v1.5.0 develop
npm version 1.5.0 --no-git-tag-version      # y pasar «Sin publicar» del CHANGELOG a [1.5.0]
npm run construir && npm run probar
git commit -am "Versión 1.5.0"
git switch main && git merge --no-ff release/v1.5.0
git tag -a v1.5.0 -m "Versión 1.5.0: …"
git switch develop && git merge main
git push origin main develop release/v1.5.0 v1.5.0
```
