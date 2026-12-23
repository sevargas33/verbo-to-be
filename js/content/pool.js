/* Bis · Generador de práctica libre
   Combina sujetos y complementos para crear frases nuevas en cualquier tiempo y forma.
   Los adjetivos elegidos no cambian de género en español, así la traducción siempre concuerda. */
(function () {
  'use strict';
  const Bis = window.Bis;
  const { pick, shuffle, grammar, plain } = Bis;

  /* [persona, inglés, español] — sin español cuando el verbo ya lo dice */
  const SUBJECTS = [
    ['I', 'I', ''], ['you', 'you', ''], ['we', 'we', ''], ['he', 'he', 'Él'], ['she', 'she', 'Ella'], ['they', 'they', 'Ellos'],
    ['he', 'My brother', 'Mi hermano'], ['she', 'My sister', 'Mi hermana'], ['they', 'My parents', 'Mis padres'], ['they', 'Ana and Leo', 'Ana y Leo'],
    ['we', 'My friends and I', 'Mis amigos y yo'], ['she', 'The director', 'La directora'], ['they', 'The actors', 'Los actores'], ['she', 'Nora', 'Nora'],
    ['they', 'Your friends', 'Tus amigos'], ['they', 'The children', 'Los niños'], ['he', 'Omar', 'Omar'], ['he', 'The king', 'El rey'],
  ];
  const THINGS = [
    ['it', 'The cat', 'La gata', [['hungry', 'hambre', 'tener'], ['thirsty', 'sed', 'tener'], ['on the stage', 'en el escenario', 'estar'], ['at home', 'en casa', 'estar']]],
    ['it', 'The movie', 'La película', [['interesting', 'interesante', 'ser'], ['sad', 'triste', 'ser'], ['important', 'importante', 'ser']]],
    ['it', 'The exam', 'El examen', [['easy', 'fácil', 'ser'], ['difficult', 'difícil', 'ser']]],
    ['it', 'The theater', 'El teatro', [['big', 'grande', 'ser'], ['near here', 'cerca de aquí', 'estar']]],
    ['they', 'The keys', 'Las llaves', [['on the table', 'en la mesa', 'estar'], ['here', 'aquí', 'estar'], ['in the car', 'en el coche', 'estar']]],
    ['they', 'The songs', 'Las canciones', [['sad', 'tristes', 'ser'], ['different', 'diferentes', 'ser']]],
  ];
  /* [inglés singular, español singular, verbo, inglés plural, español plural, solo presente] */
  const PLACES = [
    ['at home', 'en casa', 'estar'], ['at work', 'en el trabajo', 'estar'], ['at school', 'en la escuela', 'estar'], ['in the theater', 'en el teatro', 'estar'],
    ['in the kitchen', 'en la cocina', 'estar'], ['in the garden', 'en el jardín', 'estar'], ['on the stage', 'en el escenario', 'estar'], ['here', 'aquí', 'estar'],
  ];
  const TRAITS = [
    ['happy', 'feliz', 'estar', 'happy', 'felices'], ['sad', 'triste', 'estar', 'sad', 'tristes'], ['kind', 'amable', 'ser', 'kind', 'amables'],
    ['young', 'joven', 'ser', 'young', 'jóvenes'], ['brave', 'valiente', 'ser', 'brave', 'valientes'], ['different', 'diferente', 'ser', 'different', 'diferentes'],
    ['important', 'importante', 'ser', 'important', 'importantes'], ['punctual', 'puntual', 'ser', 'punctual', 'puntuales'],
    ['a student', 'estudiante', 'ser', 'students', 'estudiantes'], ['a journalist', 'periodista', 'ser', 'journalists', 'periodistas'],
    ['an artist', 'artista', 'ser', 'artists', 'artistas'], ['a dentist', 'dentista', 'ser', 'dentists', 'dentistas'],
  ];
  const STATES = [
    ['hungry', 'hambre', 'tener'], ['thirsty', 'sed', 'tener'], ['cold', 'frío', 'tener'], ['hot', 'calor', 'tener'], ['sleepy', 'sueño', 'tener'],
    ['in a hurry', 'prisa', 'tener'], ['right', 'razón', 'tener'], ['afraid', 'miedo', 'tener'], ['lucky', 'suerte', 'tener'],
  ];
  const WHEN = {
    past: [['yesterday', 'ayer'], ['last night', 'anoche'], ['an hour ago', 'hace una hora']],
    present: [['now', 'ahora'], ['today', 'hoy']],
    future: [['tomorrow', 'mañana'], ['tonight', 'esta noche'], ['next week', 'la semana que viene']],
  };
  /* Rasgos estables: suenan raros con «ayer» o «mañana», así que van sin palabra de tiempo */
  const FIXED = new Set(['kind', 'young', 'brave', 'different', 'important', 'punctual', 'right', 'lucky', 'interesting', 'easy', 'difficult', 'big', 'near here',
    'a student', 'students', 'a journalist', 'journalists', 'an artist', 'artists', 'a dentist', 'dentists']);

  const many = (who) => who === 'we' || who === 'they';
  const skillOf = (who, tense, form, verb) => (tense === 'past' ? (form === 'aff' ? 'was' : 'wasnt') : tense === 'future' ? 'will'
    : form === 'neg' ? 'neg' : form === 'ask' ? 'ask' : verb === 'tener' ? 'have' : who === 'I' ? 'am' : many(who) || who === 'you' ? 'are' : 'is');

  /* Una combinación de sujeto y complemento coherente */
  function combo(o = {}) {
    if (!o.tener && Math.random() < 0.22) {
      const t = pick(THINGS), c = pick(t[3]);
      return { who: t[0], subject: t[1], sujeto: t[2], en: c[0], es: c[1], verb: c[2] };
    }
    const s = pick(SUBJECTS);
    const c = o.tener ? pick(STATES) : pick(pick([PLACES, TRAITS, TRAITS, STATES]));
    const pl = many(s[0]);
    return { who: s[0], subject: s[1], sujeto: s[2], en: (pl && c[3]) || c[0], es: (pl && c[4]) || c[1], verb: c[2] };
  }

  /* Frase completa en inglés y español */
  function build(o = {}) {
    const c = combo(o);
    const tense = pick(o.tenses || ['present']), form = pick(o.forms || ['aff']);
    const t = !FIXED.has(c.en) && (tense !== 'present' || Math.random() < 0.3) ? pick(WHEN[tense]) : null;
    const tail = t ? ' ' + t[0] : '';
    const mk = (f, short) => grammar.say({ who: c.who, subject: c.subject, tense, form: f, short, rest: c.en + tail });
    const tr = (f) => grammar.decir({ who: c.who, subject: c.sujeto, verb: c.verb, tense, form: f, rest: c.es, when: t && t[1] });
    return { ...c, tense, form, mk, tr, s: mk(form), sp: tr(form), k: skillOf(c.who, tense, form, c.verb) };
  }

  const OPTIONS = {
    present: { aff: ['am', 'is', 'are'], neg: ["'m not", "isn't", "aren't"], ask: ['Am', 'Is', 'Are'] },
    past: { aff: ['was', 'were'], neg: ["wasn't", "weren't"], ask: ['Was', 'Were'] },
  };
  const swap = { am: 'is', is: 'are', are: 'is', was: 'were', were: 'was' };

  const MAKE = {
    pick(f) {
      const x = { t: 'pick', s: f.s, es: f.sp, k: f.k };
      if (f.tense === 'future') {
        x.s = f.s.replace(/\bwill (not )?\{be\}/, (m, n) => (n ? "{won't be}" : '{will be}')).replace(/^Will (.+?) \{be\}/, 'Will $1 {be}');
        x.o = /\{be\}/.test(x.s) ? ['be', f.who === 'I' ? 'am' : many(f.who) || f.who === 'you' ? 'are' : 'is', 'to be']
          : /won't/.test(x.s) ? ["won't be", "won't is", "don't will be"] : ['will be', f.who === 'I' ? 'will am' : 'will is', 'be'];
        return x;
      }
      if (f.form === 'neg') {
        x.s = f.mk('neg', true);
        if (f.who === 'I' && f.tense === 'present') x.s = x.s.replace("{'m} not", "{'m not}");
        const set = OPTIONS[f.tense].neg;
        x.o = f.who === 'I' && f.tense === 'present' ? ["'m not", " amn't", " isn't"] : f.tense === 'present' ? ["isn't", "aren't", "don't"] : [...set, "didn't"];
        return x;
      }
      x.o = f.tense === 'past' ? [...OPTIONS.past[f.form], f.form === 'ask' ? 'Did' : grammar.PRESENT[f.who]] : OPTIONS.present[f.form].slice();
      x.o = Bis.uniq(x.o);
      return x;
    },
    gap: (f) => ({ t: 'gap', s: f.s, es: f.sp, k: f.k }),
    order: (f) => ({ t: 'order', s: plain(f.s), es: f.sp, k: f.k }),
    say: (f) => ({ t: 'say', es: f.sp, a: Bis.uniq([plain(f.s), ...extra(f)]), k: f.k }),
    turn(f) {
      const to = f.form === 'aff' ? pick(['neg', 'ask']) : f.form;
      return { t: 'turn', from: plain(f.mk('aff')), ask: to === 'neg' ? 'niega' : 'pregunta', a: Bis.uniq([plain(f.mk(to, to === 'neg')), plain(f.mk(to))]), es: f.tr(to), k: skillOf(f.who, f.tense, to, f.verb) };
    },
    fix(f) {
      const right = plain(f.s);
      return { t: 'fix', bad: spoil(f, right), a: Bis.uniq([right, ...extra(f)]), es: f.sp, k: f.k };
    },
  };
  /* Variantes que también se aceptan */
  function extra(f) {
    const a = [];
    if (f.form === 'neg') a.push(plain(f.mk('neg', true)));
    if (f.verb === 'tener' && f.en.startsWith('afraid')) a.push(plain(f.s).replace('afraid', 'scared'));
    return a;
  }
  /* Introduce un error típico de hispanohablante */
  function spoil(f, right) {
    const ways = [];
    const v = (f.tense === 'past' ? grammar.PAST : grammar.PRESENT)[f.who];
    if (f.tense === 'future') ways.push(() => right.replace(/\bbe\b/, f.who === 'I' ? 'am' : many(f.who) || f.who === 'you' ? 'are' : 'is'));
    else {
      ways.push(() => right.replace(new RegExp('\\b' + v + '\\b', 'i'), (m) => (m[0] === m[0].toUpperCase() ? grammar.cap(swap[v]) : swap[v])));
      if (f.form === 'ask') ways.push(() => plain(f.mk('aff')).replace(/\.$/, '?'), () => {
        const a = plain(f.mk('aff')).replace(/\.$/, '');
        return 'Do ' + (/^(I|Ana|Nora|Omar)\b/.test(a) ? a : a.charAt(0).toLowerCase() + a.slice(1)) + '?';
      });
      if (f.form === 'neg') ways.push(() => right.replace(v + ' not', 'no ' + v));
      if (f.form === 'aff' && f.verb === 'tener' && f.tense === 'present') ways.push(() => right.replace(new RegExp('\\b' + v + '\\b'), { I: 'have', you: 'have', we: 'have', they: 'have' }[f.who] || 'has'));
      if (f.form === 'aff' && !f.sujeto && f.who !== 'you') ways.push(() => grammar.cap(right.replace(/^(I|We) /, '')));
    }
    for (let i = 0; i < 6; i++) {
      const s = pick(ways)();
      if (s !== right && !Bis.grader.check(s, [right]).ok) return s;
    }
    return right.replace(/\bnot\b/, 'no');
  }

  /* generate({tenses, forms, kinds, n}) → ejercicios nuevos, sin repetir frase */
  function generate(o = {}) {
    const kinds = o.kinds && o.kinds.length ? o.kinds : ['pick', 'gap', 'order', 'turn', 'fix', 'say'];
    const out = [], seen = new Set();
    let guard = 0;
    while (out.length < (o.n || 12) && guard++ < 400) {
      const kind = kinds[out.length % kinds.length];
      const f = build(o);
      const x = MAKE[kind](f);
      const key = x.s || x.from || x.es;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(x);
    }
    return o.mix === false ? out : shuffle(out);
  }

  /* ---------- Contrarreloj ---------- */
  const NAMES = {
    I: ['I'], you: ['you'], he: ['he', 'Leo', 'my father', 'Omar', 'the king', 'my brother'], she: ['she', 'Nora', 'my mother', 'the queen', 'my sister'],
    it: ['it', 'the cat', 'my house', 'the news', 'everybody', 'the weather', 'this book'], we: ['we', 'Ana and I', 'my friends and I', 'you and I'],
    they: ['they', 'Ana and Leo', 'my parents', 'people', 'the actors', 'these books', 'the children'],
  };
  const TIMES = { past: ['yesterday', 'last night', 'two days ago', 'in 1999'], present: ['now', 'today', 'at the moment'], future: ['tomorrow', 'next week', 'soon'] };
  const RUSH = {
    presente: { name: 'am, is, are', keys: ['am', 'is', 'are'], make: () => { const w = pick(grammar.WHO); return { text: pick(NAMES[w]), right: grammar.PRESENT[w], who: w }; } },
    pasado: { name: 'was, were', keys: ['was', 'were'], make: () => { const w = pick(grammar.WHO); return { text: pick(NAMES[w]), right: grammar.PAST[w], who: w }; } },
    todo: { name: 'Los tres tiempos', keys: ['am', 'is', 'are', 'was', 'were', 'will be'], make: () => {
      const w = pick(grammar.WHO), t = pick(['past', 'present', 'present', 'future']);
      return { text: pick(NAMES[w]), time: pick(TIMES[t]), right: t === 'past' ? grammar.PAST[w] : t === 'future' ? 'will be' : grammar.PRESENT[w], who: w };
    } },
  };

  Bis.pool = { generate, build, RUSH };
})();
