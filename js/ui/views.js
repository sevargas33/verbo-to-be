/* Bis · Pantallas: inicio, acto, practicar, escenas, gramática y progreso */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { h, en, rich, plain, store, plural, grammar, dayKey, addDays } = Bis;
  const { icon, portrait, poster, figure, POSTER_BG, POSTER_DARK } = Bis.art;
  const ui = Bis.ui;
  const V = (Bis.views = {});

  const btn = (text, run, kind, extra) => h('button.btn' + (kind ? '.' + kind : ''), { type: 'button', onclick: run, ...extra }, text);
  const head = (title, text) => h('header.head', h('h1', title), text && h('p', { html: rich(text) }));
  const sceneState = (sc) => { const p = store.s.scenes[sc.id]; return !p ? 0 : p.b >= 80 ? 1 : 0.5; };

  /* Primera escena sin hacer, a partir del sitio que marcó la prueba de nivel */
  function nextScene() {
    const { order, acts } = Bis.course;
    const place = store.s.place;
    const from = place ? order.indexOf(acts[place.act - 1].scenes[0]) : 0;
    return order.slice(from).find((sc) => !store.s.scenes[sc.id]) || order.find((sc) => !store.s.scenes[sc.id]) || null;
  }

  /* ═════════ Inicio ═════════ */
  V.inicio = (root) => {
    const s = store.s;
    const box = h('div.hero');
    root.append(h('header.head.tight', h('h1', 'El verbo to be'), h('p', 'Toca un personaje y cambia el tiempo o la forma: el verbo se viste solo.')), box);
    Bis.stage.mount(box);

    /* Siguiente paso */
    const live = Bis.session.resumable();
    const sc = nextScene(), fresh = !Object.keys(s.scenes).length;
    let next;
    if (live) {
      const act = live.kind === 'scene' ? Bis.course.scene(live.id).act : live.kind === 'act' ? Bis.course.act(+live.id.slice(5)) : Bis.course.acts[3];
      next = card(act, 'Lo dejaste a medias', live.title, `Te quedan ${plural(live.queue.length, 'ejercicio', 'ejercicios')}.`, [
        btn('Continuar', () => Bis.session.resume()), btn('Descartar', () => { store.live.clear(); Bis.refresh(); }, 'ghost')]);
    } else if (sc) {
      next = card(sc.act, `Acto ${sc.act.n}, escena ${sc.n}`, sc.title, sc.goal, [
        btn(fresh ? 'Empezar' : 'Continuar', () => Bis.session.scene(sc.id)),
        fresh && !s.place ? btn('Ya sé algo: prueba de nivel', () => Bis.session.placement(), 'ghost') : btn('Ver el acto', () => Bis.go(sc.act.id), 'ghost')]);
    } else {
      next = card(Bis.course.acts[7], 'Curso completo', 'La función de gala', s.exam ? `Superada con un ${s.exam.score} %. Mantén el nivel con el repaso.` : '30 preguntas de todo el curso para demostrar lo que sabes.', [
        btn(s.exam ? 'Repetirla' : 'Empezar', () => Bis.session.exam()), btn('Ver progreso', () => Bis.go('progreso'), 'ghost')]);
    }
    function card(act, small, title, text, btns) {
      return h('section.next' + (POSTER_DARK[act.art] ? '.dark' : ''), { style: { '--pb': POSTER_BG[act.art] } },
        h('div.next-t', h('p.small', small), h('h2', title), h('p', { html: rich(text) }), h('div.row', btns)), h('div.next-art', { html: poster(act.art) }));
    }

    /* Hoy */
    const t = s.days[dayKey()] || { n: 0 }, due = store.due().length, streak = store.streak();
    const lamps = Array.from({ length: 10 }, (_, i) => Bis.clamp((t.n / s.goal) * 10 - i, 0, 1)).map((x) => (x >= 1 ? 1 : x >= 0.4 ? 0.5 : 0));
    const seen = Object.keys(s.cards).length;
    const day = h('section.day',
      h('h2', 'Hoy'),
      h('div', ui.bulbs(lamps, `${t.n} de ${s.goal} respuestas`), h('p', t.n >= s.goal ? `Objetivo cumplido: ${plural(t.n, 'respuesta', 'respuestas')}.` : t.n ? `${t.n} de ${s.goal} respuestas.` : `Tu objetivo: ${s.goal} respuestas.`)),
      h('p', streak ? `Llevas ${plural(streak, 'día', 'días')} en cartel.` : `Con ${store.DAY_MIN} respuestas, el día cuenta como función.`),
      h('div.day-foot', due ? [h('p', h('strong', plural(due, 'frase', 'frases')), ' para repasar.'), btn('Repasar', () => Bis.session.review())]
        : h('p', seen ? 'No hay nada que repasar. Vuelve mañana o avanza una escena.' : 'Lo que practiques volverá aquí justo antes de que lo olvides.')));
    root.append(h('div.today', next, day));

    /* Cartelera */
    root.append(h('section.bill', h('h2', 'Cartelera'), h('div.posters', Bis.course.acts.map((a) => {
      const st = a.scenes.map(sceneState), done = st.filter(Boolean).length;
      return h('button.poster' + (POSTER_DARK[a.art] ? '.dark' : ''), { type: 'button', style: { background: POSTER_BG[a.art] }, onclick: () => Bis.go(a.id) },
        h('span.poster-pic', { html: poster(a.art) }),
        h('span.poster-t', h('span.poster-n', `Acto ${a.n}`), h('strong', a.title), h('span.en', { lang: 'en' }, a.en), h('span.poster-b', ui.bulbs(st, `${done} de 4 escenas`), s.best[a.id] >= 80 && h('span.seal', { html: icon('check'), title: 'Ensayo general superado' }))));
    }))));
  };

  /* ═════════ Acto ═════════ */
  V.acto = (root, n) => {
    const a = Bis.course.act(n), s = store.s;
    if (!a) return Bis.go('inicio');
    const nx = nextScene();
    root.append(h('header.act' + (POSTER_DARK[a.art] ? '.dark' : ''), { style: { background: POSTER_BG[a.art] } },
      h('div.act-t', h('p.small', `Acto ${a.n}`), h('h1', a.title), h('p.en', { lang: 'en' }, a.en), h('p', { html: rich(a.blurb) })), h('div.act-art', { html: poster(a.art) })));
    root.append(h('ol.scenes', a.scenes.map((sc) => {
      const p = s.scenes[sc.id], hot = nx === sc;
      return h('li', ui.bulbs([sceneState(sc)], p ? `Hecha, ${p.b} %` : 'Sin hacer'),
        h('div', h('h2', sc.title), h('p.en', { lang: 'en' }, sc.en), h('p', { html: rich(sc.goal) })),
        h('div.scenes-r', p && h('span', `${p.b} %`), btn(p ? 'Repetir' : 'Empezar', () => Bis.session.scene(sc.id), hot || (!p && !nx) ? '' : 'line', { 'aria-label': `${p ? 'Repetir' : 'Empezar'}: ${sc.title}` })));
    })));
    const best = s.best[a.id];
    const talks = Bis.talks.filter((t) => t.act === a.n);
    root.append(h('div.pairs',
      h('section.panel', h('h2', 'Ensayo general'), h('p', '12 frases de las cuatro escenas, sin pistas. Se supera con un 80 %.'), h('p', h('strong', best == null ? 'Sin intentar' : best >= 80 ? `Superado con un ${best} %` : `Tu mejor marca: ${best} %`)), btn('Ensayar', () => Bis.session.act(a.n), 'line')),
      talks.map((t) => h('section.panel', h('h2', t.title), h('p', t.intro), btn('Hablar', () => Bis.talk(t.id), 'line')))));
    root.append(h('nav.around', { 'aria-label': 'Otros actos' },
      a.n > 1 ? btn([h('span', { html: icon('left') }), `Acto ${a.n - 1}`], () => Bis.go('acto-' + (a.n - 1)), 'quiet') : h('span'),
      btn('Cartelera', () => Bis.go('inicio'), 'quiet'),
      a.n < 8 ? btn([`Acto ${a.n + 1}`, h('span', { html: icon('right') })], () => Bis.go('acto-' + (a.n + 1)), 'quiet') : h('span')));
  };

  /* ═════════ Practicar ═════════ */
  const pickSet = { tenses: ['present'], forms: ['aff', 'neg', 'ask'], kinds: [], n: 12 };
  V.practicar = (root) => {
    const s = store.s, due = store.due().length, seen = Object.keys(s.cards).length;
    const ticket = (title, text, stub, ic, run, cls = '') => h('button.ticket' + cls, { type: 'button', onclick: run }, h('span.ticket-t', h('strong', title), h('span', text)), h('span.ticket-s', h('span', { html: icon(ic) }), stub));
    const rushBest = Math.max(0, ...Object.keys(Bis.pool.RUSH).map((k) => s.best['rush-' + k] || 0));
    root.append(head('Practicar', 'Sesiones cortas para que el verbo salga sin pensar.'),
      h('div.tickets',
        ticket('Repaso de hoy', due ? 'Las frases que estás a punto de olvidar, ni antes ni después.' : seen ? 'Ahora no toca nada. Puedes hacer un repaso libre.' : 'Empieza una escena: lo que practiques volverá aquí en su momento.', due ? plural(due, 'frase', 'frases') : seen ? 'Al día' : 'Vacío', 'repeat', () => Bis.session.review(), due ? '.hot' : ''),
        ticket('Contrarreloj', '60 segundos para poner el verbo correcto a cada sujeto.', rushBest ? `Récord: ${rushBest}` : '60 s', 'clock', () => Bis.rush()),
        ticket('Dictado', 'Escucha la frase y escríbela.', '10 frases', 'ear', () => Bis.session.voice('hear'), '.needs-voice'),
        ticket('Pronunciación', 'Dilo en voz alta y comprueba si se te entiende.', '8 frases', 'mic', () => Bis.session.voice('speak'), '.mic')));

    /* Caza del error */
    const mine = store.topErrors(6), have = new Set(mine.map((e) => e.tag)), bank = Bis.session.bugs();
    const typical = ['subject', 'agree', 'do', 'have', 'no', 'missing', 'invert', 'strand', 'article', 'base'].filter((t) => !have.has(t) && bank[t]);
    const show = mine.filter((e) => bank[e.tag]).concat(typical.map((tag) => ({ tag, n: 0 }))).slice(0, 6);
    root.append(h('section.sec', h('h2', 'Caza del error'), h('p.sub', mine.length ? 'Primero, los que más se te repiten.' : 'Los tropiezos más comunes de quien habla español. Cuando practiques, aquí verás los tuyos.'),
      h('ul.bugs', show.map((e) => h('li', h('div', h('h3', Bis.TAGS[e.tag].name), h('p', { html: rich(Bis.TAGS[e.tag].tip) }), e.n ? h('p.sub', `Te ha pasado ${plural(e.n, 'vez', 'veces')}.`) : null), btn('Practicar', () => Bis.session.drill(e.tag), 'line', { 'aria-label': 'Practicar: ' + Bis.TAGS[e.tag].name }))))));

    /* A la carta */
    const KIND = { pick: 'Elegir', gap: 'Completar', order: 'Ordenar', turn: 'Transformar', fix: 'Corregir', say: 'Traducir' };
    const chips = (label, map, key, min) => h('fieldset', h('legend', label), h('div.chips', Object.entries(map).map(([k, t]) => {
      const on = () => pickSet[key].includes(k);
      const b = h('button.chip', { type: 'button', 'aria-pressed': on(), onclick() {
        if (on()) { if (pickSet[key].length > min) pickSet[key] = pickSet[key].filter((x) => x !== k); } else pickSet[key] = pickSet[key].concat(k);
        b.setAttribute('aria-pressed', on());
      } }, t);
      return b;
    })));
    root.append(h('section.sec.menu', h('h2', 'A la carta'), h('p.sub', 'Frases nuevas cada vez, con lo que tú elijas.'),
      chips('Tiempos', { past: 'Pasado', present: 'Presente', future: 'Futuro' }, 'tenses', 1),
      chips('Formas', { aff: 'Afirmar', neg: 'Negar', ask: 'Preguntar' }, 'forms', 1),
      chips('Ejercicios (si no eliges ninguno, habrá de todo)', KIND, 'kinds', 0),
      h('fieldset', h('legend', 'Frases'), ui.seg('Número de frases', [['8', '8'], ['12', '12'], ['20', '20']], String(pickSet.n), (v) => { pickSet.n = +v; })),
      btn('Preparar la sesión', () => Bis.session.custom({ ...pickSet }))));
  };

  /* ═════════ Escenas ═════════ */
  V.escenas = (root) => {
    const s = store.s, M = Bis.mystery;
    root.append(head('Escenas', 'Conversaciones en las que decides qué decir.'));
    root.append(h('section.case', h('div.case-t', h('h2', M.title), h('p', { html: rich(M.blurb) }), btn(s.caseSolved ? 'Volver a investigar' : (s.caseNotes || []).length ? 'Seguir investigando' : 'Abrir el caso', () => Bis.solve()), s.caseSolved ? h('p.small', 'Caso resuelto') : null),
      h('div.case-art', { 'aria-hidden': 'true' }, h('span.case-moon'), h('span', { html: figure('it') }), h('span.case-q', '?'))));
    root.append(h('section.sec', h('h2', 'Diálogos'), h('ul.talks', Bis.talks.map((t) => {
      const p = s.talks[t.id], a = Bis.course.act(t.act);
      return h('li', h('button', { type: 'button', onclick: () => Bis.talk(t.id) },
        h('span.talk-p', { style: { background: POSTER_BG[a.art] }, html: portrait(t.fig) }),
        h('span.talk-t', h('strong', t.title), h('span', t.place), h('span.sub', p ? `Mejor resultado: ${p.b} %` : `Acto ${a.n}`))));
    }))));
    root.append(h('section.sec.ai', h('h2', 'Improvisación'), h('p.sub', 'Sin guion: el personaje te contesta de verdad y corrige tus frases. Usa Claude con tu cuenta.'), h('ul.talks', Bis.improv.map((t) => h('li', h('button', { type: 'button', onclick: () => Bis.improvise(t.id) },
      h('span.talk-p', { html: portrait(t.fig) }), h('span.talk-t', h('strong', t.title), h('span.en', { lang: 'en' }, t.first))))))));
  };

  /* ═════════ Gramática ═════════ */
  const mach = { tense: 'present', form: 'aff', short: false };
  function machine() {
    const LINE = { I: 'ready', you: 'ready', he: 'ready', she: 'ready', it: 'ready', we: 'ready', they: 'ready' };
    const ES = { I: 'yo', you: 'tú, usted, ustedes', he: 'él', she: 'ella', it: 'cosa o animal', we: 'nosotros', they: 'ellos, ellas' };
    const body = h('tbody');
    const paint = () => {
      body.replaceChildren(...grammar.WHO.map((w) => {
        const x = grammar.say({ who: w, tense: mach.tense, form: mach.form, short: mach.short && mach.form !== 'ask', rest: LINE[w] });
        return h('tr', h('td', h('span.mini', { html: portrait(w) })), h('td', h('span.en', { lang: 'en', html: en(x) })), h('td.sub', ES[w]), h('td', ui.speaker(x, { who: w })));
      }));
      const past = mach.tense === 'past' && mach.form === 'aff';
      note.textContent = mach.form === 'ask' ? 'Las preguntas no se contraen.' : past ? 'En pasado, la afirmativa no se contrae.' : '';
    };
    const note = h('p.sub', { 'aria-live': 'polite' });
    const el = h('div.machine',
      h('div.chips', { role: 'group', 'aria-label': 'Tiempo' }, Object.entries(grammar.TENSES).map(([k, t]) => {
        const b = h('button.chip', { type: 'button', 'aria-pressed': k === mach.tense, onclick() { mach.tense = k; el.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c === b)); paint(); } }, h('span.en', { lang: 'en' }, t.en));
        return b;
      })),
      h('div.row', ui.seg('Forma', Object.entries(grammar.FORMS), mach.form, (v) => { mach.form = v; paint(); }),
        ui.seg('Contracción', [['', 'Larga'], ['1', 'Contraída']], mach.short ? '1' : '', (v) => { mach.short = !!v; paint(); })),
      h('div.scroll', h('table.tbl.machine-t', body)), note);
    paint();
    return el;
  }

  V.gramatica = (root, id) => {
    const G = Bis.guide, all = [{ id: 'conjugador', title: 'Conjugador', k: 'tabla conjugar tiempos formas' }, ...G];
    const cur = all.find((c) => c.id === id) || all[0];
    const flat = (c) => [c.title, c.k, ...(c.blocks || []).flatMap((b) => [b.h, ...(b.p || []), b.tip, ...(b.rows || []).flat(), ...(b.ex || []).flat()])].filter(Boolean).join(' ');
    const norm = (x) => plain(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'");
    const link = (c) => h('a', { href: '#gramatica-' + c.id, 'aria-current': c === cur ? 'page' : null }, c.title);
    const list = h('nav.toc', { 'aria-label': 'Capítulos' }, all.map(link));
    const find = h('input.field', { type: 'search', id: 'buscar', placeholder: 'Buscar: hay, edad, its…', 'aria-label': 'Buscar en la gramática', autocomplete: 'off', oninput() {
      /* primero los capítulos con la frase exacta; luego, los que tienen todas las palabras */
      const q = norm(find.value.trim()), words = q.split(/\s+/);
      const score = (c) => { const t = norm(flat(c)); return t.includes(q) ? 2 : words.every((w) => t.includes(w)) ? 1 : 0; };
      const hits = q ? all.map((c) => [c, score(c)]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).map((x) => x[0]) : all;
      list.replaceChildren(...(hits.length ? hits.map(link) : [h('p.sub', 'Nada por aquí. Prueba con otra palabra.')]));
      unfold(!!q);
    } });
    /* En pantallas pequeñas el índice se despliega con un botón o al buscar */
    const side = h('aside');
    const fold = h('button.btn.line.fold', { type: 'button', 'aria-expanded': 'false', onclick: () => unfold(!side.classList.contains('open')) }, h('span', cur.title), h('span', { html: icon('right') }));
    const unfold = (on) => { side.classList.toggle('open', on); fold.setAttribute('aria-expanded', on); };
    side.append(find, fold, list);
    const go = (cur.go || []).map((x) => Bis.course.scene(x)).filter(Boolean);
    const i = all.indexOf(cur);
    const content = h('article.chapter', h('h2', cur.title),
      cur.id === 'conjugador' ? machine() : cur.blocks.map((b) => ui.block(b)),
      go.length ? h('div.drills', h('h3', 'Practícalo'), h('div.row', go.map((sc) => btn(sc.title, () => Bis.session.scene(sc.id), 'line')))) : null,
      h('nav.around', { 'aria-label': 'Capítulo anterior y siguiente' },
        i ? btn([h('span', { html: icon('left') }), all[i - 1].title], () => Bis.go('gramatica-' + all[i - 1].id), 'quiet') : h('span'),
        all[i + 1] ? btn([all[i + 1].title, h('span', { html: icon('right') })], () => Bis.go('gramatica-' + all[i + 1].id), 'quiet') : h('span')));
    root.append(head('Gramática', 'Todo sobre [to be], para consultar cuando haga falta.'), h('div.book', side, content));
    if (id) requestAnimationFrame(() => { if (matchMedia('(max-width: 899px)').matches) content.scrollIntoView({ block: 'start' }); });
  };

  /* ═════════ Progreso ═════════ */
  V.progreso = (root) => {
    const s = store.s, t = store.totals(), streak = store.streak();
    const mins = Math.round(t.ms / 6e4);
    root.append(head('Progreso', t.n ? `Has contestado *${plural(t.n, 'frase', 'frases')}* en ${plural(t.days || 1, 'día', 'días')}, con un *${Math.round((t.ok / t.n) * 100)} %* de aciertos.${mins ? ` En total, ${mins < 60 ? plural(mins, 'minuto', 'minutos') : plural(Math.round(mins / 60), 'hora', 'horas')} de práctica.` : ''}${streak > 1 ? ` Llevas ${streak} días seguidos en cartel.` : ''}` : 'Aquí verás qué dominas y qué flojea en cuanto hagas tu primera escena.'));

    /* Mesa de luces */
    const desk = h('div.desk', Bis.course.acts.map((a) => h('section', h('h3', `${a.n}. ${a.title}`), Object.entries(Bis.SKILLS).filter(([, k]) => k.act === a.n).map(([k, sk]) => {
      const lv = store.level(k), pct = Math.round(lv * 100);
      return h('button.fader', { type: 'button', onclick: () => Bis.session.skill(k), title: 'Practicar', 'aria-label': `${sk.name}: ${pct} %. Practicar` },
        h('span.fader-n', { html: Bis.esc(sk.name) }), h('span.track', h('i', { style: { width: pct + '%' } }), h('b', { style: { left: pct + '%' } })), h('span.lamp', { style: { '--g': lv.toFixed(2) } }));
    }))));
    root.append(h('section.sec', h('h2', 'Mesa de luces'), h('p.sub', 'Cada luz sube con tus aciertos y se va apagando si dejas de practicar. Toca una para trabajarla.'), desk));

    /* Funciones: calendario */
    const weeks = 18, today = new Date(), dow = (today.getDay() + 6) % 7, first = addDays(today, -dow - (weeks - 1) * 7);
    const cells = [], months = [];
    let lastM = -1;
    for (let w = 0; w < weeks; w++) {
      const mon = addDays(first, w * 7);
      months.push(h('span', mon.getMonth() !== lastM ? mon.toLocaleDateString('es', { month: 'short' }).replace('.', '') : ''));
      lastM = mon.getMonth();
      for (let d = 0; d < 7; d++) {
        const day = addDays(mon, d), n = (s.days[dayKey(day)] || {}).n || 0;
        cells.push(h('i', { class: day > today ? 'void' : 'l' + (n >= s.goal ? 3 : n >= store.DAY_MIN ? 2 : n ? 1 : 0), title: day > today ? null : `${day.toLocaleDateString('es', { day: 'numeric', month: 'long' })}: ${plural(n, 'respuesta', 'respuestas')}` }));
      }
    }
    root.append(h('section.sec', h('h2', 'Días en cartel'), h('div.scroll', h('div.cal', { role: 'img', 'aria-label': `${plural(t.days, 'día', 'días')} con práctica en las últimas ${weeks} semanas` }, h('div.cal-m', months), h('div.cal-d', cells))),
      h('p.sub.key', h('span.cal-k', h('i', { class: 'l0' }), 'sin función'), h('span.cal-k', h('i', { class: 'l2' }), `${store.DAY_MIN} respuestas o más`), h('span.cal-k', h('i', { class: 'l3' }), 'objetivo cumplido'))));

    /* Examen */
    root.append(h('div.pairs',
      h('section.panel', h('h2', 'Función de gala'), h('p', '30 preguntas de los ocho actos, sin pistas. Con un 80 % consigues tu constancia.'),
        h('p', h('strong', s.exam ? `Superada con un ${s.exam.score} % el ${Bis.longDate(s.exam.at)}` : s.best.gala != null ? `Tu mejor marca: ${s.best.gala} %` : 'Sin intentar')),
        h('div.row', btn(s.exam ? 'Repetir' : 'Empezar', () => Bis.session.exam(), s.exam ? 'line' : ''), s.exam && btn('Ver la constancia', () => Bis.certificate()))),
      h('section.panel', h('h2', 'Prueba de nivel'), h('p', 'Hasta 16 preguntas que se detienen cuando dejan de ser fáciles. Te dice por qué acto empezar.'),
        h('p', h('strong', s.place ? `Tu punto de partida: acto ${s.place.act}` : 'Sin hacer')), btn(s.place ? 'Repetir' : 'Hacer la prueba', () => Bis.session.placement(), 'line'))));
    root.append(h('div.row.end', btn('Ajustes y copia de seguridad', () => Bis.settings(), 'line')));
  };

  Bis.nextScene = nextScene;
})();
