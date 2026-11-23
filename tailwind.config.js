/** Tailwind 3.4.17, la misma versión que daba cdn.tailwindcss.com. Solo genera las clases que aparecen aquí.
 *
 * Colores institucionales de la UAGro, del «Manual de identidad gráfica» (policromía), enlazado en
 * https://www.uagro.mx/index.php/imagen-institucional:
 *   Conocimiento (azules)  #183262  #262853
 *   Fuerza (rojos)         #BC2132  #CC2229
 *   Autonomía (grises)     #808285  #434244
 * Cada escala de Tailwind se arma alrededor de esos valores (los oficiales van exactos; los demás tonos se mezclan
 * con blanco o negro). Así cada clase blue-*, indigo-*, red-*, slate-* y gray-* del código queda en la paleta oficial.
 * Verde y ámbar no cambian: marcan la franja de la norma (cumple / excede). */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mezcla = (base, con, t) => '#' + hex(base).map((c, i) => Math.round(c + (con[i] - c) * t).toString(16).padStart(2, '0')).join('');
const B = [255, 255, 255], N = [0, 0, 0];

const AZUL = '#183262', AZUL_OSCURO = '#262853';
const azul = {
  50: mezcla(AZUL, B, 0.95), 100: mezcla(AZUL, B, 0.9), 200: mezcla(AZUL, B, 0.78), 300: mezcla(AZUL, B, 0.6),
  400: mezcla(AZUL, B, 0.4), 500: mezcla(AZUL, B, 0.2), 600: AZUL, 700: AZUL_OSCURO,
  800: mezcla(AZUL_OSCURO, N, 0.25), 900: mezcla(AZUL_OSCURO, N, 0.45), 950: mezcla(AZUL_OSCURO, N, 0.6),
};

const ROJO = '#BC2132', ROJO_BRILLANTE = '#CC2229';
const rojo = {
  50: mezcla(ROJO, B, 0.95), 100: mezcla(ROJO, B, 0.9), 200: mezcla(ROJO, B, 0.78), 300: mezcla(ROJO, B, 0.6),
  400: mezcla(ROJO, B, 0.35), 500: ROJO_BRILLANTE, 600: ROJO, 700: mezcla(ROJO, N, 0.15),
  800: mezcla(ROJO, N, 0.3), 900: mezcla(ROJO, N, 0.45), 950: mezcla(ROJO, N, 0.6),
};

const GRIS = '#808285', GRIS_OSCURO = '#434244';
const gris = {
  50: mezcla(GRIS, B, 0.93), 100: mezcla(GRIS, B, 0.86), 200: mezcla(GRIS, B, 0.7), 300: mezcla(GRIS, B, 0.5),
  400: mezcla(GRIS, B, 0.2), 500: GRIS, 600: mezcla(GRIS_OSCURO, hex(GRIS), 0.45), 700: GRIS_OSCURO,
  800: mezcla(GRIS_OSCURO, N, 0.3), 900: mezcla(GRIS_OSCURO, N, 0.5), 950: mezcla(GRIS_OSCURO, N, 0.65),
};

module.exports = {
  content: ['./src/**/*.{jsx,html}'],
  theme: { extend: {
    // Tipografía recomendada por el manual (Montserrat); si no carga, la del sistema.
    fontFamily: { sans: ['Montserrat', ...require('tailwindcss/defaultTheme').fontFamily.sans] },
    colors: { blue: azul, indigo: azul, red: rojo, slate: gris, gray: gris, uagro: { azul, rojo, gris } } } },
  plugins: [],
};
