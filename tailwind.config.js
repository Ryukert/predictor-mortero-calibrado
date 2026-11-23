/** Tailwind 3.4.17, la misma versión que daba cdn.tailwindcss.com. Solo genera las clases que aparecen aquí.
 *
 * Paleta de la UAGro: el azul institucional del sello (#193863, tomado de img/uagro-original.png) reemplaza a los
 * azules e índigos de Tailwind, así cada clase blue-* / indigo-* del código queda en el color de la universidad.
 * Los tonos claros y oscuros se mezclan con blanco o negro a partir de ese azul; el 600 es el azul exacto.
 * Verde, rojo y ámbar no cambian: dicen si la mezcla cumple la norma. Los grises (slate) siguen como neutros. */
const AZUL_UAGRO = [0x19, 0x38, 0x63];
const mezcla = (con, t) => '#' + AZUL_UAGRO.map((c, i) => Math.round(c + (con[i] - c) * t).toString(16).padStart(2, '0')).join('');
const blanco = [255, 255, 255], negro = [0, 0, 0];
const uagro = {
  50: mezcla(blanco, 0.95), 100: mezcla(blanco, 0.9), 200: mezcla(blanco, 0.78), 300: mezcla(blanco, 0.6),
  400: mezcla(blanco, 0.4), 500: mezcla(blanco, 0.2), 600: '#193863', 700: mezcla(negro, 0.15),
  800: mezcla(negro, 0.3), 900: mezcla(negro, 0.45), 950: mezcla(negro, 0.6),
};

module.exports = {
  content: ['./src/**/*.{jsx,html}'],
  theme: { extend: { colors: { blue: uagro, indigo: uagro, uagro } } },
  plugins: [],
};
