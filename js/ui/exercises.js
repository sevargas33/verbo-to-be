/* Bis · Ejercicios
   Bis.exercise(item, ctx) monta un ejercicio y devuelve:
     el      nodo con el enunciado y la zona de respuesta
     lead    instrucción
     typed   true si necesita el botón Comprobar (los demás se corrigen al tocar)
     ready() ¿hay algo que comprobar?     check() → resultado
     hint()  da una ayuda; false si no quedan
     paint(resultado)  deja el ejercicio en su estado final
   Resultado: { ok, soft, notes, best, tag, msg, given, words, bad }
   ctx: { change(), submit(), answer(resultado) } */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { h, en, rich, plain, shuffle, uniq, verbKey, grammar, grader } = Bis;
  const { icon } = Bis.art;
  const { flip, speaker } = Bis.ui;

  const gapOf = (s) => (s.match(/\{([^}]+)\}/) || [])[1];
  const fill = (s, x) => plain(s.replace(/\{[^}]+\}/, x === '—' ? '{—}' : x)).replace(/\s+/g, ' ').trim();
  const list = (x) => (x == null ? [] : Array.isArray(x) ? x : String(x).split('|'));

  /* Pone entre llaves las formas de «be» de una frase corriente, para vestirlas de color */
  function dress(s) {
    if (s.includes('{')) return s;
    return s.replace(/\b(?:am|is|are|was|were|be|been|being)(?:n't)?\b|(?<=\bI)'m\b|(?<=\b(?:you|we|they|You|We|They))'re\b|(?<=\b(?:[Hh]e|[Ss]he|[Ii]t|[Tt]hat|[Tt]here|[Ww]hat|[Ww]ho|[Ww]here|[Hh]ow|[Ww]hen|[Ww]hy))'s\b/gi, (m) => `{${m}}`);
  }

  /* La mayúscula inicial delataría la primera palabra; los nombres propios y la I la conservan */
  const STARTERS = /^(he|she|it|we|they|you|the|an?|my|your|his|her|our|their|this|that|these|those|there|is|are|am|was|were|will|be|have|has|what|where|who|whose|when|why|how|which|let|people|everybody|nobody|please|yes|no|sorry|hello|look|isn|aren|wasn|weren|won|don|can|children|dinner)(['\u2019,!].*)?$/i;

  const shake = (el) => { if (el.animate && !Bis.calm()) el.animate([0, -9, 8, -6, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340 }); };

  /* Frase con un hueco; el hueco no se separa de la puntuación que lo toca */
  function slotted(s, slot) {
    const i = s.indexOf('{'), j = s.indexOf('}');
    const a = s.slice(0, i), b = s.slice(j + 1);
    const pre = (a.match(/\S*$/) || [''])[0], post = (b.match(/^\S*/) || [''])[0];
    return h('p.q.en', { lang: 'en' }, a.slice(0, a.length - pre.length), h('span.keep', pre, slot, post), b.slice(post.length));
  }

  /* ---------- Pistas de texto ---------- */
  function ideas(sentence) {
    const out = [];
    const w = grammar.whoOf(sentence);
    const key = grammar.verbIn(sentence);
    if (w.who && !w.pron) out.push(`Cambia el sujeto por un pronombre: aquí equivale a [${w.who}].`);
    if (key === 'was' || key === 'were') out.push('Habla del pasado. {was}: [I], [he], [she], [it]. {were}: [you], [we], [they].');
    else if (key === 'be') out.push('Después de otro verbo, la forma es siempre la misma: {be}, o {been} detrás de [have].');
    else if (key) out.push('{am}: [I]. {is}: [he], [she], [it]. {are}: [you], [we], [they].');
    return out;
  }

  /* ---------- Campo de texto común ---------- */
  function writer(ctx, o = {}) {
    const t = h('textarea.field.en', {
      rows: o.rows || 2, id: 'respuesta', lang: 'en', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off',
      enterkeyhint: 'done', placeholder: 'Escribe en inglés', 'aria-label': 'Tu respuesta en inglés',
      oninput: () => ctx.change(),
      onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!e.repeat) ctx.submit(); } },
    });
    if (o.value) t.value = o.value;
    let stop = null;
    const mic = h('button.round.mic', {
      type: 'button', 'aria-label': 'Dictar la respuesta', title: 'Dictar la respuesta', html: icon('mic'),
      onclick() {
        if (stop) { stop(); return; }
        mic.classList.add('speaking');
        stop = Bis.audio.listen({ onText: (x) => { t.value = x; ctx.change(); }, onEnd: () => { stop = null; mic.classList.remove('speaking'); t.focus(); } });
      },
    });
    const box = h('div.writer', t, !o.noMic && mic);
    return {
      box, t,
      ready: () => !!t.value.trim(),
      hint(answers) {
        const next = grader.nextWord(t.value, answers);
        if (next === t.value.trim()) return false;
        t.value = next + ' ';
        ctx.change();
        t.focus();
        return 'Ya tienes la siguiente palabra.';
      },
      paint(r) {
        if (stop) stop();
        t.disabled = true;
        mic.hidden = true;
        if (!r.ok && r.words && r.words.length) {
          box.replaceChildren(h('p.given.en', { lang: 'en' }, r.words.map((w, i) => [i ? ' ' : '', r.bad && r.bad.has(i) ? h('mark', w) : w])));
        }
      },
      focus: () => t.focus({ preventScroll: false }),
    };
  }

  const TYPES = {
    /* ---------- Elegir la palabra ---------- */
    pick(item, ctx) {
      const right = gapOf(item.s);
      const all = uniq([...list(item.o)].concat(list(item.o).includes(right) ? [] : [right]));
      const opts = all.every((x) => /^(am|is|are|was|were)$/i.test(x)) ? all : shuffle(all);
      const slot = h('span.slot', { 'aria-label': 'hueco' });
      const btns = opts.map((o, i) => {
        const pure = /^(am|is|are|was|were|be|been|will be|isn't|aren't|wasn't|weren't)$/i.test(o.trim());
        return h('button.opt' + (pure ? '.v.v-' + verbKey(o) : ''), { type: 'button', lang: 'en', onclick: () => choose(i) }, o === '—' ? 'nada' : o.trim(), h('kbd', { 'aria-hidden': 'true' }, String(i + 1)));
      });
      const row = h('div.opts', btns);
      let done = false, gone = 0;
      const extra = ideas(item.s);
      function choose(i) {
        if (done || btns[i].disabled) return;
        done = true;
        const o = opts[i], ok = o === right;
        const given = fill(item.s, o), best = fill(item.s, right);
        const e = ok ? {} : grader.explain(given, best);
        ctx.answer({ ok, given, best: item.s, tag: e.tag, msg: item.why || e.msg || `Aquí va [${right === '—' ? 'nada' : right.trim()}], no [${o === '—' ? 'nada' : o.trim()}].`, why: ok && item.why, pick: i });
      }
      return {
        el: h('div.ex', slotted(item.s, slot), h('p.es', item.es), row),
        lead: 'Elige la palabra que falta',
        key: (n) => btns[n - 1] && choose(n - 1),
        hint() {
          const bad = opts.map((o, i) => i).filter((i) => opts[i] !== right && !btns[i].disabled);
          if (bad.length > 1) { const i = Bis.pick(bad); btns[i].disabled = true; gone++; return 'Una opción menos.'; }
          return extra.shift() || false;
        },
        paint(r) {
          btns.forEach((b, i) => { b.disabled = true; b.classList.toggle('dim', opts[i] !== right); });
          const b = btns[opts.indexOf(right)];
          if (!r.ok && r.pick != null) { btns[r.pick].classList.add('miss'); shake(btns[r.pick]); }
          flip([b], () => {
            b.querySelector('kbd').remove();
            if (right === '—') slot.remove(); else slot.replaceWith(b);
            b.classList.add('in');
          });
          row.classList.add('done');
        },
      };
    },

    /* ---------- Escribir la palabra que falta ---------- */
    gap(item, ctx) {
      const right = gapOf(item.s);
      const inp = h('input.gap', {
        type: 'text', id: 'respuesta', lang: 'en', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', enterkeyhint: 'done', 'aria-label': 'Palabra que falta',
        style: { width: Math.max(4, right.length + 1.5) + 'ch' },
        oninput: () => { inp.style.width = Math.max(4, right.length + 1.5, inp.value.length + 1) + 'ch'; ctx.change(); },
        onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (!e.repeat) ctx.submit(); } },
      });
      const extra = ideas(item.s);
      let first = false;
      return {
        el: h('div.ex', slotted(item.s, inp), h('p.es', item.es), item.hint && h('p.note', { html: rich(item.hint) })),
        lead: 'Escribe la palabra que falta',
        typed: true,
        ready: () => !!inp.value.trim(),
        focus: () => inp.focus(),
        check() {
          const given = fill(item.s, inp.value.trim());
          const r = grader.check(given, [plain(item.s)]);
          if (!r.ok && inp.value.trim().split(/\s+/).length === 1 && !r.msg) r.msg = `Aquí va [${right}].`;
          return { ...r, given, best: item.s, words: null, why: r.ok && item.why, msg: item.why && !r.ok && (r.tag === 'word' || !r.msg) ? item.why : r.msg };
        },
        hint() {
          if (extra.length) return extra.shift();
          if (first || right.length < 3) return false;
          first = true;
          inp.value = right.slice(0, 1);
          ctx.change();
          inp.focus();
          return `Empieza por «${right[0]}» y tiene ${right.length} ${right.includes("'") ? 'signos' : 'letras'}.`;
        },
        paint(r) {
          const v = h('span', { html: en(`{${right}}`) }).firstChild;
          inp.replaceWith(v);
          v.classList.add('in');
          if (!r.ok) v.after(h('s.was', inp.value.trim() || '…'));
        },
      };
    },

    /* ---------- Ordenar ---------- */
    order(item, ctx) {
      const s = plain(item.s);
      const end = (s.match(/[.?!]+$/) || ['.'])[0];
      const words = s.replace(/[.?!]+$/, '').split(' ');
      if (STARTERS.test(words[0])) words[0] = words[0].charAt(0).toLowerCase() + words[0].slice(1);
      let bank = words.concat(list(item.x));
      for (let i = 0; i < 6; i++) { const m = shuffle(bank); if (m.join(' ') !== words.join(' ')) { bank = m; break; } }
      const line = h('div.build', { 'aria-label': 'Tu frase' }), pool = h('div.pool', { 'aria-label': 'Palabras disponibles' });
      const stop = h('span.end.en', { 'aria-hidden': 'true' }, end);
      const tiles = bank.map((w) => h('button.tile', { type: 'button', lang: 'en', onclick: (e) => move(e.currentTarget, !e.detail) }, w));
      pool.append(...tiles);
      line.append(stop);
      const placed = () => tiles.filter((t) => t.parentNode === line).sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
      let locked = false;
      /* Al cambiar de sitio, la ficha pierde el foco: con teclado pasa a la siguiente disponible */
      function move(t, byKey) {
        if (locked) return;
        const i = [...pool.children].indexOf(t), held = byKey && document.activeElement === t;
        flip(tiles, () => (i < 0 ? pool.append(t) : line.insertBefore(t, stop)));
        Bis.audio.sfx.tick();
        ctx.change();
        if (held) { const n = i < 0 ? t : pool.children[Math.min(i, pool.children.length - 1)] || t; n.focus({ preventScroll: true }); }
      }
      const text = () => placed().map((t) => t.textContent).join(' ') + end;
      return {
        el: h('div.ex', h('p.say', item.es), line, pool),
        lead: 'Ordena las palabras',
        typed: true,
        ready: () => placed().length > 0,
        check() { const r = grader.check(text(), [s]); return { ...r, given: text(), why: r.ok && item.why, msg: item.why && !r.ok && r.tag === 'order' ? item.why : r.msg, best: s }; },
        hint() {
          const now = placed();
          let k = 0;
          while (k < now.length && now[k].textContent === words[k]) k++;
          if (k >= words.length) return false;
          flip(tiles, () => {
            now.slice(k).forEach((t) => pool.append(t));
            const t = tiles.find((x) => x.parentNode === pool && x.textContent === words[k]);
            line.insertBefore(t, stop);
          });
          ctx.change();
          return 'Colocada la siguiente palabra.';
        },
        key: (n) => pool.children[n - 1] && move(pool.children[n - 1]),
        back() { const p = placed(); if (p.length) move(p[p.length - 1]); },
        paint(r) {
          locked = true;
          pool.classList.add('done');
          tiles.forEach((t) => (t.disabled = true));
          line.classList.add(r.ok ? 'ok' : 'no');
        },
      };
    },

    /* ---------- Traducir ---------- */
    say(item, ctx) {
      const w = writer(ctx);
      return {
        el: h('div.ex', h('p.say', item.es), w.box),
        lead: item.ask || 'Dilo en inglés',
        typed: true, ready: w.ready, focus: w.focus, paint: w.paint,
        check: () => ({ ...grader.check(w.t.value, item.a, { form: item.form }), given: w.t.value }),
        hint: () => w.hint(item.a),
      };
    },

    /* ---------- Corregir ---------- */
    fix(item, ctx) {
      const w = writer(ctx, { value: item.bad, noMic: true });
      const reset = h('button.btn.quiet.small', { type: 'button', onclick: () => { w.t.value = item.bad; ctx.change(); w.focus(); } }, 'Volver a la frase original');
      reset.hidden = true;
      w.t.addEventListener('input', () => { reset.hidden = w.t.value === item.bad; });
      return {
        el: h('div.ex', h('p.say', item.es), w.box, reset),
        lead: 'Hay un error. Corrígelo',
        typed: true, paint: (r) => { reset.remove(); w.paint(r); },
        ready: () => w.ready() && w.t.value.trim() !== item.bad,
        focus() { w.focus(); w.t.setSelectionRange(w.t.value.length, w.t.value.length); },
        check() {
          const r = grader.check(w.t.value, item.a, { form: item.form });
          return { ...r, given: w.t.value, tag: r.ok ? '' : r.tag, why: r.ok && item.why, msg: r.msg || item.why };
        },
        hint: () => w.hint(item.a),
        /* Qué error tenía la frase: se cuenta también al acertar */
        lesson: () => item.why || grader.explain(item.bad, item.a[0]).msg,
      };
    },

    /* ---------- Dictado ---------- */
    hear(item, ctx) {
      if (!Bis.audio.canSpeak()) return TYPES.say({ ...item, a: [plain(item.s)], ask: 'Dilo en inglés' }, ctx);
      const w = writer(ctx, { noMic: true });
      const s = plain(item.s);
      const play = (slow) => (e) => Bis.audio.say(s, { slow, btn: e.currentTarget });
      const big = h('button.btn.play', { type: 'button', html: icon('sound'), onclick: play(false) }, 'Escuchar');
      let told = false;
      return {
        el: h('div.ex', h('div.plays', big, h('button.btn.line', { type: 'button', html: icon('slow'), onclick: play(true) }, 'Despacio')), w.box),
        lead: 'Escribe lo que oigas',
        typed: true, ready: w.ready, paint: w.paint,
        focus() { w.focus(); Bis.audio.say(s, { btn: big }); },
        check: () => ({ ...grader.check(w.t.value, [s]), given: w.t.value }),
        hint() {
          if (!told && item.es) { told = true; return `Significa: «${item.es}»`; }
          return w.hint([s]);
        },
      };
    },

    /* ---------- Transformar ---------- */
    turn(item, ctx) {
      const w = writer(ctx);
      const ask = {
        niega: 'Pásala a negativa', pregunta: 'Conviértela en pregunta', pasado: 'Pásala al pasado', futuro: 'Pásala al futuro', contrae: 'Escríbela con contracción',
        larga: 'Escríbela sin contracción', si: 'Responde que sí, con la respuesta corta', no: 'Responde que no, con la respuesta corta',
      }[item.ask];
      const reply = item.ask === 'si' || item.ask === 'no';
      return {
        el: h('div.ex', h('div.from' + (reply ? '.talkish' : ''), speaker(item.from), h('p.q.en', { lang: 'en' }, item.from)), w.box),
        lead: item.ask2 || ask,
        typed: true, ready: w.ready, focus: w.focus, paint: w.paint,
        check: () => ({ ...grader.check(w.t.value, item.a, { form: item.form }), given: w.t.value }),
        hint: () => w.hint(item.a),
      };
    },

    /* ---------- Elegir la respuesta ---------- */
    reply(item, ctx) {
      const all = list(item.o), right = all[0], opts = shuffle(all);
      let done = false;
      const btns = opts.map((o, i) => h('button.choice', { type: 'button', lang: 'en', onclick: () => choose(i) }, h('kbd', { 'aria-hidden': 'true' }, String(i + 1)), h('span.en', { html: en(o) })));
      function choose(i) {
        if (done || btns[i].disabled) return;
        done = true;
        const ok = opts[i] === right;
        const e = ok ? {} : grader.explain(opts[i], right);
        ctx.answer({ ok, given: opts[i], best: right, tag: e.tag, msg: item.why || e.msg, why: ok && item.why, pick: i });
      }
      return {
        el: h('div.ex', h('div.from.talkish', speaker(item.q), h('p.q.en', { lang: 'en', html: en(item.q) })), h('div.choices', btns)),
        lead: 'Elige la respuesta',
        key: (n) => btns[n - 1] && choose(n - 1),
        hint() {
          const bad = opts.map((o, i) => i).filter((i) => opts[i] !== right && !btns[i].disabled);
          if (bad.length < 2) return false;
          btns[Bis.pick(bad)].disabled = true;
          return 'Una opción menos.';
        },
        paint(r) {
          btns.forEach((b, i) => {
            b.disabled = true;
            b.classList.toggle('good', opts[i] === right);
            b.classList.toggle('dim', opts[i] !== right);
          });
          if (!r.ok && r.pick != null) { btns[r.pick].classList.add('miss'); shake(btns[r.pick]); }
        },
      };
    },

    /* ---------- Emparejar ---------- */
    match(item, ctx) {
      const L = shuffle(item.pairs.map((p, i) => i)), R = shuffle(item.pairs.map((p, i) => i));
      let a = null, b = null, bad = 0, left = item.pairs.length, slip = null;
      const mk = (side, i, n) => h('button.pair.' + side, { type: 'button', 'aria-pressed': 'false', 'data-n': n, lang: side === 'l' ? 'en' : 'es', onclick: () => tap(side, i) }, h('span' + (side === 'l' ? '.en' : ''), side === 'l' ? { html: en(item.pairs[i][0]) } : null, side === 'l' ? null : item.pairs[i][1]));
      const lb = {}, rb = {};
      L.forEach((i, n) => (lb[i] = mk('l', i, n + 1)));
      R.forEach((i, n) => (rb[i] = mk('r', i, L.length + n + 1)));
      const grid = h('div.match', L.map((i, n) => [lb[i], rb[R[n]]]));
      function tap(side, i) {
        const btn = (side === 'l' ? lb : rb)[i];
        if (btn.disabled) return;
        const old = side === 'l' ? a : b;
        if (old != null) (side === 'l' ? lb : rb)[old].setAttribute('aria-pressed', 'false');
        if (old === i) { if (side === 'l') a = null; else b = null; return; }
        btn.setAttribute('aria-pressed', 'true');
        if (side === 'l') a = i; else b = i;
        if (a == null || b == null) return;
        const x = lb[a], y = rb[b];
        x.setAttribute('aria-pressed', 'false');
        y.setAttribute('aria-pressed', 'false');
        if (a === b) {
          x.disabled = y.disabled = true;
          x.classList.add('good'); y.classList.add('good');
          left--;
          Bis.audio.sfx.tick();
        } else { bad++; slip = slip || a; shake(x); shake(y); }
        a = b = null;
        if (!left) ctx.answer({ ok: bad <= 1, soft: bad === 1, best: '', given: '', msg: bad > 1 ? 'Repásalas una vez más: saldrán otra vez al final.' : '', notes: bad === 1 ? ['Un solo tropiezo.'] : [] });
      }
      return {
        el: h('div.ex', grid), lead: 'Une cada frase con su pareja', hint: () => false,
        key: (n) => { const r = n - 1 - L.length; if (r < 0) tap('l', L[n - 1]); else if (r < R.length) tap('r', R[r]); },
        giveUp() { Object.values(lb).concat(Object.values(rb)).forEach((x) => (x.disabled = true)); return { ok: false, best: '', msg: '' }; },
        paint() {
          /* al terminar, las parejas quedan alineadas */
          const btns = Object.values(lb).concat(Object.values(rb));
          btns.forEach((x) => x.removeAttribute('data-n'));
          flip(btns, () => grid.replaceChildren(...L.flatMap((i) => [lb[i], rb[i]])));
        },
      };
    },

    /* ---------- Clasificar ---------- */
    sort(item, ctx) {
      const queue = shuffle(item.words);
      let bad = 0;
      const card = h('span.sorted.en', { lang: 'en', 'aria-live': 'polite' });
      const left = h('span.left');
      const bins = item.bins.map((b, i) => {
        const k = verbKey(b);
        const got = h('span.got.en', { lang: 'en' });
        return { b, got, el: h('button.bin' + (k ? '.v-' + k : ''), { type: 'button', lang: 'en', onclick: () => put(i) }, h('strong', b), got, h('kbd', { 'aria-hidden': 'true' }, String(i + 1))) };
      });
      function show() {
        card.textContent = queue[0][0];
        left.textContent = queue.length === 1 ? 'Última palabra' : `Quedan ${queue.length}`;
        if (card.animate && !Bis.calm()) card.animate([{ transform: 'translateY(-16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' });
      }
      function put(i) {
        if (!queue.length) return;
        const [w, b] = queue.shift();
        if (item.bins[i] === b) {
          bins[i].got.append((bins[i].got.textContent ? ', ' : '') + w);
          Bis.audio.sfx.tick();
        } else {
          bad++;
          queue.push([w, b]);
          shake(bins[i].el);
          Bis.audio.sfx.no();
          if (queue.length === 1) tell.textContent = '';
          tell.replaceChildren(...h('span', { html: rich(`[${w}] va con {${b}}.`) }).childNodes);
        }
        if (queue.length) return show();
        card.textContent = '';
        left.textContent = '';
        ctx.answer({ ok: bad <= 1, soft: bad === 1, best: '', given: '', msg: bad > 1 ? 'Volverá a salir al final, para fijarlo.' : '', notes: bad === 1 ? ['Un solo tropiezo.'] : [] });
      }
      const tell = h('p.note.tell', { 'aria-live': 'polite' });
      const el = h('div.ex', h('div.sortbox', card, left), tell, h('div.bins', bins.map((x) => x.el)));
      show();
      return {
        el, lead: 'Coloca cada palabra con su verbo', key: (n) => bins[n - 1] && put(n - 1), hint: () => false,
        giveUp() {
          queue.splice(0).forEach(([w, b]) => { const x = bins[item.bins.indexOf(b)]; x.got.append((x.got.textContent ? ', ' : '') + w); });
          return { ok: false, best: '', msg: '' };
        },
        paint() { tell.remove(); el.querySelector('.sortbox').hidden = true; bins.forEach((x) => { x.el.disabled = true; }); },
      };
    },

    /* ---------- Decirlo en voz alta ---------- */
    speak(item, ctx) {
      const s = plain(item.s);
      if (!Bis.audio.canListen()) return TYPES.say({ ...item, a: [s] }, ctx);
      let stop = null, tries = 0;
      const heard = h('p.heard.en', { lang: 'en', 'aria-live': 'polite' });
      const mic = h('button.btn.play', { type: 'button', onclick: toggle }, h('span', { html: icon('mic') }), h('span.lbl', 'Hablar'));
      const label = (t) => { mic.querySelector('.lbl').textContent = t; };
      function toggle() {
        if (stop) return stop();
        heard.textContent = tip.textContent = '';
        mic.classList.add('on');
        label('Te escucho… toca para acabar');
        stop = Bis.audio.listen({
          onText: (t) => { heard.textContent = t; if (score(t) === 1 && stop) stop(); },
          onEnd: (why, t) => {
            stop = null;
            mic.classList.remove('on');
            label('Repetir');
            judge(t || heard.textContent, why);
          },
        });
      }
      const score = (t) => {
        const A = grader.canon(s).t, ops = grader.align(grader.canon(t).t, A);
        return ops.filter((o) => o.op === '=').length / Math.max(A.length, ops.length);
      };
      function judge(t, why) {
        if (!t) {
          const gone = !Bis.audio.canListen();
          mic.disabled = gone;
          tip.textContent = gone ? 'Sin micrófono no se puede seguir así. Pulsa «Saltar» y harás las demás por escrito.' : why === 'rate_limited' || why === 'upstream_error' ? '' : 'No te he oído. Prueba más cerca del micrófono.';
          return;
        }
        tries++;
        const v = score(t);
        const G = grader.canon(t), miss = grader.align(G.t, grader.canon(s).t).filter((o) => o.op === '+' || o.op === 'x').map((o) => o.a);
        if (v >= 0.8 || tries >= 3) {
          ctx.answer({ ok: v >= 0.8, soft: v < 1 || tries > 1, best: s, given: t, msg: miss.length ? `No se ha entendido bien: ${uniq(miss).map((m) => `[${m}]`).join(', ')}. Escúchalo y repite.` : '', notes: v < 1 && miss.length ? [`Cuida un poco más: ${uniq(miss).map((m) => `[${m}]`).join(', ')}.`] : [] });
        } else {
          heard.replaceChildren(t);
          tip.replaceChildren(...h('span', { html: rich(`Casi. Presta atención a ${uniq(miss).map((m) => `[${m}]`).join(', ')} y repite.`) }).childNodes);
        }
      }
      const tip = h('p.note', { 'aria-live': 'polite' });
      return {
        el: h('div.ex', h('div.from', speaker(s, { slow: true }), h('p.q.en', { lang: 'en', html: en(dress(s)) })), h('p.es', item.es), mic, heard, tip),
        lead: 'Escúchalo y dilo en voz alta', hint: () => false,
        giveUp: () => { if (stop) stop(); return { ok: false, best: s, msg: '' }; },
        paint() { mic.hidden = true; tip.remove(); },
      };
    },
  };

  Bis.exercise = (item, ctx) => TYPES[item.t](item, ctx);
  Object.assign(Bis, { gapOf, fill, dress, shake });
})();
