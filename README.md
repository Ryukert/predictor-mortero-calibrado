# Predictor de mortero calibrado (NTC-DECM)

Calculadora web de dosificación y resistencia de morteros, calibrada con las NTC-DECM.

**En línea:** https://predictor-mortero-calibrado.vercel.app (Vercel publica la rama `main` en cada push; `vercel.json` y `.vercelignore` hacen que sirva lo compilado tal cual, sin instalar ni compilar).

## Cómo abrirla

- **Doble clic en `index.html`**: funciona sin instalar nada y sin internet.
- **En un servidor** (por ejemplo Vercel, o `python -m http.server 8080`): después de la primera visita también
  funciona sin internet (modo sin conexión con `sw.js`) y se puede instalar como app en el celular.

## Cómo está hecha

Todo es del propio proyecto, sin CDN. Antes la página bajaba React, Recharts, Tailwind y Babel de CDN en cada visita
y Babel compilaba el código en el navegador; con 4G lento tardaba 7.8 s en aparecer y no funcionaba sin internet.
Ahora tarda unos 2 s y baja 173 KB (antes 964 KB), con el mismo resultado: las capturas de la versión anterior y de
esta son idénticas píxel a píxel.

```
src/app.jsx              Código de la calculadora (React)
src/estilos.css          Estilos (Tailwind) y formato de impresión en media carta
src/index.html           Plantilla de la página
herramientas/construir.mjs   Compila src/ → index.html, assets/app.js, assets/app.css y sw.js
herramientas/verificar.mjs   Pruebas en Chrome sin ventana
assets/                  Lo compilado (se sube al repositorio), los logotipos (128 px), el ícono y el registro del modo sin conexión
img/                     Originales: uagro-original.png (sello UAGro, 2238 px), miidt-original.jpg (MIIDT) y
                         fondo-original.png (fondo de pantalla; en assets/ va como fondo.webp y fondo-movil.webp)
```

Versiones fijas (sin `^`): React 18.3.1, Recharts 2.1.9 (la misma de antes; ver `.npmrc`), Tailwind 3.4.17,
esbuild 0.24.2, Montserrat (Fontsource 5.3.0). Nada cambia solo: Dependabot propone las actualizaciones una vez al mes y pasan por las pruebas.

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
mezcla inicial y los cinco presets de obra den exactamente lo mismo que la versión original, que funcione sin
internet y abierta con doble clic. Corren en GitHub Actions en cada push.

## Ramas y versiones

Versión actual: **1.4.0**. Los cambios de cada versión están en [`CHANGELOG.md`](CHANGELOG.md) (versionado semántico).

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
