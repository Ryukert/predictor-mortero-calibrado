# Cambios

Registro de versiones del Predictor de mortero calibrado (NTC-DECM). Se sigue [versionado semántico](https://semver.org/lang/es/):

- **Mayor** (2.0.0): cambios que rompen algo para quien ya usa la calculadora, por ejemplo resultados distintos con los mismos datos.
- **Menor** (1.2.0): funciones o cambios visibles nuevos.
- **Parche** (1.2.1): correcciones y documentación.

Cada versión tiene su rama (`release/v1.4.0`) y su etiqueta (`v1.4.0`) en git, y se publica desde la rama `main`. El proceso está en `README.md`, sección «Ramas y versiones». Las versiones 1.0.0 a 1.3.0 se etiquetaron después, sobre los commits de `main` que las publicaron.

En todas las versiones los resultados del cálculo son los mismos que los de la página original: las pruebas lo comprueban con la mezcla inicial y los cinco presets de obra.

## [Sin publicar]

## [1.8.2] · 24 de diciembre de 2026

Mantenimiento de dependencias y de GitHub Actions. La página y los cálculos no cambian.

### Cambiado

- **Tailwind 3.4.17 → 3.4.19 y Montserrat (Fontsource) 5.3.0 → 5.3.1** (PR #8 de Dependabot): `assets/app.css` solo cambia en el número de versión de su comentario de licencia; la tipografía y `assets/app.js` son idénticos.
- **PRs de Dependabot compilados solos**: `.github/workflows/compilar-dependabot.yml` compila la página, sube lo compilado a la rama del PR y corre las pruebas. El resultado aparece en el commit nuevo como «pruebas (compilado por Actions)». Antes la prueba «lo compilado corresponde a src/» fallaba en cada PR de Dependabot.

## [1.8.1] · 24 de diciembre de 2026

Mantenimiento de dependencias. La página y los cálculos no cambian.

### Cambiado

- **esbuild 0.24.2 → 0.28.2**: compila `assets/app.js` igual; las 51 pruebas pasan.
- **Dependabot** ya no propone versiones mayores de Tailwind, puppeteer ni React (`.github/dependabot.yml`): Tailwind 4 rompe `construir.mjs`, puppeteer 25 hace fallar 18 pruebas y React 19 no lo admite Recharts 2.1.9. Cada una será una migración aparte. Las versiones menores y de parche se siguen proponiendo.

## [1.8.0] · 24 de diciembre de 2026

El libro de Excel se descarga desde la página. Los cálculos no cambian.

### Agregado

- **Botón «Descargar Excel»** en el encabezado, junto a «Imprimir Reporte»: baja `excel/Predictor-mortero-calibrado.xlsx`, que ahora sí se publica en Vercel (ya no está en `.vercelignore`). No sale en el reporte impreso. Prueba nueva: el botón baja el libro. Pruebas: 51 en total.

## [1.7.3] · 24 de diciembre de 2026

Los reportes del libro de Excel se imprimen completos aunque Excel lo abra en Vista protegida. La página no cambia.

### Corregido

- **Los reportes del libro de Excel salían vacíos al imprimir**: el libro guardaba las fórmulas sin su resultado. Excel abre en «Vista protegida» todo archivo bajado de internet, y ahí no calcula, así que los reportes (y las vistas previas del correo o del celular) se veían e imprimían en blanco. Ahora `generar.py` calcula cada fórmula con el motor de `verificar.py` y guarda su resultado en el libro. `verificar.py` revisa que ninguna fórmula quede sin resultado. En Vista protegida la fecha del reporte es la del día en que se generó el libro; al dar «Habilitar edición» se pone la del día.

## [1.7.2] · 24 de diciembre de 2026

El libro de Excel abre en Excel, con gráficas legibles y mejor formato. La página no cambia.

### Corregido

- **El libro de Excel no abría en Excel**: en las dos gráficas «Cruce por el agua», la serie «Tu mezcla» tenía la línea con `noFill` y `solidFill` a la vez, y Excel rechazaba el archivo completo. Ahora la línea solo lleva `noFill`. `herramientas/excel/verificar.py` revisa también esto, porque el motor de fórmulas sí leía el libro y no se notaba.
- **Gráficas del libro**: el título y los títulos de los ejes se dibujaban encima de la gráfica y de los números; ahora van fuera. Los ejes de «Cruce por el agua» muestran enteros (0, 10, 20…) en lugar de 0.00, 10.00. En los reportes, la leyenda decía «Tu mezcla ()»; ahora dice «Tu mezcla».
- **Formato del libro**: en «Vacíos y agua» el estado del agua se cortaba en «…conserva la»; ahora la fila es más alta y se lee completo. En «Gráficas» la nota debajo de la tabla A/C se encimaba con su última fila. En los dos reportes, las etiquetas ocupaban una tercera página solo por dos filas; ahora las 60 caben en la segunda.

## [1.7.1] · 24 de diciembre de 2026

El verificador del libro de Excel corre en Windows. La página y el libro no cambian.

### Corregido

- **`herramientas/excel/verificar.py` en Windows**: la consola de Windows (cp1252) no podía mostrar caracteres como «·», «–» o «f̄» y el verificador se caía con `UnicodeEncodeError` a la mitad del reporte. Ahora escribe siempre en UTF-8.

## [1.7.0] · 24 de diciembre de 2026

Libro de Excel con toda la calculadora. La página no cambia.

### Agregado

- **Libro de Excel** `excel/Predictor-mortero-calibrado.xlsx`: toda la calculadora con fórmulas vivas, en pestañas. Datos de entrada, constantes de norma, cálculos de laboratorio y de campo, presets de obra, vacíos y agua requerida, estadística e intervalos de confianza, lote de prueba, gráficas, y los reportes impresos de laboratorio y de campo en media carta con la página de etiquetas. Con los mismos datos da lo mismo que la página.
- `herramientas/excel/generar.py` genera el libro y `herramientas/excel/verificar.py` evalúa todas sus fórmulas sin Excel y las compara con los valores de las pruebas de la página. El libro no se publica en Vercel (`.vercelignore`).

## [1.6.1] · 24 de diciembre de 2026

Las pruebas corren en macOS. La página no cambia.

### Corregido

- **Pruebas en macOS**: para borrar los ensayes se usaba Ctrl+A, que en macOS no selecciona todo, así que el texto no se borraba y fallaban «al borrar los ensayes vuelve a la predicción del modelo» e «industrializado (c = 0.10)». Ahora se borra con triple clic, igual que los demás campos.
- `herramientas/verificar.mjs` busca también Chrome, Edge y Chromium en `/Applications` (macOS) y, si no encuentra navegador, lo avisa con un mensaje claro en lugar de un error de puppeteer.

## [1.6.0] · 27 de noviembre de 2026

Vacíos de la arena, cruce por la cantidad de agua requerida y estadística de la resistencia (desviación estándar e intervalos de confianza hasta el 95 %). Con los mismos datos, la resistencia, la relación a/c, el rendimiento y el lote de prueba no cambian.

### Agregado

- **Propiedades de la arena**: densidad relativa (Gs, antes fija en 2.65) y peso volumétrico seco compactado (P.V.S.C., 1600 kg/m³ por defecto), en Laboratorio y en Obra.
- **Relación de vacíos**: contenido de vacíos n = 1 − P.V.S.C./(Gs·1000), relación de vacíos e = n/(1 − n), vacíos de la revoltura y la relación pasta/vacíos.
- **Cruce por la cantidad de agua requerida** (gráfica «Agua» y panel): agua mínima para que la pasta llene los vacíos y agua máxima para que la resistencia de diseño llegue a Tipo II (fj* ≥ 75) o Tipo I (fj* ≥ 125); avisa si la mezcla lleva agua de más o de menos. En Obra también en botes.
- **Desviación estándar e intervalos de confianza** al 80, 85, 90 y 95 %: fj* = f̄/(1 + 2.5c) de NTC-Mampostería §2.5.1 (c = 0.20 en obra, 0.10 industrializado), f̄ − z·σ e intervalo de la media con t de Student. Acepta resultados de ensaye a 28 días para usar su desviación estándar real.
- El reporte impreso incluye vacíos, agua requerida y estadística.
- `src/calculos.mjs`: los cálculos separados de la interfaz. Pruebas: 50 en total.

### Quitado

- **Módulo de finura (MF)**: el campo y la gráfica «Contenido de Cemento vs MF». No intervenía en la resistencia calculada.

## [1.5.1] · 23 de noviembre de 2026

Fondo de pantalla vertical en celular.

### Corregido

- **Fondo en celular**: en pantalla vertical solo se veía el centro oscuro de la imagen. Ahora va un recorte vertical del lado izquierdo (prensa, gráfica de resistencia, cubeta y arena) a resolución completa (470×941, 28 KB), anclado abajo para que la arena siempre se vea.

## [1.5.0] · 23 de noviembre de 2026

Fondo de pantalla con temática de morteros.

### Agregado

- **Fondo de pantalla** con temática de morteros (laboratorio, arena, cubos de prueba y cuchara). El original de 2.5 MB (`img/fondo-original.png`) se optimizó a WebP: 70 KB en escritorio y 25 KB en celular. Va en una capa fija detrás de todo, también se ve sin internet y no se imprime.
- Pruebas: el fondo carga del propio sitio y sin internet (36 en total).

### Cambiado

- El encabezado va en una tarjeta blanca, como el resto de la página, para que se lea sobre el fondo oscuro. En celular los logotipos miden 48 px y el botón «Imprimir Reporte» ya no se parte en dos líneas.

## [1.4.0] · 23 de noviembre de 2026

Tipografía institucional y registro de versiones.

### Agregado

- **Tipografía Montserrat**, la que recomienda el manual de identidad de la UAGro. Va guardada en el sitio (`assets/fuentes/montserrat.woff2`, 38 KB, variable y solo latín, de Fontsource 5.3.0 con licencia SIL OFL 1.1): sin Google Fonts y también se ve sin internet.
- **Versionado**: este `CHANGELOG.md`, la versión en `package.json`, y ramas `release/vX.Y.Z` con etiquetas `vX.Y.Z` desde la 1.0.0.
- Pruebas: la fuente carga del propio sitio y sin internet (34 en total).

### Cambiado

- El encabezado de «Dosificación» se acomoda en celular: con la fuente nueva, el selector Laboratorio/Obra pasa a la línea siguiente cuando no cabe.

## [1.3.0] · 23 de noviembre de 2026

Colores institucionales de la UAGro, del manual de identidad gráfica (policromía).

### Cambiado

- **Paleta oficial**: azul Conocimiento `#183262` / `#262853`, rojo Fuerza `#BC2132` / `#CC2229` y gris Autonomía `#808285` / `#434244`. Las escalas de Tailwind se arman alrededor de esos valores, y los colores fijos del código, la gráfica, el ícono y el manifiesto pasan a la paleta. Verde y ámbar no cambian: marcan la franja de la norma.
- Acento rojo institucional bajo el título y en el reporte impreso.

### Agregado

- Prueba que comprueba los colores calculados en el navegador (32 en total).

## [1.2.1] · 23 de noviembre de 2026

### Documentación

- Dirección pública del sitio en el README: https://predictor-mortero-calibrado.vercel.app

## [1.2.0] · 23 de noviembre de 2026

### Cambiado

- Logotipos de la UAGro (izquierda) y la MIIDT (derecha) a cada lado del título y más grandes (112 px).
- Primera paleta inspirada en la UAGro.

## [1.1.0] · 23 de noviembre de 2026

### Cambiado

- **Sin CDN**: React 18.3.1, Recharts 2.1.9 y Tailwind 3.4.17 con versiones fijas y compilados en el proyecto (antes se bajaban en cada visita y Babel compilaba en el navegador). Carga en unos 2 s con 4G lento (antes 7.8 s) y baja 173 KB (antes 964 KB).
- **Funciona sin internet**: con doble clic en `index.html` y, en un servidor, después de la primera visita (modo sin conexión con `sw.js`).
- Campos: borrar o escribir algo inválido ya no cambia el cálculo y muestra un aviso; etiquetas y selección del lote de prueba (volumen, cubos ASTM C109, cilindros 50×100); mejoras de accesibilidad.

### Agregado

- Logotipos de la UAGro y la MIIDT en el encabezado y en el reporte impreso.
- Publicación en Vercel con política de seguridad (CSP) y caché.
- Pruebas en Chrome sin ventana y GitHub Actions en cada push.

## [1.0.0] · 23 de noviembre de 2026

Primera versión: la calculadora `predictor_de_mortero_calibrado-2.html` en su propia carpeta y repositorio.
