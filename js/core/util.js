/* Bis · Utilidades: DOM, texto enriquecido, fechas y azar */
(function () {
  'use strict';
  const Bis = (window.Bis = window.Bis || {});

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);

  /* h('button.primary', {onclick}, 'Texto', nodo, [más nodos]) */
  function h(sel, props, ...kids) {
    const [tag, ...classes] = sel.split('.');
    const el = document.createElement(tag || 'div');
    if (classes.length) el.className = classes.join(' ');
    if (props && (props.nodeType || typeof props !== 'object' || Array.isArray(props))) {
      kids.unshift(props);
      props = null;
    }
    for (const k in props || {}) {
      const v = props[k];
      if (v == null) continue;
      if (k.startsWith('aria-')) { el.setAttribute(k, v); continue; }
      if (v === false) continue;
      if (k === 'html') el.innerHTML = v;
      else if (k === 'class') el.className += (el.className ? ' ' : '') + v;
      else if (k === 'style' && typeof v === 'object') for (const s in v) el.style.setProperty(s, v[s]);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k in el && typeof v === 'boolean') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    add(el, kids);
    return el;
  }
  function add(el, kids) {
    for (const k of kids) {
      if (k == null || k === false || k === '') continue;
      if (Array.isArray(k)) add(el, k);
      else el.append(k.nodeType ? k : document.createTextNode(String(k)));
    }
    return el;
  }
  const frag = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };

  /* ---------- El color de cada forma del verbo ---------- */
  function verbKey(token) {
    const t = String(token).toLowerCase().replace(/&#39;|’/g, "'").trim();
    if (/^(will|won't|'ll)\b/.test(t) || /\b(be|been|being)$/.test(t)) return 'be';
    if (/^(am|'m)\b/.test(t) || t === "i'm") return 'am';
    if (/^(was|wasn't)\b/.test(t)) return 'was';
    if (/^(were|weren't)\b/.test(t)) return 'were';
    if (/^(is|isn't|'s)\b/.test(t) || /'s$/.test(t)) return 'is';
    if (/^(are|aren't|'re)\b/.test(t) || /'re$/.test(t)) return 'are';
    return '';
  }
  const verbTag = (t) => {
    const k = verbKey(t);
    return `<b class="v${k ? ' v-' + k : ''}">${t}</b>`;
  };

  /* Marcado propio, siempre sobre texto escapado:
     {is}  forma del verbo con su traje     [text]  inglés dentro de un texto en español
     ~x~   forma incorrecta                 *x*     énfasis */
  function rich(s) {
    return esc(s)
      .replace(/~([^~]+)~/g, '<s class="wrong" lang="en">$1</s>')
      .replace(/\[([^\]]+)\]/g, '<span class="en" lang="en">$1</span>')
      .replace(/\{([^}]+)\}/g, (m, t) => verbTag(t))
      .replace(/\*([^*]+)\*/g, '<strong>$1</strong>');
  }
  /* Frase completa en inglés */
  const en = (s) => esc(s).replace(/~([^~]+)~/g, '<s class="wrong">$1</s>').replace(/\{([^}]+)\}/g, (m, t) => (t === '—' ? '' : verbTag(t)));
  const plain = (s) => String(s).replace(/\{—\}\s?/g, '').replace(/[{}[\]*~]/g, '');

  /* ---------- Azar y listas ---------- */
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rand(a.length)];
  function shuffle(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  }
  const sample = (a, n) => shuffle(a).slice(0, n);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const uniq = (a) => [...new Set(a)];

  /* ---------- Fechas locales ---------- */
  const DAY = 864e5;
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const longDate = (d) => new Date(d).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
  /* Cuándo cae un momento futuro, contando días de calendario */
  function inDays(at) {
    const start = (t) => addDays(new Date(t), 0).getTime();
    const d = Math.round((start(at) - start(Date.now())) / DAY);
    if (d <= 0) return 'hoy';
    if (d === 1) return 'mañana';
    if (d < 30) return `en ${d} días`;
    const m = Math.round(d / 30);
    return m <= 1 ? 'en un mes' : `en ${m} meses`;
  }
  const mmss = (ms) => {
    const s = Math.round(ms / 1000);
    return `${Math.floor(s / 60)}:${pad(s % 60)}`;
  };
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  /* ---------- Bus de eventos mínimo ---------- */
  const subs = {};
  const on = (ev, fn) => {
    (subs[ev] = subs[ev] || new Set()).add(fn);
    return () => subs[ev].delete(fn);
  };
  const emit = (ev, data) => (subs[ev] || []).forEach((fn) => {
    try { fn(data); } catch (e) { console.error(e); }
  });

  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  Object.assign(Bis, {
    esc, h, add, frag, verbKey, verbTag, rich, en, plain, rand, pick, shuffle, sample, clamp, uniq,
    DAY, dayKey, addDays, longDate, inDays, mmss, plural, on, emit, calm,
  });
})();
