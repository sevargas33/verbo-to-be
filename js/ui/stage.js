/* Bis · El escenario
   scenery()  decorado de las sesiones: un personaje, un telón y la palabra gigante que baja al acertar
   mount(el)  escenario de la portada: los siete personajes bajo los tres telones (am, is, are),
              con tiempo y forma. Al pasar a pasado los telones se funden en dos; en futuro, en uno. */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { h, grammar, en, esc } = Bis;
  const { figure, poster } = Bis.art;

  const FLAT = { am: 'am', is: 'is', was: 'is', are: 'are', were: 'are', be: 'be' };

  /* ---------- Decorado de sesión ---------- */
  function scenery() {
    const word = h('span.scn-word'), fig = h('div.scn-fig');
    const el = h('div.scn', { 'aria-hidden': 'true' }, h('div.scn-flat'), word, h('div.scn-beam'), fig, h('div.scn-floor'));
    let key = '';
    function set({ who, art, mystery, verb, lit, beam, text, extra }) {
      const k = who ? 'w' + who + (extra || '') : art ? 'a' + art : mystery ? '?' : '';
      if (k !== key) {
        key = k;
        fig.className = 'scn-fig' + (who ? '' : art ? ' is-art' : ' is-q') + (extra ? ' ' + extra : '');
        fig.innerHTML = who ? figure(who) : art ? poster(art) : mystery ? '<b>?</b>' : '';
        if (fig.animate && !Bis.calm()) fig.animate([{ transform: 'translateY(26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
      el.dataset.v = FLAT[verb] || '';
      el.dataset.lit = lit ? '1' : '0';
      el.dataset.beam = beam ? '1' : '0';
      if (lit && verb) {
        word.textContent = text || verb;
        word.style.setProperty('--n', word.textContent.length);
      }
    }
    set({ mystery: true });
    return { el, set };
  }

  /* ---------- Escenario de la portada ---------- */
  const LINES = {
    I: { rest: 'on stage', es: ['estar', '', 'en el escenario'] },
    he: { rest: 'the king', es: ['ser', 'Él', 'el rey'] },
    she: { rest: 'the queen', es: ['ser', 'Ella', 'la reina'] },
    it: { rest: 'hungry', es: ['tener', 'La gata', 'hambre'] },
    you: { rest: 'in the audience', es: ['estar', '', 'en el público'] },
    we: { rest: 'friends', es: ['ser', '', 'amigos'] },
    they: { rest: 'famous', es: ['ser', '', 'famosos'] },
  };
  const ORDER = ['I', 'he', 'she', 'it', 'you', 'we', 'they'];
  const LABEL = { I: 'Yo', he: 'Él', she: 'Ella', it: 'Una cosa o un animal', you: 'Tú, usted, ustedes', we: 'Nosotros', they: 'Ellos, ellas' };
  let mem = { who: 'she', tense: 'present', form: 'aff' };

  function mount(root) {
    const st = mem;
    const words = [['am', 'am'], ['is', 'is'], ['are', 'are'], ['was', 'was'], ['were', 'were'], ['be', 'will be'], ['be2', 'will be']]
      .map(([k, t]) => h('span.word.w-' + k, { 'aria-hidden': 'true' }, t));
    const signs = [1, 2, 3].map((n) => h('span.sign.s-' + n, { 'aria-hidden': 'true' }));
    const beam = h('span.beam', { 'aria-hidden': 'true' });
    const actors = ORDER.map((w) => h('button.actor.a-' + w, { type: 'button', 'data-who': w, 'aria-label': `${w}: ${LABEL[w]}`, onclick: () => pick(w), html: figure(w) + `<b>${w}</b>` }));
    const set = h('div.set', ['am', 'is', 'are'].map((k) => h('span.flat.f-' + k, { 'aria-hidden': 'true' })), words, signs, beam, h('span.floor', { 'aria-hidden': 'true' }), actors);

    const line = h('p.marq-line', { lang: 'en', 'aria-live': 'polite' });
    const es = h('p.marq-es'), short = h('p.marq-short');
    const tiles = {};
    const tile = (role) => (tiles[role] = tiles[role] || h('span.mt.mt-' + role));
    const marq = h('div.marq',
      h('div.marq-box', line, h('div.marq-sub', h('div', es, short), Bis.ui.speaker(() => sentence(), { who: st.who, slow: true }))));

    const segT = Bis.ui.seg('Tiempo', [['past', 'Pasado'], ['present', 'Presente'], ['future', 'Futuro']], st.tense, (v) => { st.tense = v; paint(); });
    const segF = Bis.ui.seg('Forma', [['aff', 'Afirma'], ['neg', 'Niega'], ['ask', 'Pregunta']], st.form, (v) => { st.form = v; paint(); });
    const el = h('div.stage', set, marq);
    root.append(h('div.stage-ctl', segT, segF), el);

    const sentence = (o) => grammar.say({ who: st.who, tense: st.tense, form: st.form, rest: LINES[st.who].rest, ...o });
    function pick(w) {
      if (st.who === w) return;
      st.who = w;
      Bis.audio.sfx.tick();
      paint();
    }

    /* Piezas del rótulo, con papel fijo para poder moverlas: sujeto, auxiliar, verbo, not, resto */
    function parts() {
      const list = grammar.pieces(st.who, st.tense, st.form, false);
      const out = list.map((p) => {
        if (p === '$') return ['s', st.who];
        if (p === 'not') return ['n', 'not'];
        if (p.includes('{')) return ['v', Bis.plain(p)];
        const m = p.match(/^(\w+)( not)?$/);
        return m && m[2] ? [['a', m[1]], ['n', 'not']] : ['a', p];
      }).flatMap((x) => (Array.isArray(x[0]) ? x : [x]));
      out[0] = [out[0][0], grammar.cap(out[0][1])];
      out.push(['r', LINES[st.who].rest + (st.form === 'ask' ? '?' : '.')]);
      return out;
    }

    function paint(first) {
      Object.assign(el.dataset, { tense: st.tense, form: st.form, who: st.who });
      actors.forEach((a) => a.setAttribute('aria-pressed', a.dataset.who === st.who));
      signs.forEach((s) => { if (st.form !== 'aff') s.textContent = st.form === 'neg' ? 'not' : '?'; });
      const list = parts(), nodes = list.map(([r]) => tile(r));
      const all = Object.values(tiles);
      const change = () => {
        list.forEach(([r, text]) => {
          const n = tile(r);
          n.textContent = text;
          n.className = 'mt mt-' + r + (r === 'v' ? ' v v-' + Bis.verbKey(text) : '');
        });
        line.replaceChildren(...nodes.flatMap((n) => [n, document.createTextNode(' ')]));
      };
      if (first) change();
      else Bis.ui.flip(all, change, (n) => n === tiles.v || n === tiles.a);
      const [verb, subject, rest] = LINES[st.who].es;
      es.textContent = grammar.decir({ who: st.who, subject, verb, tense: st.tense, form: st.form, rest });
      const long = sentence(), cut = sentence({ short: true });
      short.replaceChildren();
      if (st.form !== 'ask' && cut !== long) short.append('Al hablar: ', h('span.en', { lang: 'en', html: en(cut) }));
      requestAnimationFrame(aim);
    }

    /* El foco apunta al personaje elegido */
    function aim() {
      const a = actors.find((x) => x.dataset.who === st.who);
      if (!a || !a.offsetWidth) return;
      beam.style.setProperty('--w', a.offsetWidth * 1.25 + 'px');
      beam.style.setProperty('--h', a.offsetHeight - 24 + 'px');
      beam.style.transform = `translate(${a.offsetLeft + a.offsetWidth / 2}px, ${a.offsetTop}px)`;
    }
    set.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d || !e.target.dataset.who) return;
      e.preventDefault();
      const i = (ORDER.indexOf(e.target.dataset.who) + d + 7) % 7;
      actors[i].focus();
      pick(ORDER[i]);
    });
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(aim);
      ro.observe(set);
    }
    paint(true);
    return { state: st };
  }

  Bis.stage = { scenery, mount, esc, get state() { return mem; }, set state(v) { mem = Object.assign(mem, v); } };
})();
