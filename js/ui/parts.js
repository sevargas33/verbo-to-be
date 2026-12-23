/* Bis · Piezas de interfaz compartidas */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { h, rich, en, verbKey, plain } = Bis;
  const { icon } = Bis.art;

  /* ---------- Voz ---------- */
  function sayButton(name, label, text, o, slow) {
    return h('button.round', {
      type: 'button', 'aria-label': label, title: label, html: icon(name),
      onclick(e) {
        const b = e.currentTarget;
        if (b.classList.contains('speaking')) return Bis.audio.stop();
        Bis.audio.say(typeof text === 'function' ? text() : text, { who: o.who, slow, btn: b });
      },
    });
  }
  const speaker = (text, o = {}) => h('span.spk', sayButton('sound', 'Escuchar', text, o, false), o.slow && sayButton('slow', 'Escuchar despacio', text, o, true));

  /* ---------- Animación FLIP: los nodos viajan de su sitio viejo al nuevo ---------- */
  function flip(nodes, change, arc) {
    const from = nodes.map((n) => (n.isConnected ? n.getBoundingClientRect() : null));
    change();
    if (Bis.calm()) return;
    nodes.forEach((n, i) => {
      if (!n.isConnected || !n.animate) return;
      const b = n.getBoundingClientRect(), a = from[i];
      if (!a) {
        n.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
        return;
      }
      const dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      const jump = arc && arc(n) ? -Math.min(54, 18 + Math.abs(dx) * 0.2) : 0;
      n.animate([
        { transform: `translate(${dx}px, ${dy}px)` },
        { transform: `translate(${dx / 2}px, ${dy / 2 + jump}px)`, offset: 0.5 },
        { transform: 'none' },
      ], { duration: 460, easing: 'cubic-bezier(.3,.7,.2,1)' });
    });
  }

  /* ---------- Bloques de explicación (tarjetas y gramática) ---------- */
  const mark = (ok) => h('span.mark' + (ok ? '' : '.x'), { html: icon(ok ? 'check' : 'close') });
  const duel = (pair) => h('div.duel',
    h('p', mark(false), h('span.no', { lang: 'en' }, plain(pair[0]))),
    h('p', mark(true), h('span', { lang: 'en', html: en(pair[1]) })));

  /* Frase que se convierte en pregunta al pulsar */
  function flipDemo([subject, verb, rest]) {
    const v = plain(verb), key = verbKey(v);
    const isVerb = verb.includes('{');
    const S = h('span.tile', { lang: 'en' }, subject);
    const V = h('span.tile' + (isVerb ? '.v.v-' + key : ''), { lang: 'en' }, v);
    const R = h('span.tile', { lang: 'en', html: en(rest) });
    const row = h('div.flip', S, V, R);
    let asks = false;
    const btn = h('button.btn.line', { type: 'button', onclick: swap });
    const low = (s) => (s === 'I' ? s : s.charAt(0).toLowerCase() + s.slice(1));
    function paint() {
      S.textContent = asks ? low(subject) : subject;
      V.textContent = asks ? v.charAt(0).toUpperCase() + v.slice(1) : v;
      R.innerHTML = en(rest) + (asks ? '?' : '.');
      btn.textContent = asks ? 'Volver a la frase' : 'Hacer la pregunta';
    }
    function swap() {
      asks = !asks;
      flip([S, V, R], () => { paint(); row.insertBefore(asks ? V : S, asks ? S : V); }, (n) => n === V);
      Bis.audio.sfx.tick();
    }
    paint();
    return h('div.blk-flip', { style: { display: 'grid', gap: '14px', 'justify-items': 'start' } }, row, btn);
  }

  function table(cols, rows) {
    return h('div.scroll', h('table.tbl',
      h('thead', h('tr', cols.map((c) => h('th', { html: rich(c) })))),
      h('tbody', rows.map((r) => h('tr', r.map((c) => h('td', { html: rich(c) })))))));
  }

  function block(b, o = {}) {
    return h('section.blk',
      b.h && h(o.tag || 'h3', { html: rich(b.h) }),
      (b.p || []).map((p) => h('p', { html: rich(p) })),
      b.flip && flipDemo(b.flip),
      b.gloss && h('dl.gloss', b.gloss.map(([es, x]) => h('div', h('dt', es), h('dd', { lang: 'en', html: en(x) })))),
      b.ex && h('ul.exs', b.ex.map(([x, es]) => h('li', speaker(x), h('div.t', h('p.en', { lang: 'en', html: en(x) }), h('p.es', es))))),
      b.cols && table(b.cols, b.rows),
      b.bad && duel(b.bad),
      b.bad2 && duel(b.bad2),
      b.tip && h('p.tip', { html: rich(b.tip) }));
  }

  /* ---------- Bombillas de progreso ---------- */
  function bulbs(states, label) {
    return h('span.bulbs', { role: 'img', 'aria-label': label }, states.map((s) => h('i' + (s === 1 ? '.on' : s > 0 ? '.half' : ''))));
  }

  /* ---------- Diálogo modal ---------- */
  function modal({ title, body, actions, onClose, wide }) {
    const d = h('dialog.modal' + (wide ? '.wide' : ''), { 'aria-label': title });
    const done = (v) => { if (d.open) d.close(); d.remove(); if (onClose) onClose(v); };
    Bis.add(d, [h('h2', title), body,
      h('div.acts', actions.map((a) => h('button.btn' + (a.kind ? '.' + a.kind : ''), { type: 'button', onclick: () => { if (!a.run || a.run() !== false) done(a.value); } }, a.label)))]);
    d.addEventListener('cancel', (e) => { e.preventDefault(); done(null); });
    document.body.append(d);
    d.showModal();
    return { el: d, close: done };
  }
  const confirm = (title, text, yes, no = 'Cancelar') => new Promise((res) => {
    modal({ title, body: h('p', text), actions: [{ label: no, kind: 'line', value: false }, { label: yes, value: true }], onClose: (v) => res(!!v) });
  });

  /* ---------- Aviso breve ---------- */
  let t = 0;
  function toast(text) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('on');
    clearTimeout(t);
    t = setTimeout(() => el.classList.remove('on'), Math.max(3200, text.length * 80));
  }

  /* Selector por segmentos accesible con flechas */
  function seg(label, options, value, onpick) {
    const el = h('div.seg', { role: 'radiogroup', 'aria-label': label });
    const btns = options.map(([v, text]) => h('button', {
      type: 'button', role: 'radio', 'data-v': v, onclick: () => { set(v); onpick(v); },
    }, text));
    el.append(...btns);
    function set(v) {
      value = v;
      btns.forEach((b) => { const on = b.dataset.v === String(v); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    }
    el.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      e.stopPropagation();
      const i = (btns.findIndex((b) => b.tabIndex === 0) + d + btns.length) % btns.length;
      btns[i].click();
      btns[i].focus();
    });
    set(value);
    el.set = set;
    return el;
  }

  /* Clases globales según lo que haya disponible */
  function sense() {
    const c = document.documentElement.classList;
    c.toggle('mute', !Bis.audio.canSpeak());
    c.toggle('deaf', !Bis.audio.canListen());
    c.toggle('no-ai', !Bis.cloud.sample);
  }
  Bis.on('voice', sense);
  Bis.on('cloud', sense);

  Bis.ui = { speaker, flip, block, duel, mark, table, bulbs, modal, confirm, toast, seg, sense };
})();
