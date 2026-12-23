/* Bis · Contrarreloj: 60 segundos para poner el verbo que toca */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { h, store, verbKey } = Bis;
  const TIME = 60, LOSS = 2;

  Bis.rush = function (mode) {
    const G = Bis.pool.RUSH;
    let live = false, raf = 0;
    const ov = Bis.overlay({ title: 'Contrarreloj', onLeave() { cancelAnimationFrame(raf); live = false; return true; } });
    ov.title('Contrarreloj');
    ov.foot.className = 'ses-foot';

    /* ---------- Elegir modo ---------- */
    function lobby() {
      ov.scene.set({ who: 'you', verb: 'be', text: TIME + ' s', lit: true, beam: true });
      ov.fill(h('div.mys', h('h2', 'Contrarreloj'), h('p', { style: { 'font-size': '18px' } }, `Aparece un sujeto: elige su verbo. Tienes ${TIME} segundos y cada fallo te quita ${LOSS}.`),
        h('div.asks', Object.entries(G).map(([k, g]) => h('button.ask', { type: 'button', onclick: () => play(k) }, h('span', { lang: k === 'todo' ? 'es' : 'en', class: k === 'todo' ? '' : 'en' }, g.name),
          h('span', { style: { 'margin-left': 'auto', 'font-weight': '700' } }, store.s.best['rush-' + k] ? `Tu récord: ${store.s.best['rush-' + k]}` : 'Sin récord')))),
        h('p.note.keys-only', 'Con teclado, usa los números.')));
      ov.foot.replaceChildren();
      ov.onkey = null;
    }

    /* ---------- Partida ---------- */
    function play(k) {
      const g = G[k];
      let right = 0, bad = 0, run = 0, top = 0, left = TIME * 1000, last = performance.now(), lock = false, cur = null, prev = '';
      const missed = [];
      const clock = h('p.clock', { role: 'timer' }, String(TIME)), word = h('p.word.en', { lang: 'en', 'aria-live': 'assertive' }), time = h('p.time.en', { lang: 'en' }), tally = h('p.tally', { 'aria-live': 'off' });
      const keys = g.keys.map((v, i) => h('button.opt.v.v-' + verbKey(v), { type: 'button', lang: 'en', onclick: () => tap(i) }, v, h('kbd', { 'aria-hidden': 'true' }, String(i + 1))));
      ov.fill(h('div.rush', clock, h('div', word, time), h('div.keys' + (keys.length === 2 ? '.two' : ''), keys), tally));
      ov.foot.replaceChildren(h('div.foot-in', h('span.push'), h('button.btn.quiet', { type: 'button', onclick: () => done() }, 'Terminar ya')));
      ov.scene.set({ mystery: true, lit: false });
      ov.onkey = (e) => { if (/^[1-9]$/.test(e.key) && keys[e.key - 1] && !e.repeat) { e.preventDefault(); tap(+e.key - 1); } };
      live = true;
      next();
      count();
      raf = requestAnimationFrame(frame);

      function next() {
        do { cur = g.make(); } while (cur.text + (cur.time || '') === prev);
        prev = cur.text + (cur.time || '');
        word.textContent = Bis.grammar.cap(cur.text) + ' …';
        time.textContent = cur.time || '';
        keys.forEach((b) => b.classList.remove('miss'));
        lock = false;
      }
      function count() { tally.textContent = `${Bis.plural(right, 'acierto', 'aciertos')}${run >= 5 ? `, ${run} seguidos` : ''}`; }
      function frame(now) {
        if (!live || !ov.open) return;
        left -= Math.min(now - last, 500); /* con la pestaña oculta el reloj se para */
        last = now;
        const s = Math.max(0, Math.ceil(left / 1000));
        if (clock.textContent !== String(s)) { clock.textContent = s; clock.classList.toggle('low', s <= 10); }
        if (left <= 0) return done();
        raf = requestAnimationFrame(frame);
      }
      function tap(i) {
        if (lock || !live) return;
        const ok = g.keys[i] === cur.right;
        ov.scene.set({ who: cur.who, verb: verbKey(cur.right), text: cur.right === 'will be' ? 'be' : cur.right, lit: true, beam: ok });
        if (ok) { right++; run++; top = Math.max(top, run); Bis.audio.sfx.tick(); count(); return next(); }
        bad++;
        run = 0;
        left -= LOSS * 1000;
        missed.push({ best: `${Bis.grammar.cap(cur.text)} {${cur.right}} … ${cur.time || ''}`.trim(), given: '', msg: '' });
        lock = true;
        keys[i].classList.add('miss');
        Bis.shake(keys[i]);
        Bis.audio.sfx.no();
        count();
        setTimeout(() => live && next(), 700);
      }
      function done() {
        if (!live) return;
        live = false;
        cancelAnimationFrame(raf);
        ov.onkey = null;
        const old = store.s.best['rush-' + k] || 0, rec = right > old;
        store.edit((s) => { s.best['rush-' + k] = Math.max(old, right); const d = store.today(); d.n += Math.min(10, right + bad); d.ok += Math.min(10, right); });
        if (right) Bis.audio.sfx.applause();
        ov.scene.set({ who: 'they', verb: 'are', text: String(right), lit: true, beam: true });
        const seen = new Set();
        ov.fill(h('div.results', h('h2', rec && old ? 'Nuevo récord' : right >= 40 ? 'Qué velocidad' : right >= 20 ? 'Buen ritmo' : 'Calentando'),
          h('p.score', `${Bis.plural(right, 'acierto', 'aciertos')} y ${Bis.plural(bad, 'fallo', 'fallos')}. ${rec || !old ? '' : `Tu récord es ${old}. `}Tu mejor racha: ${top}.`),
          missed.length ? h('section.misses', h('h3', 'Se te han resistido'), h('ul.exs', missed.filter((m) => !seen.has(m.best) && seen.add(m.best)).slice(0, 8).map((m) => h('li', h('p.en', { lang: 'en', html: Bis.en(m.best) }))))) : null));
        const again = h('button.btn', { type: 'button', onclick: () => play(k) }, 'Otra vez');
        ov.foot.replaceChildren(h('div.foot-in', h('button.btn.quiet', { type: 'button', onclick: lobby }, 'Cambiar de modo'), h('span.push'), again));
        again.focus({ preventScroll: true });
      }
    }

    if (mode && G[mode]) play(mode); else lobby();
  };
})();
