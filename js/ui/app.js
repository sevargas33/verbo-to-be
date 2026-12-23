/* Bis · Arranque, navegación, ajustes y constancia */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { h, store, plural } = Bis;
  const { icon } = Bis.art;
  const ui = Bis.ui;
  const $ = (id) => document.getElementById(id);

  /* ═════════ Navegación ═════════ */
  const TABS = [['inicio', 'Inicio', 'stage'], ['practicar', 'Practicar', 'target'], ['escenas', 'Escenas', 'talk'], ['gramatica', 'Gramática', 'book'], ['progreso', 'Progreso', 'faders']];
  let route = '', wanted = '';

  function parse() {
    const id = location.hash.slice(1);
    let m;
    if ((m = id.match(/^acto-([1-8])$/))) return { view: 'acto', arg: +m[1], tab: 'inicio', id };
    if ((m = id.match(/^gramatica-([a-z-]+)$/))) return { view: 'gramatica', arg: m[1], tab: 'gramatica', id };
    const tab = TABS.find(([k]) => k === id);
    return { view: tab ? id : 'inicio', arg: null, tab: tab ? id : 'inicio', id: tab ? id : 'inicio' };
  }
  function render(keep) {
    if (location.hash === '#funcion') return;
    const r = parse(), main = $('main'), top = keep && r.id === route ? main.scrollTop : 0;
    const page = h('div.page.p-' + r.view);
    main.replaceChildren(page);
    Bis.views[r.view](page, r.arg);
    main.scrollTop = top;
    document.querySelectorAll('[data-tab]').forEach((a) => (a.dataset.tab === r.tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    route = r.id;
    status();
  }
  function status() {
    const n = store.streak(), due = store.due().length;
    $('streak').textContent = n ? `${plural(n, 'día', 'días')} en cartel` : '';
    const b = document.querySelector('[data-tab="practicar"] .dot');
    if (b) { b.textContent = due > 99 ? '99' : due || ''; b.hidden = !due; }
  }
  Bis.go = (id) => {
    if (location.hash === '#' + id) return render();
    location.hash = id;
  };
  Bis.refresh = () => render(true);

  window.addEventListener('hashchange', () => {
    if (location.hash === '#funcion') { if (!document.querySelector('.ses')) location.replace('#' + (route || 'inicio')); return; }
    if (document.querySelector('.ses')) return; /* la sesión decide si se cierra */
    const id = parse().id;
    if (id !== route || wanted) { wanted = ''; render(); $('main').focus({ preventScroll: true }); }
  });
  Bis.on('closed', () => setTimeout(() => render(parse().id === route), 0));
  Bis.on('state', () => {
    if (!document.querySelector('.ses') && !document.querySelector('dialog[open]') && !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) status();
  });
  Bis.on('synced', () => { if (!document.querySelector('.ses') && !document.querySelector('dialog[open]')) render(true); });

  /* ═════════ Guardar archivos ═════════ */
  async function saveFile(filename, data) {
    const d = Bis.cloud.downloads;
    if (d) {
      try { await d.save({ filename, data }); return true; } catch (e) { return false; }
    }
    if (Bis.inClaude) return false;
    /* En el móvil, el menú Compartir deja guardarlo en Fotos o Archivos, o enviarlo */
    const f = new File([data], filename, { type: data.type });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
    }
    const url = URL.createObjectURL(data);
    const a = h('a', { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  }
  const canSave = () => !!Bis.cloud.downloads || !Bis.inClaude;

  /* ═════════ Ajustes ═════════ */
  Bis.settings = () => {
    const s = store.s;
    const check = (key, label, hint, cls = '') => h('label.switch' + cls, h('input', { type: 'checkbox', checked: !!s[key], onchange: (e) => store.set({ [key]: e.target.checked }) }), h('span', h('strong', label), h('span.sub', hint)));
    const name = h('input.field', { type: 'text', id: 'nombre', value: s.name || '', maxlength: '40', autocomplete: 'off', placeholder: 'Aparecerá en tu constancia', oninput: () => store.set({ name: name.value.trim() }) });
    const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
      const f = file.files[0];
      if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (data.v !== 1 || !data.cards || typeof data.cards !== 'object') throw new Error('formato');
        store.replace(data);
        m.close();
        render();
        ui.toast('Progreso recuperado');
      } catch (e) { msg.textContent = 'Ese archivo no es una copia de Bis.'; }
    } });
    const msg = h('p.sub', { 'aria-live': 'polite' });
    const both = Bis.cloud.tts && Bis.audio.hasBrowserVoice();
    const where = store.places.join(' y ');
    const m = ui.modal({
      title: 'Ajustes',
      body: h('div.prefs',
        h('div', h('label.lab', { for: 'nombre' }, 'Tu nombre'), name),
        h('div', h('p.lab', 'Objetivo diario'), ui.seg('Respuestas al día', [['10', '10'], ['20', '20'], ['40', '40']], String(s.goal), (v) => store.set({ goal: +v })), h('p.sub', 'respuestas al día')),
        both && h('div', h('p.lab', 'Voz'), ui.seg('Voz', [['claude', 'Claude'], ['browser', 'Navegador']], s.voice, (v) => store.set({ voice: v }))),
        check('auto', 'Leer en voz alta', 'Oirás cada frase al corregirla.', '.needs-voice'),
        check('sfx', 'Efectos de sonido', 'Campanillas y aplausos.'),
        h('div', h('p.lab', 'Copia de seguridad'), h('p.sub', { style: { 'margin-bottom': '10px' } }, where ? `Tu progreso se guarda ${where}.` : 'Este navegador no deja guardar datos. Haz una copia antes de cerrar la página.'),
          h('div.row', canSave() && h('button.btn.line', { type: 'button', onclick: async () => { msg.textContent = (await saveFile(`bis-progreso-${Bis.dayKey()}.json`, new Blob([JSON.stringify(store.s)], { type: 'application/json' }))) ? 'Copia guardada.' : 'No se ha guardado el archivo.'; } }, 'Guardar copia'),
            h('button.btn.line', { type: 'button', onclick: () => file.click() }, 'Recuperar copia'), file), msg),
        h('div', h('button.btn.quiet.small', { type: 'button', style: { margin: '0 0 0 -12px' }, onclick: async () => {
          if (await ui.confirm('¿Borrar todo tu progreso?', 'Se borrarán las escenas, el repaso y los récords. No se puede deshacer.', 'Borrar todo')) { store.reset(); m.close(); Bis.go('inicio'); ui.toast('Progreso borrado'); }
        } }, 'Borrar todo mi progreso'))),
      actions: [{ label: 'Listo' }],
      onClose: () => render(true),
    });
  };

  /* ═════════ Constancia ═════════ */
  async function draw(name, exam) {
    const W = 1600, H = 1130, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    try { await Promise.all(['400 90px "Alfa Slab One"', '700 40px Figtree', '500 30px Figtree', '700 40px "Roboto Slab"'].map((f) => document.fonts.load(f, 'Bé'))); } catch (e) { /* con letras del sistema */ }
    const INK = '#1c1320';
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
    /* tres telones */
    [['#f5b335', 'am', INK], ['#d9346b', 'is', '#fff'], ['#2a45d0', 'are', '#fff']].forEach(([bg, w, fg], i) => {
      const a = [0, 400, 960, W][i], b = [0, 400, 960, W][i + 1];
      x.fillStyle = bg; x.fillRect(a, 0, b - a, 330);
      x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = '400 200px "Alfa Slab One", Rockwell, serif';
      x.fillText(w, (a + b) / 2, 236);
    });
    x.fillStyle = INK; x.fillRect(0, 330, W, 46);
    for (let i = 0; i < 50; i++) { x.beginPath(); x.arc(16 + i * 32, 353, 7, 0, 7); x.fillStyle = '#ffd98a'; x.fill(); }
    x.fillStyle = INK; x.textAlign = 'left';
    x.font = '500 34px Figtree, sans-serif'; x.fillText('Constancia de práctica', 120, 490);
    let size = 104;
    const who = name || 'Sin nombre';
    do { x.font = `400 ${size}px "Alfa Slab One", Rockwell, serif`; size -= 4; } while (x.measureText(who).width > W - 240 && size > 40);
    x.fillText(who, 116, 610);
    x.font = '500 38px Figtree, sans-serif';
    x.fillText('ha superado la función de gala de «El verbo to be»', 120, 700);
    x.fillText(`con un ${exam.score} % de aciertos en ${exam.total} preguntas de los ocho actos del curso.`, 120, 754);
    x.font = '700 38px "Roboto Slab", serif'; x.fillText('am, is, are, was, were, be, been, being', 120, 850);
    x.fillStyle = '#5d5064'; x.font = '500 30px Figtree, sans-serif';
    x.fillText(Bis.longDate(exam.at), 120, 960);
    x.font = '500 26px Figtree, sans-serif';
    x.fillText('Documento personal, sin valor académico ni oficial.', 120, 1040);
    x.fillStyle = INK; x.textAlign = 'right'; x.font = '400 92px "Alfa Slab One", Rockwell, serif'; x.fillText('Bis', W - 116, 1040);
    return c;
  }
  Bis.certificate = async () => {
    const exam = store.s.exam;
    if (!exam) return;
    const name = h('input.field', { type: 'text', id: 'nombre-c', value: store.s.name || '', maxlength: '40', autocomplete: 'off', placeholder: 'Escribe tu nombre', oninput() { store.set({ name: name.value.trim() }); paint(); } });
    const pic = h('div.cert');
    const msg = h('p.sub', { 'aria-live': 'polite' });
    let canvas = null;
    async function paint() { canvas = await draw(store.s.name, exam); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `Constancia de práctica de ${store.s.name || 'sin nombre'}, ${exam.score} %`); pic.replaceChildren(canvas); }
    ui.modal({
      title: 'Tu constancia',
      wide: true,
      body: h('div.prefs', pic, h('div', h('label.lab', { for: 'nombre-c' }, 'Nombre'), name), msg),
      actions: [{ label: 'Cerrar', kind: 'line' }, ...(canSave() ? [{ label: 'Guardar imagen', run() {
        canvas.toBlob(async (b) => { msg.textContent = (await saveFile('constancia-bis.png', b)) ? 'Imagen guardada.' : 'No se ha guardado la imagen.'; }, 'image/png');
        return false;
      } }] : [])],
    });
    paint();
  };

  /* ═════════ App de escritorio ═════════ */
  async function desktop() {
    const d = Bis.cloud.desktop;
    if (!d) return;
    try {
      if (d.app && d.app.dock) {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const x = c.getContext('2d');
        await document.fonts.load('400 120px "Alfa Slab One"').catch(() => {});
        x.beginPath(); x.roundRect(10, 10, 236, 236, 54); x.clip();
        x.fillStyle = '#f5b335'; x.fillRect(0, 0, 90, 256);
        x.fillStyle = '#d9346b'; x.fillRect(90, 0, 76, 256);
        x.fillStyle = '#2a45d0'; x.fillRect(166, 0, 90, 256);
        x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 118px "Alfa Slab One", serif';
        x.fillText('Bis', 128, 138);
        d.app.dock.setIcon(c.toDataURL('image/png')).catch(() => {});
      }
    } catch (e) { /* se queda con el icono de serie */ }
    if (!d.install) return;
    const b = $('install');
    (async function paint() {
      const state = await d.install.state().catch(() => 'unavailable');
      const run = state === 'available' ? d.install.request : state === 'installed' && !d.app && d.install.open;
      b.hidden = !run;
      if (!run) return;
      b.querySelector('span').textContent = state === 'available' ? 'Instalar la app' : 'Abrir la app';
      b.onclick = () => run.call(d.install).then((r) => { if (r === 'failed' || r === 'unavailable') ui.toast('Ahora no se ha podido'); paint(); }, () => ui.toast('Ahora no se ha podido'));
    })();
  }
  Bis.on('cloud', (name) => { if (name === 'desktop') desktop(); });
  Bis.on('notice', (text) => ui.toast(text));

  /* ═════════ Teclado en pantalla ═════════ */
  /* En iPhone tapa la página en vez de encogerla: la sesión se ajusta a lo que queda a la vista */
  const vv = window.visualViewport, root = document.documentElement;
  function fit() {
    const up = vv.scale < 1.05 && root.clientHeight - vv.height > 140;
    root.classList.toggle('keys-up', up);
    root.style.setProperty('--vt', up ? vv.offsetTop + 'px' : '0px');
    root.style.setProperty('--vh', up ? vv.height + 'px' : '100%');
  }
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }

  /* ═════════ Arranque ═════════ */
  function start(data) {
    document.querySelectorAll('[data-ic]').forEach((e) => { e.innerHTML = icon(e.dataset.ic) + e.innerHTML; });
    if (data && data.stage) Bis.stage.state = data.stage;
    ui.sense();
    $('gear').onclick = $('gear2').onclick = () => Bis.settings();
    if (location.hash === '#funcion') history.replaceState(null, '', '#inicio');
    render();
    Bis.audio.connect();
    if (data && data.top) $('main').scrollTop = data.top;
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => { store.flush(); return { stage: { ...Bis.stage.state }, top: $('main').scrollTop }; });
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
