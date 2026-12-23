/* Bis · En la web
   Guarda la app en el dispositivo para usarla sin conexión y ofrece instalarla.
   Dentro de Claude no hace nada: allí se encarga la plataforma. */
(function () {
  'use strict';
  const Bis = window.Bis;
  if (Bis.inClaude) return;
  const { h, ui, store } = Bis;

  /* ---------- Sin conexión ---------- */
  /* En local solo con ?sw en la dirección, para no ver archivos viejos mientras se edita */
  const sw = navigator.serviceWorker;
  if (sw && (location.protocol === 'https:' || /[?&]sw\b/.test(location.search))) {
    sw.addEventListener('message', (e) => {
      if (e.data === 'nueva') Bis.emit('notice', 'Hay una versión nueva. La verás la próxima vez que entres.');
    });
    sw.register('sw.js').catch(() => {});
  }

  /* ---------- Instalar ---------- */
  const button = document.getElementById('install');
  const alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let offer = null; /* la propuesta del navegador, que solo sirve una vez */

  /* Safari no deja abrir su diálogo desde la página: hay que explicarlo */
  const guide = () => ui.modal({
    title: 'Instalar la app',
    body: h('div.steps',
      h('ol',
        h('li', 'Toca Compartir en el navegador.'),
        h('li', 'Elige «Añadir a pantalla de inicio» o «Agregar a Inicio».'),
        h('li', 'Abre Bis desde su icono.')),
      Object.keys(store.s.days).length > 0 && h('p.sub', 'La app instalada empieza de cero. Para llevarte tu progreso, usa «Guardar copia» aquí y «Recuperar copia» allí, las dos en Ajustes.')),
    actions: [{ label: 'Entendido' }],
  });
  function paint() {
    button.hidden = alone || !(offer || apple);
    button.onclick = offer ? async () => {
      const e = offer;
      offer = null;
      await e.prompt();
      paint();
    } : guide;
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; paint(); });
  window.addEventListener('appinstalled', () => { offer = null; paint(); ui.toast('App instalada'); });
  paint();

  /* Que el navegador no borre el progreso de la app instalada para hacer sitio */
  if (alone && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
