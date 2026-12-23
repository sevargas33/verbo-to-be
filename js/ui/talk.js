/* Bis · Diálogos con ramas, improvisación con Claude y el apuntador (dudas sobre una frase) */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { h, en, rich, plain, shuffle, grammar, grader, store, dress } = Bis;
  const { icon, portrait } = Bis.art;
  const ui = Bis.ui;

  const wait = (ms) => new Promise((r) => setTimeout(r, Bis.calm() ? 0 : ms));
  function dots(ai) {
    const el = h('span.typing', { role: 'img', 'aria-label': 'Escribiendo' }, h('i'), h('i'), h('i'));
    /* Claude puede pensar un buen rato antes de escribir */
    if (ai) setTimeout(() => { if (el.isConnected) el.after(h('span.slow', 'Claude está pensando. A veces tarda un poco.')); }, 6000);
    return el;
  }

  /* ---------- Fallos de la IA, en palabras claras ---------- */
  const NO_AI = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
  function aiTrouble(e) {
    const code = e && e.code;
    if (NO_AI.includes(code)) {
      delete Bis.cloud.sample;
      Bis.emit('cloud', 'sample');
      return (code === 'not_granted' ? 'Sin permiso para usar Claude.' : 'Claude no está disponible en tu cuenta.') + ' Puedes seguir con el resto de la app.';
    }
    if (code === 'rate_limited') return e.reason === 'usage_limit' ? 'Has llegado al límite de uso de tu cuenta de Claude. Prueba más tarde.' : 'Demasiadas preguntas seguidas. Prueba dentro de un momento.';
    if (code === 'refused') return 'Claude no puede contestar a eso. Prueba con otra cosa.';
    if (code === 'session_expired') return 'Tu sesión de Claude ha caducado. Vuelve a entrar y prueba otra vez.';
    return 'No ha llegado la respuesta. Prueba otra vez.';
  }

  /* ═════════ El apuntador: dudas sobre la frase corregida ═════════ */
  /* El inglés de la respuesta lleva los colores de sus verbos, como en el resto de la app */
  const tidy = (text) => rich(String(text).replace(/\*\*/g, '').replace(/\u2019/g, "'").replace(/\[([^\]]+)\]/g, (m, x) => `[${dress(x)}]`));
  Bis.whisperer = ({ item, best, given, ok }) => {
    const root = h('div.whisper.ai');
    const open = h('button.btn.open', { type: 'button', html: icon('spark'), onclick: start }, 'Preguntar una duda');
    root.append(open);
    let stop = null;
    function start() {
      const f = h('input.field', { type: 'text', 'aria-label': 'Tu duda sobre la frase', placeholder: '¿Qué no te cuadra?', maxlength: '200', autocomplete: 'off' });
      const out = h('p.say-ai', { 'aria-live': 'polite' });
      const send = (q) => { if (q.trim()) ask(q.trim(), out); };
      const form = h('form', { onsubmit: (e) => { e.preventDefault(); send(f.value); f.value = ''; } }, f, h('button.btn', { type: 'submit' }, 'Preguntar'));
      const quick = h('div', { style: { display: 'flex', gap: '8px', 'flex-wrap': 'wrap' } },
        ['¿Por qué es así?', 'Dame otro ejemplo'].map((t) => h('button.btn.line', { type: 'button', onclick: () => send(t) }, t)));
      root.replaceChildren(quick, form, out);
      f.focus({ preventScroll: true });
      root.scrollIntoView({ block: 'nearest' });
    }
    async function ask(q, out) {
      const sample = Bis.cloud.sample;
      if (!sample) return;
      if (stop) stop.abort();
      const ctl = (stop = new AbortController());
      /* al pasar a la frase siguiente, la pregunta deja de gastar uso */
      const gone = setInterval(() => { if (!root.isConnected) ctl.abort(); }, 700);
      out.replaceChildren(dots(true));
      const prompt = `Eres el apuntador de una app para que hispanohablantes de nivel A1-A2 aprendan el verbo inglés «to be».
Frase correcta en inglés: ${JSON.stringify(best)}
${item.es ? `En español: ${JSON.stringify(item.es)}\n` : ''}${given && !ok ? `Lo que escribió la persona: ${JSON.stringify(given)}\n` : ''}Su duda: ${JSON.stringify(q)}

Responde en español, tuteando, en dos o tres frases cortas (60 palabras como máximo), sin saludo, sin listas y sin negritas.
Escribe siempre el inglés entre corchetes, así: [She is here].
Contesta solo a la duda. Si no tiene que ver con aprender inglés, dilo con amabilidad en una frase.`;
      try {
        const r = await sample(prompt, { signal: ctl.signal, onText: ({ text }) => { out.innerHTML = tidy(text); root.scrollIntoView({ block: 'nearest' }); } });
        out.innerHTML = tidy(r.text);
      } catch (e) {
        if (ctl.signal.aborted) return;
        const msg = aiTrouble(e);
        if (Bis.cloud.sample) out.textContent = msg; else Bis.emit('notice', msg); /* sin permiso, este bloque se oculta */
      } finally { clearInterval(gone); }
    }
    return root;
  };

  /* ═════════ Conversación: piezas comunes ═════════ */
  function room({ title, fig, onLeave, extra, opening, start }) {
    const ov = Bis.overlay({ title, cls: 'is-chat', onLeave });
    ov.title(title);
    ov.tools.append(Bis.autoButton('cada réplica'));
    ov.foot.className = 'ses-foot';
    const chat = h('div.chat', { 'aria-live': 'polite' });
    /* Presentación: quién, dónde y qué pasa, antes de abrir la conversación */
    ov.fill(h('div.opening', h('h2', title), opening));
    const go = h('button.btn', { type: 'button', onclick: () => { ov.fill(chat); start(); } }, 'Empezar', h('span', { html: icon('right') }));
    ov.foot.replaceChildren(h('div.foot-in', h('span.push'), go));
    go.focus({ preventScroll: true });
    const down = () => { ov.body.scrollTo({ top: ov.body.scrollHeight, behavior: Bis.calm() ? 'auto' : 'smooth' }); };
    const show = (line) => { const v = line && grammar.verbIn(line); ov.scene.set({ who: fig, verb: v, lit: !!v, beam: !!v, extra }); };
    show('');
    const pending = (ai) => {
      const b = h('div.b', dots(ai)), bub = h('div.bub', h('span', { html: portrait(fig) }), b);
      chat.append(bub);
      down();
      return { b, bub };
    };
    return {
      ov, chat, down, show, pending,
      /* Réplica del personaje, con traducción a la vista solo si se pide */
      async them(text, es, hold) {
        const { b } = hold || pending();
        if (!hold) await wait(550);
        const tr = h('p.es', { hidden: true }, es);
        const see = h('button.btn.quiet.small', { type: 'button', style: { margin: '2px 0 -8px -12px' }, onclick: () => { tr.hidden = false; see.remove(); } }, 'Traducir');
        b.replaceChildren(h('div', { style: { display: 'flex', gap: '4px', 'align-items': 'flex-start' } }, h('p.en', { lang: 'en', html: en(dress(text)), style: { flex: '1', 'padding-top': '8px' } }), ui.speaker(text, { who: fig })), es && see, es && tr);
        show(text);
        down();
        if (store.s.auto && Bis.audio.canSpeak()) Bis.audio.say(text, { who: fig, btn: b.querySelector('.round') });
        return b;
      },
      me(text) {
        const b = h('div.b', h('p.en', { lang: 'en' }, text));
        chat.append(h('div.bub.me', b));
        down();
        return b;
      },
    };
  }

  /* Campo para escribir una réplica */
  function composer({ placeholder, send, label }) {
    const t = h('textarea.field.en', {
      rows: 1, id: 'respuesta', lang: 'en', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'sentences', enterkeyhint: 'send', placeholder, 'aria-label': 'Tu réplica en inglés',
      onkeydown: (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); go(); } },
    });
    let stop = null;
    const mic = h('button.round.mic', {
      type: 'button', 'aria-label': 'Dictar', title: 'Dictar', html: icon('mic'), onclick() {
        if (stop) return stop();
        mic.classList.add('speaking');
        stop = Bis.audio.listen({ onText: (x) => { t.value = x; }, onEnd: () => { stop = null; mic.classList.remove('speaking'); t.focus(); } });
      },
    });
    const btn = h('button.btn', { type: 'button', onclick: go }, label || 'Decir');
    function go() { const v = t.value.trim(); if (v && !btn.disabled) { if (stop) stop(); send(v); } }
    return { el: h('div.writer', t, mic, btn), t, btn };
  }

  /* ═════════ Diálogos ═════════ */
  function talk(id) {
    const t = Bis.talks.find((x) => x.id === id);
    if (!t) return;
    let clean = 0, total = 0, over = false;
    const proper = !/^(Officer|Doctor|Local)$/.test(t.name);
    const role = t.role.charAt(0).toLowerCase() + t.role.slice(1);
    const r = room({
      title: t.title, fig: t.fig, opening: [h('p.where', t.place), h('p', t.intro), h('p', `Te habla ${proper ? t.name + ', ' : ''}${role}.`)], start: () => node(t.start),
      onLeave: () => over || !total || ui.confirm('¿Salir del diálogo?', 'Tendrás que empezar la conversación desde el principio.', 'Salir', 'Seguir'),
    });
    const { ov } = r;
    const foot = (...kids) => { ov.foot.replaceChildren(h('div.talkfoot', ...kids)); };

    async function node(key) {
      const n = t.nodes[key];
      foot(h('p.stagehand', `${proper ? t.name : t.role} está hablando…`));
      await r.them(n.en, n.es);
      if (!ov.open) return;
      if (n.end) return finish(n.end);
      total++;
      if (n.opts) options(n); else write(n.write);
      setTimeout(r.down, 60);
    }

    const mark = (ok, tag, ms) => { store.record({ item: {}, ok, grade: ok ? 3 : 1, tag, ms }); };

    function options(n) {
      let tries = 0;
      const t0 = Date.now();
      const why = h('p.why', { 'aria-live': 'polite', hidden: true });
      const list = shuffle(n.opts);
      const btns = list.map(([text, go, msg], i) => h('button.choice', {
        type: 'button', lang: 'en',
        onclick() {
          if (!go) {
            tries++;
            btns[i].disabled = true;
            btns[i].classList.add('miss');
            Bis.shake(btns[i]);
            Bis.audio.sfx.no();
            why.hidden = false;
            why.innerHTML = rich(msg);
            const right = n.opts.find((o) => o[1]);
            const e = grader.explain(text, right[0]);
            mark(false, e.tag, Date.now() - t0);
            return;
          }
          if (!tries) { clean++; mark(true, '', Date.now() - t0); }
          Bis.audio.sfx.ok();
          r.me(plain(text));
          node(go);
        },
      }, h('kbd', { 'aria-hidden': 'true' }, String(i + 1)), h('span.en', { html: en(text) })));
      foot(h('div.choices', btns), why);
      ov.onkey = (e) => { if (/^[1-9]$/.test(e.key) && btns[e.key - 1] && !btns[e.key - 1].disabled) { e.preventDefault(); btns[e.key - 1].click(); } };
    }

    function write(w) {
      let tries = 0;
      const t0 = Date.now();
      const why = h('p.why', { 'aria-live': 'polite', hidden: true });
      const c = composer({ placeholder: 'Escribe en inglés', send: judge });
      const give = h('button.btn.quiet.small', { type: 'button', style: { margin: '0' }, onclick: () => { tries++; c.t.value = plain(w.a[0]); c.t.focus(); why.hidden = false; why.innerHTML = rich(`Se puede decir así: [${w.a[0]}]`); } }, 'No lo sé');
      function judge(text) {
        const free = w.re && new RegExp(w.re).test(grader.canon(text).t.join(' '));
        const res = free ? { ok: true } : grader.check(text, w.a);
        if (res.ok) {
          if (!tries) { clean++; mark(true, '', Date.now() - t0); }
          Bis.audio.sfx.ok();
          const b = r.me(text);
          if (res.notes && res.notes.length) b.append(h('p.es', { html: rich(res.notes[0]) }));
          return node(w.go);
        }
        tries++;
        Bis.audio.sfx.no();
        Bis.shake(c.t);
        mark(false, res.tag, Date.now() - t0);
        why.hidden = false;
        why.innerHTML = rich(res.msg && !(w.re && res.tag === 'word') ? res.msg : tries > 1 ? `Prueba así: [${w.a[0]}]` : 'Casi. Revisa el sujeto y el verbo.');
      }
      foot(h('p', h('strong', w.ask)), c.el, why, give);
      ov.onkey = null;
      if (!matchMedia('(pointer: coarse)').matches) c.t.focus({ preventScroll: true });
    }

    function finish(title) {
      over = true;
      ov.onkey = null;
      const pct = Math.round((clean / total) * 100);
      store.edit((s) => { const p = s.talks[id] || { n: 0, b: 0 }; s.talks[id] = { n: p.n + 1, b: Math.max(p.b, pct), at: Date.now() }; });
      if (pct >= 60) Bis.audio.sfx.applause();
      const again = h('button.btn.line', { type: 'button', onclick: () => { ov.close(true); talk(id); } }, 'Repetir por otro camino');
      foot(h('h2', title), h('p.score', `${clean} de ${total} réplicas a la primera.`), h('div', { style: { display: 'flex', gap: '10px', 'flex-wrap': 'wrap' } }, h('button.btn', { type: 'button', onclick: () => ov.close() }, 'Volver'), again));
      setTimeout(r.down, 60);
    }
  }

  /* ═════════ Improvisación con Claude ═════════ */
  function improv(id) {
    const p = Bis.improv.find((x) => x.id === id);
    if (!p || !Bis.cloud.sample) return;
    const log = [], fixes = [];
    let busy = false, turns = 0, ctl = null, over = false, since = 0;
    const r = room({
      title: p.title, fig: p.fig, onLeave() { if (ctl) ctl.abort(); return true; },
      opening: [h('p', 'Aquí no hay guion: contesta lo que quieras, en inglés, y el personaje te seguirá.'), h('p', 'Si algo no suena bien, verás la corrección debajo de tu frase.')],
      start: open,
    });
    const { ov } = r;
    const why = h('p.why', { 'aria-live': 'polite', hidden: true });
    const c = composer({ placeholder: 'Contesta en inglés', send: turn });
    const end = h('button.btn.quiet.small', { type: 'button', style: { margin: '0' }, onclick: finish }, 'Terminar y ver mis correcciones');
    async function open() {
      ov.foot.replaceChildren(h('div.talkfoot', h('p.stagehand', 'Escucha primero')));
      await r.them(p.first, p.first_es);
      log.push(['Character', p.first]);
      since = Date.now();
      ov.foot.replaceChildren(h('div.talkfoot', c.el, why, end));
      if (!matchMedia('(pointer: coarse)').matches) c.t.focus({ preventScroll: true });
      r.down();
    }

    async function turn(text) {
      if (busy || over) return;
      busy = true;
      const ms = Date.now() - since;
      why.hidden = true;
      c.t.value = '';
      c.btn.disabled = true;
      const mine = r.me(text);
      log.push(['Learner', text]);
      const prompt = `You are playing ${p.who}, in a short role-play inside an app where Spanish speakers practise the English verb "to be" (level A1-A2).
Stay in character. Reply in simple, natural English: one or two short sentences, 20 words at most. Use forms of "to be" when they fit, and usually finish with an easy question.
If the learner writes in Spanish or seems lost, stay in character and make it easier. If they go off topic or say something inappropriate, bring the scene back kindly.

Also check only the learner's last line. If it has a real mistake of grammar, spelling or word order, give the corrected line and one very short reason in Spanish (12 words at most). Ignore capital letters and final punctuation. If it is fine, use null.

The conversation so far, as data:
${JSON.stringify(log.slice(-14).map(([w, t]) => ({ who: w, line: t })))}

Answer with JSON only:
{"reply": "your line in English", "reply_es": "the same line in Spanish", "fix": null}
or, when there is a mistake, "fix": {"better": "corrected line", "why": "motivo breve en español, con las palabras inglesas entre corchetes"}`;
      ctl = new AbortController();
      let res = null, bad = null;
      const hold = r.pending(true);
      try { res = await Bis.cloud.sample.json(prompt, { signal: ctl.signal, cache: false }); } catch (e) { bad = e; }
      if (!ov.open || over) return;
      busy = false;
      c.btn.disabled = false;
      if (!res || typeof res.reply !== 'string') {
        hold.bub.remove();
        log.pop();
        mine.closest('.bub').remove();
        c.t.value = text;
        why.hidden = false;
        why.textContent = aiTrouble(bad);
        if (!Bis.cloud.sample) c.btn.disabled = true;
        return;
      }
      const f = res.fix && typeof res.fix.better === 'string' && res.fix.better.trim() ? res.fix : null;
      const same = f && grader.rawWords(f.better).join(' ').toLowerCase() === grader.rawWords(text).join(' ').toLowerCase();
      if (f && !same) {
        mine.append(h('p.es', 'Mejor: ', h('span.en', { lang: 'en', html: en(dress(f.better)) })), f.why ? h('p.es', { html: tidy(f.why) }) : '');
        fixes.push({ said: text, better: f.better, why: String(f.why || '') });
      }
      turns++;
      store.record({ item: {}, ok: !f || same, grade: 3, tag: f && !same ? grader.explain(text, f.better).tag : '', ms });
      log.push(['Character', res.reply]);
      await r.them(res.reply, String(res.reply_es || ''), hold);
      since = Date.now();
      if (!matchMedia('(pointer: coarse)').matches) c.t.focus({ preventScroll: true });
    }

    function finish() {
      over = true;
      if (ctl) ctl.abort();
      r.chat.querySelectorAll('.typing').forEach((x) => x.closest('.bub').remove());
      const recap = h('section.recap',
        h('h2', turns ? 'Telón' : 'Otra vez será'),
        h('p.score', turns ? `${Bis.plural(turns, 'réplica', 'réplicas')}, ${fixes.length ? Bis.plural(fixes.length, 'corrección', 'correcciones') : 'sin una sola corrección'}.` : 'No has llegado a contestar.'),
        fixes.length ? h('ul.exs', fixes.map((f) => h('li', ui.speaker(f.better), h('div.t', h('p.en', { lang: 'en', html: en(dress(f.better)) }), h('p.es', 'Dijiste: ', h('span.en', { lang: 'en' }, f.said)), f.why && h('p.es', { html: tidy(f.why) }))))) : null);
      r.chat.append(recap);
      const back = h('button.btn', { type: 'button', onclick: () => ov.close() }, 'Volver');
      ov.foot.replaceChildren(h('div.foot-in', Bis.cloud.sample && h('button.btn.quiet', { type: 'button', onclick: () => { ov.close(true); improv(id); } }, 'Empezar otra vez'), h('span.push'), back));
      back.focus({ preventScroll: true });
      setTimeout(() => recap.scrollIntoView({ block: 'start', behavior: Bis.calm() ? 'auto' : 'smooth' }), 60);
    }
  }
  Bis.talk = talk;
  Bis.improvise = improv;
  Bis.room = room;
  Bis.composer = composer;
})();
