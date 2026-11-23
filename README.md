# Predictor de mortero calibrado (NTC-DECM)

Calculadora web de mortero calibrada con las NTC-DECM. Es una sola página, `index.html`
(antes `predictor_de_mortero_calibrado-2.html`, en la raíz de VARC).

## Cómo abrirla

Doble clic en `index.html`, o con un servidor local:

```bash
python -m http.server 8080
```

y abrir http://localhost:8080.

## Qué usa

Todo se carga desde CDN al abrir la página, así que necesita internet:

- React 18 y ReactDOM (unpkg)
- Babel standalone, que compila el JSX en el navegador
- Recharts 2.1.9 y sus dependencias (prop-types, react-is)
- Tailwind CSS (cdn.tailwindcss.com)
