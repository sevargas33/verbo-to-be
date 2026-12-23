/* Bis · El caso de la calavera
   intro → interrogatorio (cada pregunta se construye en inglés) → dos pistas que se contradicen → careo → dónde está → final */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { h, en, rich, plain, grammar, store, dress } = Bis;
  const { icon, portrait } = Bis.art;
  const ui = Bis.ui;

  Bis.solve = function () {
    const M = Bis.mystery;
    const asked = new Set((store.s.caseNotes || []).filter((id) => M.questions.some((q) => q.id === id)));
    const Q = (id) => M.questions.find((q) => q.id === id);
    let who = M.order[0], finished = false;

    const ov = Bis.overlay({
      title: M.title,
      onLeave() { if (asked.size && !finished) ui.toast('Tus notas quedan guardadas.'); return true; },
    });
    ov.title(M.title);
    ov.foot.className = 'ses-foot';

    const cast = (id) => M.cast[id];
    const stage = (id, line) => {
      const v = line ? grammar.verbIn(line) : '';
      ov.scene.set({ who: cast(id).fig, verb: v, lit: !!v, beam: !!v, extra: id === 'leo' ? 'no-skull' : '' });
    };
    const foot = (...kids) => ov.foot.replaceChildren(h('div.foot-in', ...kids));
    const btn = (text, run, kind) => h('button.btn' + (kind ? '.' + kind : ''), { type: 'button', onclick: run }, text);
    const voice = (id) => cast(id).fig;

    /* Lo que dice un personaje, con su traducción */
    function answer(id, line, es) {
      return h('div.answer', ui.speaker(line, { who: voice(id), slow: true }), h('p.en', { lang: 'en', html: en(dress(line)) }), h('p.es', es));
    }
    const speak = (id, line) => { if (store.s.auto && Bis.audio.canSpeak()) Bis.audio.say(line, { who: voice(id) }); };

    /* ---------- Planteamiento ---------- */
    function intro() {
      stage('nora', M.intro[0].en);
      ov.fill(h('div.mys', h('h2', 'Ha desaparecido la calavera'), M.intro.map((l) => answer(l.who, l.en, l.es)),
        h('p', 'Haz tus preguntas en inglés, lee bien las respuestas y busca a quien no dice la verdad.')));
      foot(h('span.push'), btn('Empezar la investigación', board));
      speak('nora', M.intro[0].en);
    }

    /* ---------- Interrogatorio ---------- */
    function board() {
      stage(who);
      const mine = M.questions.filter((q) => q.to === who);
      const seen = [...asked].length;
      const key = M.pair.every((id) => asked.has(id));
      ov.fill(h('div.mys',
        h('div.cast', { role: 'group', 'aria-label': 'A quién interrogas' }, M.order.map((id) => h('button', { type: 'button', 'aria-pressed': id === who, onclick: () => { who = id; board(); } },
          h('span', { html: portrait(cast(id).fig) }), h('span', cast(id).name, h('small', cast(id).role))))),
        h('div.asks', mine.map((q) => h('button.ask' + (asked.has(q.id) ? '.done' : ''), { type: 'button', onclick: () => (asked.has(q.id) ? replay(q) : build(q)) }, q.es, asked.has(q.id) && h('span', { html: icon('check'), style: { 'margin-left': 'auto' } })))),
        seen ? h('section', h('h3', { style: { 'margin-bottom': '10px' } }, `Tus notas (${seen})`), h('div.notes', [...asked].map((id) => h('div.clue', h('span', { html: portrait(cast(Q(id).to).fig) }), Q(id).clue)))) : null));
      foot(h('p', { style: { 'font-weight': '600' } }, key ? 'Tus notas ya esconden una contradicción.' : seen < 4 ? 'Interroga a toda la compañía.' : 'Aún falta algún testimonio.'), h('span.push'),
        seen >= 2 && btn('Señalar una contradicción', contradiction, key ? '' : 'line'));
    }

    function replay(q) {
      stage(q.to, q.en);
      ov.fill(h('div.mys', h('p.q.en', { lang: 'en', html: en(q.q) }), answer(q.to, q.en, q.tr)));
      foot(h('span.push'), btn('Volver', board));
    }

    /* La pregunta se construye con los mismos ejercicios del curso */
    function build(q) {
      const item = q.build === 'tiles' ? { t: 'order', s: q.q, es: q.es, x: q.x }
        : q.build === 'pick' ? { t: 'pick', s: q.q, es: q.es, o: q.o }
          : { t: 'say', es: q.es, a: q.a, ask: 'Escribe la pregunta en inglés' };
      challenge({
        item, title: `Pregúntale a ${cast(q.to).name}`, hint: q.hint, who: q.to, back: board,
        done() {
          asked.add(q.id);
          store.edit((s) => { s.caseNotes = [...asked]; });
          stage(q.to, q.en);
          ov.fill(h('div.mys', h('p.q.en', { lang: 'en', html: en(q.q) }), answer(q.to, q.en, q.tr),
            h('div.clue.new', h('span', { html: icon('pin') }), h('span', h('strong', 'Nueva nota. '), q.clue))));
          const go = btn('Seguir', board);
          foot(h('span.push'), go);
          go.focus({ preventScroll: true });
          speak(q.to, q.en);
        },
      });
    }

    /* Monta un ejercicio y deja repetirlo hasta que salga */
    function challenge({ item, title, hint, who: to, done, back }) {
      let misses = 0;
      const t0 = Date.now();
      const say = h('p.why', { 'aria-live': 'polite', style: { 'min-height': '28px', 'margin-top': '18px', 'font-weight': '600' } });
      const slot = h('div');
      let ex;
      const go = btn('Preguntar', () => ex.ready() && judge(ex.check()));
      const ctx = { change() { go.disabled = !(ex && ex.typed && ex.ready()); }, submit() { if (ex.ready()) judge(ex.check()); }, answer: (r) => judge(r) };
      function mountEx() {
        ex = Bis.exercise(item, ctx);
        slot.replaceChildren(ex.el);
        go.hidden = !ex.typed;
        ctx.change();
        ov.onkey = (e) => {
          const inField = /^(TEXTAREA|INPUT)$/.test(e.target.tagName);
          if (!inField && ex.key && /^[1-9]$/.test(e.key)) { e.preventDefault(); ex.key(+e.key); }
          else if (!inField && e.key === 'Backspace' && ex.back) { e.preventDefault(); ex.back(); }
          else if (!inField && e.key === 'Enter' && !e.repeat && ex.typed && ex.ready() && !e.target.closest('button')) { e.preventDefault(); judge(ex.check()); }
        };
        if (ex.focus && !matchMedia('(pointer: coarse)').matches) ex.focus();
      }
      function judge(r) {
        store.record({ item: {}, ok: r.ok, grade: r.ok ? 3 : 1, tag: r.tag, ms: Date.now() - t0 });
        if (r.ok) { Bis.audio.sfx.ok(); ov.onkey = null; return done(); }
        misses++;
        Bis.audio.sfx.no();
        Bis.shake(slot);
        say.innerHTML = rich(r.msg || (r.fine && misses < 2 ? 'El verbo está bien. Falla el resto de la frase.' : misses > 1 ? `Se dice así: [${plain(r.best || item.a[0])}]` : 'Todavía no. Revisa el verbo y el orden.'));
        if (!ex.typed) mountEx();
      }
      mountEx();
      stage(to);
      ov.fill(h('p.lead', title + (item.t === 'say' ? '. Escríbelo tú' : item.t === 'pick' ? '. Elige el verbo' : '. Ordena las palabras')), slot, hint && h('p.note', { style: { 'margin-top': '14px' } }, hint), say);
      ov.body.classList.add('is-ex');
      foot(back && btn('Volver', () => { ov.onkey = null; back(); }, 'quiet'),
        h('button.btn.line', { type: 'button', html: icon('whisper'), onclick() { const x = ex.hint(); say.innerHTML = rich(x || 'Aquí no hay más pistas.'); ctx.change(); } }, 'Pista'),
        h('span.push'), go);
      ctx.change();
    }

    /* ---------- Contradicción ---------- */
    function contradiction() {
      const sel = [];
      const say = h('p', { 'aria-live': 'polite', style: { 'font-weight': '600', 'min-height': '26px' } });
      const go = btn('Se contradicen', () => {
        if (M.pair.every((id) => sel.includes(id))) { Bis.audio.sfx.ok(); return confront(); }
        Bis.audio.sfx.no();
        say.textContent = M.pairWrong;
      });
      go.disabled = true;
      stage('nora');
      ov.fill(h('div.mys', h('h2', 'Dos notas que no encajan'), h('p', 'Elige las dos que no pueden ser verdad a la vez.'),
        h('div.notes', [...asked].map((id) => h('button.clue', {
          type: 'button', 'aria-pressed': 'false', onclick(e) {
            const b = e.currentTarget, at = sel.indexOf(id);
            if (at >= 0) { sel.splice(at, 1); b.setAttribute('aria-pressed', 'false'); }
            else if (sel.length < 2) { sel.push(id); b.setAttribute('aria-pressed', 'true'); }
            go.disabled = sel.length !== 2;
            say.textContent = '';
          },
        }, h('span', { html: portrait(cast(Q(id).to).fig) }), Q(id).clue))), say));
      foot(btn('Seguir interrogando', board, 'quiet'), h('span.push'), go);
    }

    function confront() {
      const c = M.confront;
      challenge({
        item: { t: 'say', es: '«No estabas en la cafetería.»', a: c.a }, title: 'Leo no dice la verdad. Díselo', who: 'leo',
        done() {
          stage('leo', "I wasn't in the café.");
          ov.fill(h('div.mys', answer('leo', c.en, c.es)));
          const go = btn('Entonces, ¿dónde está?', find);
          foot(h('span.push'), go);
          go.focus({ preventScroll: true });
          speak('leo', c.en);
        },
      });
    }

    function find() {
      const f = M.find;
      const say = h('p', { 'aria-live': 'polite', style: { 'font-weight': '600', 'min-height': '26px' } });
      stage('leo');
      ov.fill(h('div.mys', h('p.say', f.ask),
        h('div.choices', f.o.map(([text, ok, why]) => h('button.choice', {
          type: 'button', lang: 'en', onclick(e) {
            if (ok) { Bis.audio.sfx.ok(); return outro(); }
            e.currentTarget.disabled = true;
            Bis.audio.sfx.no();
            Bis.shake(e.currentTarget);
            say.textContent = why;
          },
        }, h('span.en', { html: en(dress(text)) })))), say,
        h('details', h('summary', { style: { 'font-weight': '700', cursor: 'pointer', padding: '10px 0' } }, 'Ver mis notas'), h('div.notes', [...asked].map((id) => h('div.clue', h('span', { html: portrait(cast(Q(id).to).fig) }), Q(id).clue))))));
      ov.foot.replaceChildren();
    }

    function outro() {
      const o = M.outro;
      finished = true;
      store.edit((s) => { s.caseSolved = Date.now(); s.caseNotes = []; });
      Bis.audio.sfx.applause();
      ov.scene.set({ who: 'it', verb: 'was', lit: true, beam: true });
      ov.fill(h('div.mys', h('h2', 'Caso resuelto'), answer('cat', o.en, o.es), answer('nora', o.last, o.last_es)));
      const go = btn('Volver', () => ov.close());
      foot(btn('Investigar otra vez', () => { ov.close(true); Bis.solve(); }, 'quiet'), h('span.push'), go);
      go.focus({ preventScroll: true });
    }

    if (asked.size) board(); else intro();
  };
})();
