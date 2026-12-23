/* Bis · Función en marcha
   Bis.overlay()   marco a pantalla completa: decorado, barra superior, cuerpo y pie
   Bis.session     motor de las sesiones: tarjetas, ejercicios, corrección, repetición y resultados */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { h, en, rich, plain, pick, shuffle, sample, grammar, grader, store } = Bis;
  const { icon } = Bis.art;
  const ui = Bis.ui;

  /* ═════════ Marco ═════════ */
  let current = null;
  function overlay({ title, cls = '', onLeave }) {
    if (current) current.close(true);
    const app = document.getElementById('app');
    const from = document.activeElement;
    const scene = Bis.stage.scenery();
    const bar = h('div.prog');
    const tools = h('div.ses-tools');
    const top = h('header.ses-top', h('button.round', { type: 'button', 'aria-label': 'Salir', title: 'Salir (Esc)', html: icon('close'), onclick: () => leave() }), bar, tools);
    const body = h('div.ses-body', { tabindex: '-1' }), foot = h('footer.ses-foot');
    const el = h('div.ses' + (cls ? '.' + cls : ''), { role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' }, h('div.ses-stage', scene.el), top, body, foot);
    const back = /^#[a-z0-9-]+$/.test(location.hash) && location.hash !== '#funcion' ? location.hash : '#inicio';
    let open = true;

    function close(silent) {
      if (!open) return;
      open = false;
      current = null;
      Bis.audio.stop();
      document.removeEventListener('keydown', keys, true);
      el.remove();
      app.inert = false;
      document.documentElement.classList.remove('in-ses');
      if (location.hash === '#funcion') location.replace(back);
      if (!silent) {
        Bis.emit('closed');
        if (from && from.isConnected) from.focus({ preventScroll: true });
      }
    }
    async function leave() {
      if (!open) return;
      if (onLeave && (await onLeave()) === false) {
        if (open && location.hash !== '#funcion') location.hash = 'funcion';
        return;
      }
      close();
    }
    function keys(e) {
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'Escape') { e.preventDefault(); leave(); return; }
      if (self.onkey) self.onkey(e);
    }
    document.addEventListener('keydown', keys, true);
    app.inert = true;
    document.body.append(el);
    document.documentElement.classList.add('in-ses');
    if (location.hash !== '#funcion') location.hash = 'funcion';
    el.focus({ preventScroll: true });

    const self = {
      el, scene, body, foot, tools, onkey: null, leave, close, get open() { return open; },
      /* marcas: 1 bien, .5 a medias, 0 fallo, null pendiente */
      bulbs(list, at) {
        bar.replaceChildren(...list.map((m, i) => h('i' + (m === 1 ? '.on' : m === 0.5 ? '.half' : m === 0 ? '.off' : '') + (i === at ? '.at' : ''))));
        bar.setAttribute('role', 'img');
        bar.setAttribute('aria-label', `${list.filter((m) => m != null).length} de ${list.length}`);
      },
      title(text) { bar.replaceChildren(h('p.ses-title', text)); bar.removeAttribute('role'); bar.removeAttribute('aria-label'); },
      fill(...kids) { body.classList.remove('is-ex'); body.replaceChildren(h('div.ses-in', ...kids)); body.scrollTop = 0; },
    };
    current = self;
    return self;
  }
  Bis.overlay = overlay;
  window.addEventListener('hashchange', () => { if (current && location.hash !== '#funcion') current.leave(); });

  /* Botón para leer siempre en voz alta */
  function autoButton(what = 'cada frase corregida') {
    const label = 'Leer en voz alta ' + what;
    const b = h('button.round.spk1', { type: 'button', 'aria-label': label, title: label, html: icon('sound'), onclick() { store.set({ auto: !store.s.auto }); paint(); ui.toast(store.s.auto ? 'Leeré en voz alta ' + what : 'Lectura automática desactivada'); } });
    const paint = () => b.setAttribute('aria-pressed', !!store.s.auto);
    paint();
    return b;
  }
  Bis.autoButton = autoButton;

  /* ═════════ Qué se ve en el escenario ═════════ */
  const PRON = /^(I|you|he|she|it|we|they)$/i;
  function castOf(item) {
    const s = item.s || (item.a && item.a[0]) || (item.o && Array.isArray(item.o) && item.o[0]) || '';
    const w = item.fig ? { who: item.fig, pron: true } : s ? grammar.whoOf(item.t === 'reply' ? item.q : s) : { who: null, pron: false };
    const hidden = (item.k === 'subj' && !item.fig) || (item.s && PRON.test(Bis.gapOf(item.s) || ''));
    const act = item.scene ? Bis.course.scene(item.scene).act : null;
    return { who: w.who, art: w.who ? null : act ? act.art : 'trajes', known: w.pron && !hidden, s };
  }

  const CHEERS = ['Bien', 'Exacto', 'Eso es', 'Perfecto', 'Bravo', 'Muy bien', 'Correcto'];
  let lastCheer = '';
  const cheer = () => { lastCheer = pick(CHEERS.filter((c) => c !== lastCheer)); return lastCheer; };

  /* ═════════ Motor ═════════ */
  /* o: { kind, id, title, learn, items, help, explain, again, stopRule, onDone, resume } */
  function start(o) {
    const opt = { help: true, explain: true, again: true, keep: true, ...o };
    const learn = opt.resume ? [] : opt.learn || [];
    let queue = opt.items.map((item, n) => ({ item, n, redo: false }));
    let marks = opt.items.map(() => null);
    let at = 0, misses = [], began = Date.now(), spent = 0, halted = false;
    if (opt.resume) {
      const r = opt.resume;
      marks = r.marks;
      queue = r.queue.map(([n, redo]) => ({ item: opt.items[n], n, redo: !!redo }));
      misses = r.misses || [];
      spent = r.spent || 0;
    }
    const ov = overlay({
      title: opt.title,
      cls: opt.cls,
      async onLeave() {
        if (halted || !marks.some((m) => m != null)) return true;
        if (opt.keep) { ui.toast('Guardado. Puedes seguir desde Inicio.'); return true; }
        return ui.confirm('¿Salir ahora?', 'Esta prueba no se guarda a medias. Si sales, tendrás que empezarla de nuevo.', 'Salir', 'Seguir');
      },
    });
    ov.tools.append(autoButton());

    /* ---------- Tarjetas de explicación ---------- */
    function card(i) {
      if (i >= learn.length) return next();
      const c = learn[i];
      ov.scene.set({ who: c.fig, art: c.art, verb: c.v, lit: true, beam: true });
      ov.bulbs(marks, -1);
      ov.fill(ui.block(c, { tag: 'h2' }));
      const go = h('button.btn', { type: 'button', onclick: () => card(i + 1) }, i === learn.length - 1 ? 'Empezar a practicar' : 'Continuar', h('span', { html: icon('right') }));
      ov.foot.className = 'ses-foot';
      ov.foot.replaceChildren(h('div.foot-in', i > 0
        ? h('button.btn.quiet', { type: 'button', onclick: () => card(i - 1) }, 'Atrás')
        : h('button.btn.quiet', { type: 'button', onclick: () => next() }, 'Ya me lo sé'), h('span.push'), go));
      ov.onkey = enter(go);
      ov.body.focus({ preventScroll: true });
    }
    const enter = (btn) => (e) => {
      if (e.key === 'Enter' && !e.repeat && !/^(BUTTON|TEXTAREA|INPUT|A)$/.test(e.target.tagName)) { e.preventDefault(); btn.click(); }
    };

    /* ---------- Ejercicio ---------- */
    function save() {
      if (!opt.keep || halted) return;
      store.live.set({
        kind: opt.kind, id: opt.id, title: opt.title, at: Date.now(), marks, misses, spent: spent + Date.now() - began,
        items: opt.items.map((it) => it.id || it), queue: queue.slice(at).map((q) => [q.n, q.redo ? 1 : 0]),
      });
    }

    function next() {
      if (at >= queue.length) return finish();
      save();
      const q = queue[at];
      /* sin micrófono, la pronunciación pasa a ser por escrito */
      if (q.item.t === 'speak' && !Bis.audio.canListen()) q.item = { ...q.item, t: 'say', a: [plain(q.item.s)] };
      const item = q.item;
      const cast = castOf(item);
      const told = item.t === 'speak' && grammar.verbIn(plain(item.s)); /* aquí la frase ya está a la vista */
      ov.scene.set(told ? { who: cast.who, art: cast.art, verb: told, lit: true } : cast.known ? { who: cast.who, lit: false } : cast.who ? { mystery: true, lit: false } : { art: cast.art, lit: false });
      ov.bulbs(marks, q.redo ? -1 : q.n);
      let helped = false, over = false;
      const t0 = Date.now();

      const ctx = {
        change() { checkBtn.disabled = !ex.ready(); },
        submit() { if (!over && ex.typed && ex.ready()) settle(ex.check()); },
        answer: (r) => settle(r),
      };
      const checkBtn = h('button.btn', { type: 'button', disabled: true, onclick: () => ctx.submit() }, 'Comprobar');
      const ex = Bis.exercise(item, ctx);
      const said = h('p.hint', { 'aria-live': 'polite' });
      const hintBtn = h('button.btn.line', { type: 'button', onclick: askHint, html: icon('whisper') }, 'Pista');
      const skipBtn = h('button.btn.quiet', { type: 'button', onclick: () => settle({ ...(ex.giveUp ? ex.giveUp() : {}), ok: false, skipped: true, best: item.s || (item.a && item.a[0]) || (item.t === 'reply' ? [].concat(item.o)[0] : ''), msg: item.why || '' }) }, item.t === 'speak' ? 'Saltar' : 'No lo sé');
      function askHint() {
        const x = ex.hint();
        if (!x) { hintBtn.disabled = true; if (!helped) said.textContent = 'Aquí no hay más pistas.'; return; }
        helped = true;
        said.innerHTML = rich(x);
        ctx.change();
      }
      ov.fill(h('p.lead', q.redo ? h('span.redo', 'Otra vez. ') : null, ex.lead), ex.el, said);
      ov.body.classList.add('is-ex');
      const noHint = !opt.help || /^(match|sort|speak)$/.test(item.t);
      ov.foot.className = 'ses-foot';
      ov.foot.replaceChildren(h('div.foot-in', skipBtn, !noHint && hintBtn, h('span.push'), ex.typed && checkBtn));
      ctx.change = () => { checkBtn.disabled = !(ex.typed && ex.ready()); };
      ctx.change();
      ov.onkey = (e) => {
        const inField = /^(TEXTAREA|INPUT)$/.test(e.target.tagName);
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (!inField && ex.key && /^[1-9]$/.test(e.key)) { e.preventDefault(); ex.key(+e.key); }
        else if (!inField && e.key === 'Backspace' && ex.back) { e.preventDefault(); ex.back(); }
        else if (!inField && e.key === 'Enter' && !e.repeat && ex.typed && ex.ready() && !e.target.closest('.ses-top, .ses-foot, .round, .tile')) { e.preventDefault(); ctx.submit(); }
      };
      if (ex.focus && !matchMedia('(pointer: coarse)').matches) ex.focus();
      else if (item.t === 'hear' && ex.focus && Bis.audio.canSpeak()) { const b = ov.body.querySelector('.play'); if (b) b.click(); }
      else ov.body.focus({ preventScroll: true });

      /* ---------- Corrección ---------- */
      function settle(r) {
        if (over) return;
        over = true;
        const ms = Date.now() - t0;
        const seen = item.id && store.s.cards[item.id];
        const grade = !r.ok ? 1 : helped || r.soft || q.redo ? 2 : seen && seen.n > 0 && !seen.bad ? 4 : 3;
        store.record({ item, ok: r.ok, grade, tag: r.tag, ms });
        const best = Bis.dress(r.best || '');
        if (!q.redo) marks[q.n] = r.ok ? (helped ? 0.5 : 1) : 0;
        if (!r.ok) {
          if (opt.again && !q.redo) queue.push({ item, n: q.n, redo: true });
          if (!q.redo && best) misses.push({ best, es: item.es || '', given: r.skipped ? '' : r.given || '', tag: r.tag || '', msg: r.msg || '' });
        }
        ex.paint(r);
        at++;
        ov.bulbs(marks, q.redo ? -1 : q.n);
        const verb = best && grammar.verbIn(best);
        ov.scene.set({ who: cast.who, art: cast.art, verb, lit: !!verb, beam: r.ok });
        if (!opt.quiet) Bis.audio.sfx[r.ok ? 'ok' : 'no']();
        if (opt.stopRule && opt.stopRule(marks, at)) queue.length = at;
        if (opt.quiet) { ov.onkey = null; save(); setTimeout(() => ov.open && next(), r.ok ? 420 : 520); return; }
        feedback(q, r, best, ex);
        save();
      }
    }

    function feedback(q, r, best, ex) {
      const item = q.item;
      const born = Date.now();
      const go = h('button.btn.go', { type: 'button', onclick: () => { if (Date.now() - born > 220) next(); } }, at >= queue.length ? 'Terminar' : 'Continuar');
      const lines = [];
      const lesson = r.ok && ex.lesson ? ex.lesson() : r.ok ? r.why : r.msg || (r.fine && 'El verbo está bien. Falla el resto de la frase.');
      const again = !r.ok && opt.again && !q.redo;
      if (opt.explain) {
        (r.notes || []).forEach((n) => lines.push(h('p', { html: rich(n) })));
        if (lesson) lines.push(h('p', { html: rich(lesson) }));
      }
      /* elegir, completar y contestar ya muestran la frase resuelta en el cuerpo */
      const showBest = best && (r.skipped || /^(say|turn|hear|order|fix)$/.test(item.t));
      const es = /^(turn|reply|hear)$/.test(item.t) ? item.es : '';
      ov.foot.className = 'ses-foot is-' + (r.ok ? 'ok' : 'no');
      ov.foot.replaceChildren(h('div.verdict', { role: 'status' },
        h('span.mark' + (r.ok ? '' : '.x'), { html: icon(r.ok ? 'check' : 'close') }),
        h('div.vd-text',
          h('p.vd-title', r.ok ? (r.soft ? 'Bien, con un detalle' : cheer()) : r.skipped ? 'Así se dice' : 'Todavía no'),
          showBest && h('p.vd-best.en', { lang: 'en', html: en(best) }),
          es && h('p.vd-es', es),
          lines,
          again && !lines.length && !best && h('p', 'Volverá a salir al final.'),
          best && opt.explain && Bis.whisperer && Bis.whisperer({ item, best: plain(best), given: r.skipped ? '' : r.given, ok: r.ok })),
        h('div.vd-side', best && ui.speaker(plain(best), { slow: true }), go)));
      ov.foot.animate && !Bis.calm() && ov.foot.firstChild.animate([{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'ease-out' });
      ov.onkey = enter(go);
      go.focus({ preventScroll: true });
      if (store.s.auto && best && Bis.audio.canSpeak()) Bis.audio.say(plain(best), { btn: ov.foot.querySelector('.spk .round') });
    }

    /* ---------- Final ---------- */
    function finish() {
      halted = true;
      store.live.clear();
      const done = marks.filter((m) => m != null);
      const good = done.filter((m) => m === 1).length, half = done.filter((m) => m === 0.5).length;
      const total = done.length, score = total ? (good + half * 0.5) / total : 0;
      const pct = Math.round(score * 100);
      const res = { good, half, total, pct, marks, misses, ms: spent + Date.now() - began, items: opt.items };
      const more = (opt.onDone && opt.onDone(res)) || {};
      store.flush();
      results(ov, { ...res, ...more, again: more.again === false ? null : () => start({ ...o, resume: null, learn: [], items: more.items || (opt.reload ? opt.reload() : opt.items) }) });
    }

    if (learn.length) card(0); else next();
    return ov;
  }

  /* ═════════ Resultados ═════════ */
  const RANK = [[95, 'Ovación en pie'], [80, 'Ovación'], [60, 'Aplausos'], [0, 'Buen ensayo']];
  function results(ov, r) {
    const rank = r.title || RANK.find(([p]) => r.pct >= p)[1];
    ov.scene.set({ who: r.fig || pick(['she', 'he', 'it', 'they', 'we']), verb: r.verb || 'be', text: 'Bis', lit: true, beam: true });
    ov.bulbs(r.marks, -1);
    if (r.pct >= 60 && !r.silent) Bis.audio.sfx.applause();
    const btns = (r.actions || []).map((a, i) => h('button.btn' + (i ? '.line' : ''), { type: 'button', onclick: () => { ov.close(!!a.stay); a.run && a.run(); } }, a.label));
    const seen = new Set();
    const list = r.misses.filter((m) => m.best && !seen.has(m.best) && seen.add(m.best));
    ov.fill(h('div.results',
      h('h2', rank),
      h('p.score', r.text || `${r.good} de ${r.total} a la primera. Has tardado ${Bis.mmss(r.ms)}.`),
      r.extra,
      list.length ? h('section.misses', h('h3', 'Para repasar'), h('ul.exs', list.slice(0, 8).map((m) => h('li', ui.speaker(plain(m.best)), h('div.t',
        h('p.en', { lang: 'en', html: en(m.best) }),
        m.given && h('p.es', 'Pusiste: ', h('span.en', { lang: 'en' }, plain(m.given))),
        m.msg && h('p.es', { html: rich(m.msg) })))))) : null));
    ov.foot.className = 'ses-foot';
    ov.foot.replaceChildren(h('div.foot-in',
      r.again && h('button.btn.quiet', { type: 'button', onclick: () => { ov.close(true); r.again(); } }, 'Repetir'),
      h('span.push'), btns.length ? btns.reverse() : h('button.btn', { type: 'button', onclick: () => ov.close() }, 'Volver')));
    const main = ov.foot.querySelector('.btn:last-child');
    main.focus({ preventScroll: true });
    ov.onkey = null;
  }

  /* ═════════ Repertorio de sesiones ═════════ */
  const course = () => Bis.course;
  const seenItems = () => Object.keys(store.s.cards).map((id) => course().item(id)).filter(Boolean);
  const loose = (it) => { const copy = { ...it }; delete copy.id; return copy; };

  /* Al repasar, el mismo contenido vuelve en un formato más exigente */
  function harder(it) {
    const c = store.s.cards[it.id];
    const n = c ? c.n - (c.bad || 0) : 0;
    if (it.t === 'pick' && n >= 2) {
      const r = Bis.gapOf(it.s);
      if (/^[a-z][a-z' ]{1,11}$/i.test(r) && !/[!?.] /.test(it.s.slice(0, it.s.indexOf('{')))) return { ...it, t: n >= 4 && plain(it.s).split(' ').length <= 9 && !/[,!?.] /.test(it.s) ? 'order' : 'gap' };
    }
    if (it.t === 'gap' && n >= 3 && plain(it.s).split(' ').length <= 9 && !/[,!?.] /.test(it.s)) return { ...it, t: Bis.audio.canSpeak() && n % 2 ? 'hear' : 'order' };
    return it;
  }

  const S = {
    start,

    scene(id) {
      const sc = course().scene(id);
      const nx = course().after(sc);
      start({
        kind: 'scene', id, title: sc.title, learn: sc.learn, items: sc.items,
        onDone(r) {
          store.edit((s) => { const p = s.scenes[id] || { b: 0, n: 0 }; s.scenes[id] = { b: Math.max(p.b, r.pct), n: p.n + 1, at: Date.now() }; });
          const actDone = sc.act.scenes.every((x) => store.s.scenes[x.id]);
          const actions = [];
          if (nx) actions.push({ label: nx.act === sc.act ? 'Siguiente escena' : 'Siguiente acto', stay: true, run: () => (nx.act === sc.act ? S.scene(nx.id) : Bis.go('acto-' + nx.act.n)) });
          actions.push({ label: nx ? 'Volver al acto' : 'Ir a la función de gala', run: () => Bis.go(nx ? 'acto-' + sc.act.n : 'progreso') });
          return {
            fig: sc.learn[0] && sc.learn[0].fig, actions,
            extra: h('p', actDone && sc.n === 4 ? 'Has completado las cuatro escenas del acto. Ya puedes probar el ensayo general.' : nx && nx.act === sc.act ? h('span', 'Ahora toca ', h('strong', nx.title), /[?!]$/.test(nx.title) ? ' ' : '. ', h('span', { html: rich(nx.goal) })) : null),
          };
        },
      });
    },

    review() {
      const ids = store.due().slice(0, 20);
      const extra = !ids.length;
      const pool = extra ? sample(seenItems(), 12).sort((a, b) => Bis.memory.recall(store.s.cards[a.id]) - Bis.memory.recall(store.s.cards[b.id])) : ids.map((id) => course().item(id));
      if (!pool.length) return ui.toast('Todavía no hay nada que repasar. Termina una escena primero.');
      start({
        kind: 'review', title: extra ? 'Repaso libre' : 'Repaso de hoy', items: pool.map(harder),
        onDone() {
          const left = store.due().length, nxt = store.nextDue(), when = nxt && Bis.inDays(nxt);
          return {
            again: false,
            actions: left ? [{ label: `Repasar ${Math.min(20, left)} más`, stay: true, run: S.review }, { label: 'Volver' }] : [{ label: 'Volver' }],
            extra: h('p', left ? `Te ${left === 1 ? 'queda' : 'quedan'} ${left} para hoy.` : when === 'hoy' ? 'Por ahora no queda nada. Algunas volverán hoy mismo, más tarde.' : when ? `No queda nada para hoy. El próximo repaso toca ${when}.` : ''),
          };
        },
      });
    },

    act(n) {
      const act = course().act(n);
      const draw = () => shuffle(act.scenes.flatMap((sc) => sample(sc.items.filter((x) => x.t !== 'match'), 3)));
      start({
        kind: 'act', id: 'acto-' + n, title: 'Ensayo general: ' + act.title, items: draw(), reload: draw, help: false, again: false,
        onDone(r) {
          const ok = r.pct >= 80, key = 'acto-' + n;
          store.edit((s) => { s.best[key] = Math.max(s.best[key] || 0, r.pct); });
          const nx = course().act(n + 1);
          return {
            title: ok ? 'Acto superado' : 'Casi a punto', extra: h('p', ok ? 'Dominas este acto sin pistas.' : 'Para superar el acto hace falta un 80 %. Repasa las frases de abajo y vuelve a intentarlo.'),
            actions: ok && nx ? [{ label: 'Ir al acto ' + nx.n, run: () => Bis.go('acto-' + nx.n) }, { label: 'Volver', run: () => Bis.go(key) }] : [{ label: 'Volver', run: () => Bis.go(key) }],
          };
        },
      });
    },

    /* Función de gala: 30 preguntas de todo el curso */
    exam() {
      const draw = () => shuffle(course().acts.flatMap((a, i) => sample(a.scenes.flatMap((s) => s.items).filter((x) => !/^(match|sort)$/.test(x.t) && (x.t !== 'hear' || Bis.audio.canSpeak())), i < 2 ? 3 : 4)));
      start({
        kind: 'exam', title: 'Función de gala', items: draw(), reload: draw, help: false, again: false, keep: false, explain: true,
        onDone(r) {
          const pass = r.pct >= 80;
          if (pass) store.edit((s) => { if (!s.exam || r.pct >= s.exam.score) s.exam = { score: r.pct, total: r.total, at: Date.now() }; });
          store.edit((s) => { s.best.gala = Math.max(s.best.gala || 0, r.pct); });
          return {
            title: pass ? 'Función superada' : 'La próxima será',
            text: `${r.pct} % de aciertos en ${r.total} preguntas.`,
            extra: h('p', pass ? 'Ya tienes tu constancia de práctica. La encontrarás en Progreso.' : 'Para superar la función hace falta un 80 %. Aquí tienes lo que ha fallado.'),
            actions: pass ? [{ label: 'Ver la constancia', run: () => { Bis.go('progreso'); setTimeout(() => Bis.certificate(), 60); } }, { label: 'Volver' }] : [{ label: 'Volver' }],
          };
        },
      });
    },

    /* Prueba de nivel: para cuando empieza a fallar */
    placement() {
      const ids = 'a1e2.1 a1e4.3 a2e3.2 a2e4.2 a3e3.6 a3e2.1 a4e3.4 a4e4.3 a5e1.6 a5e3.2 a6e1.7 a6e3.11 a7e1.6 a7e3.5 a8e2.7 a8e4.5'.split(' ');
      start({
        kind: 'place', title: 'Prueba de nivel', items: ids.map((id) => loose(course().item(id))).map((x, i) => ({ ...x, scene: course().item(ids[i]).scene })),
        help: false, again: false, keep: false, quiet: true,
        stopRule: (marks, at) => at >= 4 && marks.slice(at - 4, at).filter((m) => !m).length >= 3,
        onDone(r) {
          let act = 9;
          for (let a = 1; a <= 8; a++) { const m = r.marks.slice((a - 1) * 2, a * 2); if (m.some((x) => x !== 1)) { act = a; break; } }
          const all = act === 9, to = all ? 8 : act;
          store.set({ place: { act: to, at: Date.now() } });
          const a = course().act(to);
          return {
            title: all ? 'Te lo sabes todo' : to === 1 ? 'Empezamos por el principio' : 'Tu sitio es el acto ' + to,
            text: all ? 'Has acertado las 16. Ve directamente a la función de gala, o repasa el acto que quieras.' : `«${a.title}»: ${a.en}. ${to > 1 ? 'Lo anterior ya lo dominas, aunque puedes volver cuando quieras.' : 'En pocos minutos tendrás la base de todo lo demás.'}`,
            silent: false, misses: [], again: false, fig: 'you',
            actions: all ? [{ label: 'Ir a la función de gala', run: () => Bis.go('progreso') }, { label: 'Ver los actos', run: () => Bis.go('inicio') }]
              : [{ label: 'Empezar el acto ' + to, stay: true, run: () => S.scene('a' + to + 'e1') }, { label: 'Ahora no' }],
          };
        },
      });
    },

    /* Caza del error: frases con el fallo que más se repite */
    drill(tag) {
      const draw = () => {
        const real = shuffle(Object.values(course().items).filter((x) => x.t === 'fix' && bugOf(x) === tag)).slice(0, 8);
        const near = shuffle(Object.values(course().items).filter((x) => x.t === 'pick' && !real.some((r) => r.k === x.k && real.length > 5) && [].concat(x.o).some((o) => o !== Bis.gapOf(x.s) && grader.explain(Bis.fill(x.s, o), Bis.fill(x.s, Bis.gapOf(x.s))).tag === tag)));
        const mix = real.concat(near.slice(0, 10 - real.length));
        if (mix.length < 8) {
          /* pocas frases con ese fallo: se completa con otras de la misma habilidad */
          const ks = new Set(mix.map((x) => x.k));
          mix.push(...shuffle(Object.values(course().items).filter((x) => ks.has(x.k) && !mix.includes(x) && /^(turn|say|reply|gap|order)$/.test(x.t))).slice(0, 8 - mix.length));
        }
        return mix.map((x) => ({ ...loose(x), scene: x.scene, drill: tag }));
      };
      const items = draw();
      start({ kind: 'drill', id: tag, title: Bis.TAGS[tag].name, items, reload: draw, learn: [], onDone: () => ({ actions: [{ label: 'Volver' }] }) });
    },

    /* Dictado y pronunciación con frases ya vistas */
    voice(kind) {
      const draw = () => {
        const src = seenItems().length >= 10 ? seenItems() : course().act(1).scenes.flatMap((s) => s.items);
        return sample(src.filter((x) => x.s && plain(x.s).split(' ').length <= 9 && /^(pick|gap|order|hear)$/.test(x.t)), kind === 'speak' ? 8 : 10)
          .map((x) => ({ t: kind, s: x.s, es: x.es, k: x.k, scene: x.scene }));
      };
      start({ kind: kind === 'speak' ? 'voice' : 'dictation', id: kind, title: kind === 'speak' ? 'Pronunciación' : 'Dictado', items: draw(), reload: draw, onDone: () => ({ actions: [{ label: 'Volver' }] }) });
    },

    custom(o) {
      const draw = () => Bis.pool.generate(o);
      start({ kind: 'custom', title: 'A la carta', items: draw(), reload: draw, onDone: () => ({ actions: [{ label: 'Volver' }] }) });
    },

    skill(k) {
      const draw = () => {
        const all = course().bySkill(k);
        const w = (x) => (store.s.cards[x.id] ? Bis.memory.recall(store.s.cards[x.id]) : 0.5) + Math.random() * 0.3;
        return all.slice().sort((a, b) => w(a) - w(b)).slice(0, 12).map(harder);
      };
      start({ kind: 'skill', id: k, title: Bis.SKILLS[k].name, items: draw(), reload: draw, onDone: () => ({ actions: [{ label: 'Volver' }] }) });
    },

    /* Continuar una sesión que quedó a medias */
    resumable() {
      const v = store.live.get();
      if (!v || !v.queue || !v.queue.length || Date.now() - v.at > 3 * Bis.DAY) return null;
      const items = v.items.map((x) => (typeof x === 'string' ? course().item(x) : x));
      return items.every(Boolean) ? { ...v, items } : null;
    },
    resume() {
      const v = S.resumable();
      if (!v) return;
      const base = { scene: () => captured(() => S.scene(v.id)), act: () => captured(() => S.act(+v.id.slice(5))), review: () => captured(S.review), drill: () => captured(() => S.drill(v.id)), skill: () => captured(() => S.skill(v.id)) }[v.kind];
      const def = base && base();
      start({ ...(def || { onDone: () => ({ actions: [{ label: 'Volver' }] }) }), kind: v.kind, id: v.id, title: v.title, items: v.items, resume: v });
    },
  };

  /* Obtiene la configuración de una sesión sin abrirla */
  let trap = null;
  function captured(fn) { trap = {}; try { fn(); return trap.o || null; } finally { trap = null; } }
  const real = start;
  start = function (o) { if (trap) { trap.o = o; return null; } return real(o); };
  S.start = start;

  const bugs = {};
  function bugOf(it) {
    if (!(it.id in bugs)) bugs[it.id] = grader.check(it.bad, it.a, { form: it.form }).tag || '';
    return bugs[it.id];
  }
  S.bugs = () => {
    const n = {};
    Object.values(course().items).forEach((x) => { if (x.t === 'fix') { const t = bugOf(x); if (Bis.TAGS[t]) n[t] = (n[t] || 0) + 1; } });
    return n;
  };

  Bis.session = S;
})();
