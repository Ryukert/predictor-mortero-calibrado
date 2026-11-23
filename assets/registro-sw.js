// Registra el modo sin conexión (sw.js). Al abrir el archivo con doble clic (file://) no hace falta ni se puede:
// todo ya está en la computadora.
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
