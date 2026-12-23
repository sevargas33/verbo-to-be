/* Bis · Progreso
   Se guarda en el navegador y, dentro de Claude, también en la base de datos privada
   de cada persona, para que el avance siga en otros dispositivos. */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { dayKey, addDays, emit } = Bis;
  const KEY = 'bis.progreso.v1';
  const LIVE = 'bis.sesion.v1';
  const DAY_MIN = 5; /* respuestas para que un día cuente */

  const blank = () => ({
    v: 1, made: Date.now(), at: 0, wiped: 0,
    name: '', goal: 20, auto: false, sfx: true, voice: 'claude',
    scenes: {}, skills: {}, cards: {}, days: {}, errors: {}, best: {}, talks: {}, exam: null, place: null, caseSolved: 0, caseNotes: [],
  });

  const disk = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } },
  };
  let kept = disk.set(KEY + '.prueba', 1); /* ¿deja guardar este navegador? */
  disk.del(KEY + '.prueba');

  /* ---------- Forma de los datos ----------
     Un archivo ajeno o un almacén dañado no deben romper la app: solo pasa lo que tiene la forma esperada. */
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const num = (x, or = 0) => (typeof x === 'number' && isFinite(x) ? x : or);
  const mark = (x) => ({ b: num(x.b), n: num(x.n, 1), at: num(x.at) });
  const SHAPE = {
    scenes: mark, talks: mark,
    days: (x) => ({ n: num(x.n), ok: num(x.ok), ms: num(x.ms) }),
    errors: (x) => ({ n: num(x.n), fixed: num(x.fixed), at: num(x.at) }),
    skills: (x) => num(x.s) > 0 && num(x.last) > 0 && { s: x.s, d: num(x.d, 5), last: x.last, n: num(x.n, 1), a: num(x.a) },
    cards: (x) => num(x.s) > 0 && num(x.last) > 0 && { s: x.s, d: num(x.d, 5), last: x.last, due: num(x.due, x.last), n: num(x.n, 1), bad: num(x.bad) },
  };
  function clean(raw) {
    const out = blank();
    if (!isObj(raw) || raw.v !== 1) return out;
    out.made = num(raw.made) || out.made;
    for (const k of ['at', 'wiped', 'caseSolved']) out[k] = num(raw[k]);
    out.name = typeof raw.name === 'string' ? raw.name.slice(0, 40) : '';
    out.goal = [10, 20, 40].includes(raw.goal) ? raw.goal : 20;
    out.auto = raw.auto === true;
    out.sfx = raw.sfx !== false;
    out.voice = raw.voice === 'browser' ? 'browser' : 'claude';
    const each = (key, fn) => { if (isObj(raw[key])) for (const id of Object.keys(raw[key])) if (id !== '__proto__') { const v = fn(raw[key][id]); if (v) out[key][id] = v; } };
    for (const key in SHAPE) each(key, (x) => isObj(x) && SHAPE[key](x));
    each('best', (x) => num(x));
    if (isObj(raw.exam) && num(raw.exam.total) > 0) out.exam = { score: num(raw.exam.score), total: raw.exam.total, at: num(raw.exam.at, Date.now()) };
    if (isObj(raw.place) && [1, 2, 3, 4, 5, 6, 7, 8].includes(raw.place.act)) out.place = { act: raw.place.act, at: num(raw.place.at) };
    if (Array.isArray(raw.caseNotes)) out.caseNotes = raw.caseNotes.filter((x) => typeof x === 'string').slice(0, 40);
    return out;
  }

  let S = clean(disk.get(KEY));

  /* Une dos progresos sin perder nada. Si alguien borró todo, lo anterior a ese momento no vuelve desde otro dispositivo. */
  function merge(a, b) {
    if (!b || b.v !== 1) return a;
    const wiped = Math.max(a.wiped || 0, b.wiped || 0);
    [a, b] = [a, b].map((x) => ((x.at || 0) >= wiped ? x : blank()));
    const newer = (b.at || 0) > (a.at || 0) ? b : a;
    const out = Object.assign(blank(), a, {
      name: newer.name, goal: newer.goal, auto: newer.auto, sfx: newer.sfx, voice: newer.voice,
      made: Math.min(a.made || Infinity, b.made || Infinity), at: Math.max(a.at || 0, b.at || 0), wiped,
    });
    const join = (key, fn) => {
      const r = { ...(a[key] || {}) };
      for (const k in b[key] || {}) r[k] = r[k] ? fn(r[k], b[key][k]) : b[key][k];
      out[key] = r;
    };
    const latest = (x, y) => ((y.last || y.at || 0) > (x.last || x.at || 0) ? y : x);
    const top = (x, y) => {
      const r = { ...x };
      for (const k in y) r[k] = typeof y[k] === 'number' ? Math.max(r[k] || 0, y[k]) : y[k];
      return r;
    };
    join('scenes', top); join('skills', latest); join('cards', latest); join('days', top); join('errors', top);
    join('best', (x, y) => Math.max(x, y)); join('talks', top);
    out.exam = !a.exam ? b.exam || null : !b.exam ? a.exam : b.exam.score > a.exam.score ? b.exam : a.exam;
    out.place = a.place || b.place || null;
    out.caseSolved = Math.max(a.caseSolved || 0, b.caseSolved || 0);
    out.caseNotes = newer.caseNotes || [];
    return out;
  }

  /* ---------- Guardado ---------- */
  let timer = 0, warned = false;
  function touch(quiet) {
    S.at = Date.now();
    clearTimeout(timer);
    timer = setTimeout(flush, 250);
    if (!quiet) emit('state');
  }
  function flush() {
    clearTimeout(timer);
    kept = disk.set(KEY, S);
    if (!kept && !ref && !warned && S.at) { warned = true; emit('notice', 'Este navegador no deja guardar tu progreso. Haz una copia en Ajustes.'); }
    cloudPush();
  }

  /* ---------- Copia privada en la nube ---------- */
  const FINAL = ['revoked', 'not_granted', 'invalid_argument', 'quota_exceeded', 'capability_disabled', 'capability_removed', 'transform_error'];
  let ref = null, known = false, busy = false, dirty = false, wait = 0, fails = 0;
  async function cloudStart(db, user) {
    let id = null;
    try { id = await user.id(); } catch (e) { /* sin identidad: solo local */ }
    if (!id || ref) return;
    try { ref = db.doc('data/users/' + id + '/progress'); } catch (e) { return; }
    follow(3);
  }
  function follow(tries) {
    ref.onSnapshot((snap) => {
      if (!snap.metadata.fromCache) known = true;
      if (!snap.exists) { if (known) cloudPush(); return; }
      if (snap.metadata.hasPendingWrites) return;
      const before = JSON.stringify(S);
      const remote = clean(JSON.parse(JSON.stringify(snap.data())));
      S = merge(S, remote);
      if (JSON.stringify(S) !== before) {
        disk.set(KEY, S);
        emit('state');
        emit('synced');
      }
      if (known && !same(S, remote)) cloudPush();
    }, (e) => {
      known = false;
      if (tries > 0 && !(e && FINAL.includes(e.code))) setTimeout(() => ref && follow(tries - 1), 30e3); else ref = null;
    });
  }
  const same = (a, b) => a.at === b.at && a.wiped === b.wiped && Object.keys(a.cards).length === Object.keys(b.cards).length;
  function cloudPush() {
    if (!ref || !S.at) return;
    dirty = true;
    clearTimeout(wait);
    wait = setTimeout(pushNow, 2500);
  }
  /* Hasta que el servidor no confirma lo que hay guardado (known), no se escribe nada encima */
  async function pushNow() {
    clearTimeout(wait);
    if (!ref || busy || !dirty || !known) return;
    busy = true;
    dirty = false;
    try { await ref.set(JSON.parse(JSON.stringify(S))); fails = 0; } catch (e) {
      if (e && FINAL.includes(e.code)) ref = null; else { dirty = true; fails++; }
    }
    busy = false;
    if (dirty && ref) wait = setTimeout(pushNow, fails ? Math.min(120e3, 4000 * 2 ** fails) : 2500);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { flush(); pushNow(); } });

  /* ---------- Registro de respuestas ---------- */
  function today() {
    const k = dayKey();
    return (S.days[k] = S.days[k] || { n: 0, ok: 0, ms: 0 });
  }
  function record({ item, ok, grade, tag, ms }) {
    const d = today();
    d.n++;
    if (ok) d.ok++;
    d.ms += Math.min(ms || 0, 90e3);
    if (item.id) S.cards[item.id] = Bis.memory.review(S.cards[item.id], grade);
    if (item.k) S.skills[item.k] = Bis.memory.trainSkill(S.skills[item.k], ok, grade);
    if (!ok && tag && Bis.TAGS[tag]) {
      const e = (S.errors[tag] = S.errors[tag] || { n: 0, fixed: 0, at: 0 });
      e.n++;
      e.at = Date.now();
    }
    if (ok && item.drill && S.errors[item.drill]) S.errors[item.drill].fixed = (S.errors[item.drill].fixed || 0) + 1;
    touch(true);
  }

  /* ---------- Consultas ---------- */
  function streak() {
    const good = (d) => (S.days[dayKey(d)] || {}).n >= DAY_MIN;
    let d = new Date(), n = 0;
    if (!good(d)) d = addDays(d, -1);
    while (good(d)) { n++; d = addDays(d, -1); }
    return n;
  }
  function due(now = Date.now()) {
    return Object.keys(S.cards).filter((id) => S.cards[id].due <= now && Bis.course.item(id))
      .sort((a, b) => Bis.memory.recall(S.cards[a], now) - Bis.memory.recall(S.cards[b], now));
  }
  function nextDue(now = Date.now()) {
    const t = Object.keys(S.cards).filter((id) => Bis.course.item(id)).map((id) => S.cards[id].due).filter((x) => x > now);
    return t.length ? Math.min(...t) : 0;
  }
  function totals() {
    let n = 0, ok = 0, ms = 0, days = 0;
    for (const k in S.days) { n += S.days[k].n; ok += S.days[k].ok; ms += S.days[k].ms; if (S.days[k].n >= DAY_MIN) days++; }
    return { n, ok, ms, days };
  }
  const topErrors = (max = 5) => Object.entries(S.errors)
    .map(([tag, e]) => ({ tag, n: e.n, left: e.n - Math.floor((e.fixed || 0) / 2) }))
    .filter((e) => Bis.TAGS[e.tag] && e.left > 0).sort((a, b) => b.left - a.left).slice(0, max);
  const level = (k) => Bis.memory.skillLevel(S.skills[k]);

  Bis.store = {
    get s() { return S; },
    set(patch) { Object.assign(S, patch); touch(); },
    edit(fn) { fn(S); touch(); },
    record, streak, due, nextDue, totals, topErrors, level, flush, today, merge, cloudStart, DAY_MIN,
    /* Una copia recuperada se suma a lo que ya hay; nombre y ajustes salen de la copia */
    replace(data) {
      const { wiped } = S;
      S = merge({ ...S, at: 0, wiped: 0 }, { ...clean(data), at: 1, wiped: 0 });
      Object.assign(S, { at: Date.now(), wiped });
      flush();
      emit('state');
    },
    reset() { S = blank(); S.at = S.wiped = Date.now(); disk.del(LIVE); flush(); emit('state'); },
    live: { get: () => disk.get(LIVE), set: (v) => disk.set(LIVE, v), clear: () => disk.del(LIVE) },
    /* Dónde queda guardado el progreso ahora mismo */
    get places() { return [ref && known && 'en tu cuenta de Claude', kept && 'en este navegador'].filter(Boolean); },
  };
})();
