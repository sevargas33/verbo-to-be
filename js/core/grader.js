/* Bis · Corrector
   1. Reduce la respuesta a una forma canónica (I'm = I am, twenty = 20, theatre = theater).
   2. La compara con las respuestas válidas y tolera erratas que no tocan la gramática.
   3. Si no coincide, diagnostica el error típico de hispanohablante y lo explica. */
(function () {
  'use strict';
  const Bis = window.Bis;

  const BE = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being']);
  const SUBJ = new Set(['i', 'you', 'he', 'she', 'it', 'we', 'they']);
  const PAST = new Set(['was', 'were']);
  const PRES = new Set(['am', 'is', 'are']);
  const MODAL = new Set(['will', 'would', 'can', 'could', 'must', 'should', 'may', 'might']);
  const WH = new Set(['what', 'who', 'where', 'when', 'why', 'how', 'whose', 'which']);

  const SAME = {
    theatre: 'theater', theatres: 'theaters', centre: 'center', colour: 'color', favourite: 'favorite', mum: 'mom',
    grey: 'gray', kilometres: 'kilometers', metres: 'meters', 'wi-fi': 'wifi', ok: 'okay', alright: 'okay',
  };
  /* Contracciones escritas sin apóstrofo o con el apóstrofo mal puesto */
  const LOOSE = {};
  ("im:i'm youre:you're hes:he's shes:she's theyre:they're isnt:isn't arent:aren't wasnt:wasn't werent:weren't dont:don't " +
    "doesnt:doesn't didnt:didn't hasnt:hasn't havent:haven't wont:won't cant:can't shouldnt:shouldn't mustnt:mustn't " +
    "thats:that's theres:there's whats:what's whos:who's wheres:where's hows:how's ive:i've youve:you've weve:we've theyve:they've " +
    "youll:you'll theyll:they'll itll:it'll amnt:amn't oclock:o'clock i'am:i'm you'are:you're he'is:he's she'is:she's it'is:it's " +
    "we'are:we're they'are:they're is'nt:isn't are'nt:aren't was'nt:wasn't were'nt:weren't do'nt:don't theyr'e:they're your'e:you're wer'e:we're")
    .split(' ').forEach((p) => { const i = p.indexOf(':'); LOOSE[p.slice(0, i)] = p.slice(i + 1); });

  const UNITS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

  const capI = (w) => w.replace(/^i(?=')/, 'I');
  const tidy = (s) => String(s).replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'").replace(/[\u2013\u2014]/g, ' ').replace(/\s+/g, ' ').trim();
  const rawWords = (s) => tidy(s).split(' ').map((w) => w.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, '')).filter((w) => /[\p{L}\p{N}]/u.test(w));

  function canon(raw) {
    const words = rawWords(raw);
    const low = words.map((w) => w.toLowerCase());
    const t = [], ix = [], apos = [];
    let amnt = false, aint = false;
    const push = (i, ...w) => w.forEach((x) => { t.push(x); ix.push(i); });
    low.forEach((orig, i) => {
      let w = orig;
      if (LOOSE[w]) { w = LOOSE[w]; apos.push(w); }
      let m;
      if (w === "amn't") { amnt = true; push(i, 'am', 'not'); }
      else if (w === "ain't") { aint = true; push(i, "ain't"); }
      else if (w === "won't") push(i, 'will', 'not');
      else if (w === "can't" || w === 'cannot') push(i, 'can', 'not');
      else if (w === "let's") push(i, 'let', 'us');
      else if (w === 'gonna') push(i, 'going', 'to');
      else if ((m = w.match(/^([a-z]+)n't$/))) push(i, m[1], 'not');
      else if ((m = w.match(/^(.+)'(m|re|ll|ve|d|s)$/))) {
        const nx = low[i + 1], nx2 = low[i + 2];
        const isHas = nx === 'been' || ((nx === 'not' || nx === 'always' || nx === 'never') && nx2 === 'been');
        push(i, m[1], { m: 'am', re: 'are', ll: 'will', ve: 'have', d: 'would' }[m[2]] || (isHas ? 'has' : 'is'));
      } else push(i, SAME[w] || w);
    });
    /* números en letra → cifra */
    const t2 = [], ix2 = [];
    for (let i = 0; i < t.length; i++) {
      const [a, b] = t[i].split('-');
      let v = null, skip = 0;
      if (TENS[a]) {
        v = TENS[a];
        const u = b ? UNITS.indexOf(b) : UNITS.indexOf(t[i + 1]);
        if (b && u > 0) v += u;
        else if (!b && u > 0 && u < 10) { v += u; skip = 1; }
      } else if (!b && UNITS.includes(a)) v = UNITS.indexOf(a);
      t2.push(v == null ? t[i] : String(v));
      ix2.push(ix[i]);
      i += skip;
    }
    return { words, low, t: t2, ix: ix2, apos, amnt, aint };
  }

  const equal = (a, b) => a.length === b.length && a.every((w, i) => w === b[i]);

  /* Alineación por palabras: '=' igual, 'x' cambiada, '+' falta, '-' sobra */
  function align(G, A) {
    const n = G.length, m = A.length;
    const D = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
    const sub = (g, a) => (g === a ? 0 : BE.has(g) && BE.has(a) ? 0.6 : SUBJ.has(g) && SUBJ.has(a) ? 0.8 : 1.2);
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + sub(G[i - 1], A[j - 1]), D[i - 1][j] + 1, D[i][j - 1] + 1);
    const ops = [];
    let i = n, j = m;
    while (i || j) {
      if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - sub(G[i - 1], A[j - 1])) < 1e-9) { i--; j--; ops.unshift({ op: G[i] === A[j] ? '=' : 'x', g: G[i], a: A[j], gi: i, ai: j }); }
      else if (i && Math.abs(D[i][j] - D[i - 1][j] - 1) < 1e-9) { i--; ops.unshift({ op: '-', g: G[i], gi: i, ai: j }); }
      else { j--; ops.unshift({ op: '+', a: A[j], gi: i, ai: j }); }
    }
    ops.cost = D[n][m];
    return ops;
  }

  /* Distancia de edición con transposiciones, para erratas */
  function edits(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  function isTypo(g, a) {
    if (a.length < 4 || g.length < 3 || BE.has(a) || BE.has(g) || SUBJ.has(a) || SUBJ.has(g) || /\d/.test(a + g)) return false;
    if (g === a + 's' || a === g + 's' || g === a + 'es') return false;
    if (Bis.vocab && Bis.vocab().has(g)) return false;
    return edits(g, a) <= (a.length >= 8 ? 2 : 1);
  }

  /* «Yes, I'm.» — una contracción no puede cerrar la frase */
  function stranded(g, a) {
    const last = g.low[g.low.length - 1] || '';
    return /^(i'm|i'am|im|(you|we|they)'re|(he|she|it|there)'s|[a-z]+'(ll|ve))$/.test(last) && last !== a.low[a.low.length - 1];
  }

  /* ---------- Nombre legible del sujeto ---------- */
  function subjectNear(A, at, best) {
    const words = rawWords(best);
    const show = (tok) => {
      const i = words.findIndex((w) => w.toLowerCase().split("'")[0] === tok);
      const w = i >= 0 ? words[i].split("'")[0] : tok;
      if (tok === 'i') return 'I';
      return /^(ana|leo|nora|marta|tom|omar|luis|emma)$/.test(tok) ? w : i === 0 || /[.?!]$/.test(tidy(best).split(' ')[i - 1] || '') ? w.toLowerCase() : w;
    };
    const det = /^(the|my|your|his|her|our|their|this|that|these|those|a|an)$/;
    const asks = at === 0 || WH.has(A[at - 1]) || (A[at - 1] && !SUBJ.has(A[at - 1]) && WH.has(A[0]) && at <= 2);
    if (asks && A[at + 1]) return A.slice(at + 1, at + (det.test(A[at + 1]) ? 3 : 2)).map(show).join(' ');
    if (SUBJ.has(A[at - 1]) && !(A[at - 1] === 'i' && A[at] !== 'am' && A[at] !== 'was' && A[at - 2] === 'and')) return show(A[at - 1]);
    let i = at;
    while (i > 0 && at - i < 4 && !/^(but|because|when|so|if|yes|no|not)$/.test(A[i - 1])) i--;
    return A.slice(i, at).map(show).join(' ');
  }
  const PRON_ES = { i: 'yo', you: 'tú, usted o ustedes', he: 'él', she: 'ella', it: 'una cosa, un animal o un lugar', we: 'nosotros', they: 'ellos, ellas o cosas en plural' };

  /* ---------- Diagnóstico ---------- */
  function diagnose(g, a, best) {
    const G = g.t, A = a.t;
    const has = (arr, ...w) => w.some((x) => arr.includes(x));
    const count = (arr, w) => arr.filter((x) => x === w).length;
    const seq = (arr, x, y) => arr.some((w, i) => w === x && arr[i + 1] === y);
    const ask = /\?\s*$/.test(best);
    const ops = align(G, A);
    const subs = ops.filter((o) => o.op === 'x'), miss = ops.filter((o) => o.op === '+'), extra = ops.filter((o) => o.op === '-');
    const r = (tag, msg) => ({ tag, msg, ops });
    const aBe = A.find((w) => BE.has(w));
    const nBe = (arr) => arr.filter((w) => BE.has(w)).length;

    if (g.amnt) return r('short', "~amn't~ no se usa en inglés estándar. Con [I] solo se contrae así: [I{'m} not].");
    if (g.aint) return r('agree', "[ain't] es muy coloquial. Usa la forma estándar.");

    /* do / does con be */
    if (has(G, 'do', 'does', 'did') && !has(A, 'do', 'does', 'did')) {
      if (ask) return r('do', `{${aBe || 'be'}} no necesita [do], [does] ni [did]: él mismo se adelanta al sujeto.`);
      return r('do', `{${aBe || 'be'}} se niega solo, con [not] detrás. Nunca lleva [don't], [doesn't] ni [didn't].`);
    }

    /* have en lugar de be */
    if (has(G, 'have', 'has', 'had') && !has(A, 'have', 'has', 'had')) {
      if (has(A, 'there')) return r('there', '«Hay» no se dice con [have]. Se dice [there {is}] (uno) o [there {are}] (varios).');
      if (has(A, 'years', 'old') || (/\d/.test(A.join(' ')) && /\d/.test(G.join(' ')))) return r('have', 'En inglés la edad no se *tiene*: se *es*. Usa {be}: [I {am} 20 years old].');
      return r('have', `En español «tienes» hambre, frío o razón. En inglés lo *estás*: usa {${aBe || 'be'}}, no [have].`);
    }

    /* negación */
    if (has(G, 'not') && has(G, 'no') && !(has(A, 'not') && has(A, 'no'))) return r('no', 'Una negación basta: [not … any] o [no], pero no las dos juntas.');
    if (count(G, 'no') > count(A, 'no') && count(A, 'not') > count(G, 'not')) return r('no', `El verbo se niega con [not], y va detrás: {${aBe || 'is'}} [not].`);

    /* homófonos */
    if (has(G, 'its') && !has(A, 'its') && seq(A, 'it', 'is')) return r('homo', "[Its] sin apóstrofo significa «su». Aquí es [it {is}], así que lleva apóstrofo: [It{'s}].");
    if (has(A, 'its') && !has(G, 'its') && seq(G, 'it', 'is')) return r('homo', "[It{'s}] es [it {is}]. Aquí hace falta el posesivo «su»: [its], sin apóstrofo.");
    if (has(G, 'your') && !has(A, 'your') && seq(A, 'you', 'are')) return r('homo', "[Your] significa «tu». Aquí es [you {are}]: [you{'re}].");
    if (has(A, 'your') && count(G, 'your') < count(A, 'your') && seq(G, 'you', 'are')) return r('homo', "[You{'re}] es [you {are}]. Aquí hace falta el posesivo «tu»: [your].");
    if (has(G, 'their', 'there') && !has(A, 'their', 'there') && seq(A, 'they', 'are')) return r('homo', "[Their] es «su» y [there] es «allí». Aquí es [they {are}]: [they{'re}].");
    if (has(A, 'their') && !has(G, 'their') && (has(G, 'there') || seq(G, 'they', 'are'))) return r('homo', "Aquí hace falta el posesivo «su (de ellos)»: [their]. [They{'re}] es [they {are}].");
    if (has(G, 'were', 'where') && !has(A, 'were', 'where') && seq(A, 'we', 'are')) return r('homo', "[Were] es pasado y [where] es «dónde». Aquí es [we {are}]: [we{'re}].");

    /* mismas palabras, otro orden */
    if (G.length === A.length && equal(G.slice().sort(), A.slice().sort())) {
      const lead = A.find((w) => MODAL.has(w) || BE.has(w) || w === 'have' || w === 'has');
      if (ask && MODAL.has(lead)) return r('invert', `En las preguntas solo se adelanta [${lead}]. {Be} se queda detrás de la persona: [${Bis.grammar.cap(lead)} you {be}…?]`);
      if (ask) return r('invert', `En las preguntas el verbo se adelanta al sujeto: primero {${lead || 'is'}}, después la persona.`);
      if (has(A, 'not') && Math.abs(G.indexOf('not') - A.indexOf('not')) === 1) return r('no', '[Not] va justo detrás del verbo, nunca delante.');
      return r('order', 'Tienes todas las palabras. Solo falla el orden.');
    }

    /* órdenes */
    if (A[0] === 'be' && BE.has(G[0]) && G[0] !== 'be') return r('base', 'Las órdenes empiezan por {Be}, sin cambiarlo: [{Be} quiet!]');
    if (A[0] === 'do' && A[1] === 'not' && !has(G, 'do')) return r('no', "Para prohibir se empieza siempre por [Don't {be}].");

    /* sujeto omitido */
    if (A[0] === 'there' && !has(G, 'there')) return r('there', '«Hay» necesita dos piezas: [there] y el verbo. Ninguna se puede omitir.');
    if (SUBJ.has(A[0]) && !has(G, A[0]) && (BE.has(G[0]) || G[0] === 'not' || G[0] === 'no' || MODAL.has(G[0]))) {
      return r('subject', A[0] === 'it'
        ? 'Falta el sujeto. En español no se dice, pero en inglés [it] es obligatorio.'
        : `Falta el sujeto [${A[0] === 'i' ? 'I' : A[0]}]. En inglés siempre hay que decir quién.`);
    }

    /* have / has been */
    if (has(A, 'been')) {
      if (!has(G, 'been') && !has(G, 'have', 'has')) return r('been', 'Empezó antes y sigue ahora: se usa [have] o [has] con {been}, no el presente.');
      if (has(A, 'has') && has(G, 'have') && !has(G, 'has')) return r('been', 'Con [he], [she] o [it] se usa [has], no [have].');
      if (has(A, 'have') && has(G, 'has') && !has(G, 'have')) return r('been', 'Con [I], [you], [we] o [they] se usa [have], no [has].');
      if (!has(G, 'been')) return r('base', 'Después de [have] o [has], el verbo es {been}.');
    }

    /* born */
    if (has(A, 'born') && nBe(G) < nBe(A)) return r('missing', 'En inglés «nacer» se dice [to be born]: no olvides {was} o {were}.');

    /* otra forma del verbo */
    const vx = subs.find((o) => BE.has(o.g) && BE.has(o.a));
    if (vx) {
      const { g: gw, a: aw, ai } = vx;
      if (aw === 'be') return r('base', `Después de [${MODAL.has(A[ai - 1]) ? A[ai - 1] : A.slice(0, ai).reverse().find((w) => MODAL.has(w) || w === 'to' || w === 'us') || 'to'}] el verbo no cambia: siempre {be}.`.replace('[us]', "[let's]"));
      if (aw === 'been') return r('base', 'Después de [have] o [has], el verbo es {been}.');
      if (has(A, 'there') && Math.abs(A.indexOf('there') - ai) === 1) {
        const many = aw === 'are' || aw === 'were';
        return r('there', many ? `Lo que viene detrás es plural: [there {${aw}}].` : `Lo que viene detrás es singular o no se cuenta: [there {${aw}}].`);
      }
      const s = subjectNear(A, ai, best);
      if (PAST.has(aw) && (PRES.has(gw) || gw === 'be')) return r('tense', `La frase habla del pasado: aquí va {${aw}}, no {${gw}}.`);
      if (PRES.has(aw) && PAST.has(gw)) return r('tense', `La frase habla del presente: aquí va {${aw}}, no {${gw}}.`);
      const p = s.toLowerCase();
      const eq = SUBJ.has(p) || !s ? '' : { are: / i$/.test(p) ? ' (= [we])' : ' (= [they])', were: / i$/.test(p) ? ' (= [we])' : ' (= [they])' }[aw] || '';
      if (/^people\b/.test(p)) return r('agree', `[People] es plural en inglés, como «personas»: [people {${aw}}].`);
      return r('agree', s ? `Con [${s}]${eq} va {${aw}}, no {${gw}}.` : `Aquí va {${aw}}, no {${gw}}.`);
    }

    /* falta el verbo */
    if (nBe(G) < nBe(A)) {
      const w = (miss.find((o) => BE.has(o.a)) || {}).a || aBe;
      if (w === 'be' && has(A, 'will')) return r('missing', 'Después de [will] falta el verbo: [will {be}].');
      if (A.some((x) => /ing$/.test(x) && x !== 'going' && x !== 'evening' && x !== 'morning')) return r('missing', `Falta {${w}}. Sin {be}, la forma en [-ing] se queda sin verbo.`);
      return r('missing', `Falta el verbo {${w}}. En inglés no se puede omitir.`);
    }
    if (nBe(G) > nBe(A)) {
      const w = (extra.find((o) => BE.has(o.g)) || {}).g;
      if (w) return r('order', `Sobra {${w}}: aquí basta con un verbo.`);
    }

    /* -ing */
    const ing = subs.find((o) => /ing$/.test(o.a) && o.a.length > 5 && !/ing$/.test(o.g));
    if (ing && nBe(A)) return r('ing', `Detrás de {${aBe}}, el otro verbo va en [-ing]: [${ing.a}].`);

    /* to */
    if (has(G, 'to') && !has(A, 'to')) {
      const m = A.find((w) => MODAL.has(w));
      if (m) return r('base', `Después de [${m}] no se pone [to]: [${m} {be}].`);
    }
    if (seq(A, 'to', 'be') && !has(G, 'to')) return r('base', 'Detrás de [want], [need] o [would like] hace falta [to {be}].');

    /* artículos */
    const art = (arr) => arr.filter((w) => w === 'a' || w === 'an').length;
    if (art(A) > art(G)) return r('article', `Falta el artículo: en singular, el nombre va con [${A.find((w) => w === 'a' || w === 'an')}].`);
    if (art(A) < art(G)) return r('article', 'Sobra el artículo: [a] y [an] solo acompañan a un nombre en singular.');
    if (has(A, 'an') && has(G, 'a') && !has(G, 'an')) return r('article', 'Delante de un sonido de vocal, [a] se convierte en [an].');
    if (has(A, 'a') && has(G, 'an') && !has(A, 'an')) return r('article', '[An] solo va delante de un sonido de vocal. Aquí es [a].');

    /* adjetivo en plural */
    const adj = subs.find((o) => o.g === o.a + 's' || o.g === o.a + 'es');
    if (adj && !/^(car|house|dog|friend|door|chair|seat)$/.test(adj.a)) return r('pluraladj', `Los adjetivos no tienen plural en inglés: siempre [${adj.a}].`);

    const demo = subs.find((o) => /^(this|that|these|those)$/.test(o.a) && /^(this|that|these|those)$/.test(o.g));
    if (demo) return r('agree', /^(these|those)$/.test(demo.a) ? `Con plural se usa [${demo.a}], no [${demo.g}].` : `Con singular se usa [${demo.a}], no [${demo.g}].`);

    const prep = subs.find((o) => /^(in|on|at|to|from|of)$/.test(o.a) && /^(in|on|at|to|from|of)$/.test(o.g));
    if (prep) return r('prep', { at: 'Aquí se usa [at]: [at home], [at work], [at school].', on: 'Aquí se usa [on]: encima de una superficie, un día o un escenario.', in: 'Aquí se usa [in]: dentro de un espacio, una ciudad o un país.', from: 'El origen se dice con [from].' }[prep.a] || `Aquí va [${prep.a}], no [${prep.g}].`);

    const time = subs.find((o) => /^(for|since|ago)$/.test(o.a));
    if (time) return r('time', { for: '[For] acompaña a una duración: [for two hours].', since: '[Since] marca cuándo empezó: [since Monday].', ago: '[Ago] significa «hace» y va al final: [two years ago].' }[time.a]);

    const pron = subs.find((o) => SUBJ.has(o.a));
    if (pron) return r('subject', `Aquí el sujeto es [${pron.a === 'i' ? 'I' : pron.a}]: ${PRON_ES[pron.a]}.`);

    if (miss.length === 1 && !extra.length && !subs.length) return r('word', `Te falta una palabra: [${miss[0].a === 'i' ? 'I' : miss[0].a}].`);
    if (extra.length === 1 && !miss.length && !subs.length) return r('word', `Te sobra una palabra: [${extra[0].g}].`);
    if (subs.length === 1 && !miss.length && !extra.length) return r('word', `Aquí se esperaba [${subs[0].a}], no [${subs[0].g}].`);
    return r('word', '');
  }

  function closest(g, cands) {
    let best = cands[0], cost = Infinity;
    for (const c of cands) {
      const k = align(g.t, c.c.t).cost;
      if (k < cost) { cost = k; best = c; }
    }
    return best;
  }

  /* check('Im tired', ["I'm tired."], {form:'short'}) */
  function check(given, answers, o = {}) {
    const cands = [].concat(answers).map((raw) => ({ raw: Bis.plain(raw), marked: raw, c: canon(Bis.plain(raw)) }));
    const g = canon(given);
    if (!g.t.length) return { ok: false, empty: true, best: cands[0].marked };
    const notes = [];
    const wrong = (c, tag, msg, ops) => {
      const bad = new Set();
      (ops || []).forEach((x) => { if (x.op === 'x' || x.op === '-') bad.add(g.ix[x.gi]); });
      return { ok: false, tag, msg, best: c.marked, words: g.words, bad };
    };

    let hit = cands.find((c) => equal(c.c.t, g.t));
    if (hit) {
      if (stranded(g, hit.c)) return wrong(hit, 'strand', "Al final de la frase no se contrae: [Yes, I {am}], nunca ~Yes, I'm~.");
      if (g.amnt) return wrong(hit, 'short', "~amn't~ no se usa en inglés estándar. Con [I] solo se contrae así: [I{'m} not].");
      if (o.form === 'short') {
        if (g.apos.length) return wrong(hit, 'apostrophe', `Falta el apóstrofo o está mal puesto: [${capI(g.apos[0])}]. Ocupa el sitio de la letra que desaparece.`);
        const exact = cands.find((c) => c.c.low.join(' ') === g.low.join(' '));
        if (!exact) return wrong(hit, 'short', 'La frase es correcta, pero aquí toca la forma contraída, con apóstrofo.');
        hit = exact;
      }
      if (o.form === 'long' && g.low.some((w) => /'(m|s|re|ll|ve)$|n't$/.test(w))) return wrong(hit, 'long', 'Aquí toca la forma larga, sin apóstrofo.');
      if (g.apos.length) notes.push(`Ojo con el apóstrofo: [${capI(g.apos[0])}].`);
      if (/(^|[\s"(])i(?=$|[\s',.!?])/.test(tidy(given))) notes.push('[I] se escribe siempre con mayúscula.');
      return { ok: true, notes, soft: g.apos.length > 0, best: hit.marked };
    }

    for (const c of cands) {
      if (c.c.t.length !== g.t.length) continue;
      const diff = c.c.t.map((w, i) => i).filter((i) => c.c.t[i] !== g.t[i]);
      if (diff.length === 1 && isTypo(g.t[diff[0]], c.c.t[diff[0]])) {
        return { ok: true, soft: true, notes: [`Se escribe [${c.c.t[diff[0]]}].`], best: c.marked };
      }
    }
    const c = closest(g, cands);
    const d = diagnose(g, c.c, c.raw);
    const verbs = (x) => x.t.filter((w) => BE.has(w)).join(' ');
    /* fine: el verbo es el que toca y lo que falla es el resto */
    return { ...wrong(c, d.tag, d.msg, d.ops), fine: !d.msg && !!verbs(g) && verbs(g) === verbs(c.c) };
  }

  /* Explica por qué una opción concreta no encaja en la frase */
  function explain(wrongSentence, rightSentence) {
    const g = canon(Bis.plain(wrongSentence)), a = canon(Bis.plain(rightSentence));
    if (equal(g.t, a.t)) {
      if (stranded(g, a)) return { tag: 'strand', msg: "Al final de la frase no se contrae: [Yes, I {am}], nunca ~Yes, I'm~." };
      if (g.amnt) return { tag: 'short', msg: "~amn't~ no se usa en inglés estándar. Con [I] solo se contrae así: [I{'m} not]." };
      if (g.apos.length) return { tag: 'apostrophe', msg: `El apóstrofo ocupa el sitio de la letra que falta: [${capI(g.apos[0])}].` };
      return { tag: '', msg: '' };
    }
    const d = diagnose(g, a, Bis.plain(rightSentence));
    return { tag: d.tag, msg: d.msg };
  }

  /* Pista: el texto correcto hasta la primera palabra que falta o falla */
  function nextWord(given, answers) {
    const g = rawWords(given).map((w) => w.toLowerCase());
    let best = '', depth = -1;
    for (const raw of [].concat(answers).map(Bis.plain)) {
      const shown = tidy(raw).split(' ');
      const low = shown.map((w) => w.toLowerCase().replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, ''));
      let k = 0;
      while (k < g.length && k < low.length && low[k] === g[k]) k++;
      if (k > depth) { depth = k; best = shown.slice(0, k + 1).join(' '); }
    }
    return best;
  }

  Bis.TAGS = {
    subject: { name: 'Olvidar el sujeto', tip: 'En inglés siempre hay que decir quién: [It {is} late], no ~Is late~.' },
    agree: { name: 'Confundir am, is y are', tip: '[I {am}], [he/she/it {is}], [you/we/they {are}].' },
    do: { name: 'Usar do con to be', tip: '{Be} pregunta y niega solo: [{Are} you ready?], no ~Do you are ready?~' },
    have: { name: 'Decir have en vez de be', tip: 'Edad, hambre, frío y razón van con {be}: [I {am} 20], [I {am} hungry].' },
    no: { name: 'Negar con no', tip: 'Se niega con [not], detrás del verbo: [She {is} not here].' },
    invert: { name: 'Preguntar sin mover el verbo', tip: 'El verbo pasa delante del sujeto: [Where {are} you?]' },
    missing: { name: 'Olvidar el verbo', tip: 'Ninguna de estas frases funciona sin {be}: [She {is} cooking].' },
    tense: { name: 'Mezclar presente y pasado', tip: 'Las palabras de tiempo mandan: [yesterday] pide {was} o {were}.' },
    base: { name: 'Cambiar be cuando no toca', tip: 'Después de [will], [can], [to]… el verbo es siempre {be}.' },
    been: { name: 'Presente en lugar de have been', tip: '«Llevo aquí dos horas» = [I have {been} here for two hours].' },
    there: { name: 'Traducir mal «hay»', tip: '[There {is}] con uno, [there {are}] con varios.' },
    homo: { name: "Confundir it's con its", tip: "Con apóstrofo hay verbo: [it{'s}] = [it {is}]. Sin apóstrofo, «su»." },
    strand: { name: 'Contraer al final', tip: "[Yes, I {am}], nunca ~Yes, I'm~." },
    short: { name: 'Formar la contracción', tip: "[I{'m}], [he{'s}], [they{'re}], {isn't}, {aren't}." },
    apostrophe: { name: 'Olvidar el apóstrofo', tip: 'El apóstrofo ocupa el sitio de la letra que falta.' },
    article: { name: 'Olvidar a o an', tip: '[She {is} a doctor], no ~She is doctor~.' },
    pluraladj: { name: 'Poner plural al adjetivo', tip: '[They {are} tall], no ~They are talls~.' },
    prep: { name: 'Elegir in, on o at', tip: '[in] dentro, [on] encima, [at] en un punto: [at home], [at work].' },
    order: { name: 'Orden de la frase', tip: 'Sujeto, verbo y resto: [He {is} a good actor].' },
    ing: { name: 'Olvidar la terminación -ing', tip: '{Be} + verbo en [-ing]: [We {are} waiting], no ~We are wait~.' },
    time: { name: 'For, since y ago', tip: '[for] + duración, [since] + inicio, duración + [ago].' },
  };

  Bis.grader = { check, explain, canon, align, nextWord, rawWords, edits };
})();
