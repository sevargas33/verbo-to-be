/* Bis · Motor de conjugación
   Construye cualquier forma de «to be» (persona × tiempo × forma × contracción)
   y su equivalente en español con ser, estar o tener. */
(function () {
  'use strict';
  const Bis = window.Bis;

  const WHO = ['I', 'you', 'he', 'she', 'it', 'we', 'they'];
  const PRESENT = { I: 'am', you: 'are', he: 'is', she: 'is', it: 'is', we: 'are', they: 'are' };
  const PAST = { I: 'was', you: 'were', he: 'was', she: 'was', it: 'was', we: 'were', they: 'were' };
  const HAVE = { I: 'have', you: 'have', he: 'has', she: 'has', it: 'has', we: 'have', they: 'have' };
  const CLIP = { am: "'m", is: "'s", are: "'re", have: "'ve", has: "'s" };

  const TENSES = {
    past: { es: 'Pasado', en: 'was, were' },
    present: { es: 'Presente', en: 'am, is, are' },
    future: { es: 'Futuro', en: 'will be' },
    going: { es: 'Va a ser', en: 'going to be' },
    perfect: { es: 'Ha sido', en: 'have been' },
    would: { es: 'Sería', en: 'would be' },
  };
  const FORMS = { aff: 'Afirma', neg: 'Niega', ask: 'Pregunta' };

  /* Devuelve piezas con $ en el lugar del sujeto; las formas del verbo van entre llaves */
  function pieces(who, tense, form, short) {
    const p = PRESENT[who], w = PAST[who], hv = HAVE[who];
    switch (tense) {
      case 'past':
        if (form === 'ask') return [`{${w}}`, '$'];
        if (form === 'neg') return short ? ['$', `{${w}n't}`] : ['$', `{${w}}`, 'not'];
        return ['$', `{${w}}`];
      case 'future':
      case 'would': {
        const m = tense === 'future' ? 'will' : 'would';
        const no = tense === 'future' ? "won't" : "wouldn't";
        if (form === 'ask') return [m, '$', '{be}'];
        if (form === 'neg') return short ? ['$', no, '{be}'] : ['$', m, 'not', '{be}'];
        return short ? [tense === 'future' ? "$'ll" : "$'d", '{be}'] : ['$', m, '{be}'];
      }
      case 'going':
        if (form === 'ask') return [`{${p}}`, '$', 'going to', '{be}'];
        if (form === 'neg') {
          if (!short) return ['$', `{${p}}`, 'not going to', '{be}'];
          return who === 'I' ? ["${'m}", 'not going to', '{be}'] : ['$', `{${p}n't}`, 'going to', '{be}'];
        }
        return short ? ['${' + CLIP[p] + '}', 'going to', '{be}'] : ['$', `{${p}}`, 'going to', '{be}'];
      case 'perfect':
        if (form === 'ask') return [hv, '$', '{been}'];
        if (form === 'neg') return short ? ['$', hv + "n't", '{been}'] : ['$', hv, 'not', '{been}'];
        return short ? ['$' + CLIP[hv], '{been}'] : ['$', hv, '{been}'];
      default:
        if (form === 'ask') return [`{${p}}`, '$'];
        if (form === 'neg') {
          if (!short) return ['$', `{${p}}`, 'not'];
          return who === 'I' ? ["${'m}", 'not'] : ['$', `{${p}n't}`];
        }
        return short ? ['${' + CLIP[p] + '}'] : ['$', `{${p}}`];
    }
  }

  const cap = (s) => s.replace(/^(\{?)([a-záéíóúñ])/i, (m, a, b) => a + b.toUpperCase());
  const DET_EN = /^(My|The|Your|His|Her|Our|Their|This|That|These|Those|People|Everybody|You|He|She|It|We|They|A|An)(?=\s|$)/;
  const DET_ES = /^(Mi|Mis|Tu|Tus|Su|Sus|El|La|Los|Las|Un|Una|Él|Ella|Ellos|Ellas|Usted|Ustedes|Nosotros|Nosotras|Yo|Tú|Todos|Todo|Nuestro|Nuestra|Nuestros|Nuestras|Esto|Eso|Este|Esta)(?=\s|$)/;
  const low = (s, det) => (det.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

  /* say({who:'she', subject:'My sister', tense:'past', form:'ask', rest:'at home'}) → «{Was} my sister at home?» */
  function say(o) {
    const who = o.who || 'I';
    const subj = o.subject || who;
    const ask = (o.form || 'aff') === 'ask';
    const list = pieces(who, o.tense || 'present', o.form || 'aff', !!o.short);
    let s = list.map((x, i) => x.split('$').join(i === 0 && !o.wh ? subj : low(subj, DET_EN))).join(' ');
    if (o.rest) s += ' ' + o.rest;
    if (o.wh) s = o.wh + ' ' + s;
    return cap(s) + (o.bare ? '' : ask ? '?' : '.');
  }

  /* ---------- Español ---------- */
  const IDX = { I: 0, you: 1, he: 2, she: 2, it: 2, we: 3, they: 4 };
  const ES = {
    ser: {
      present: 'soy|eres|es|somos|son', past: 'era|eras|era|éramos|eran', future: 'seré|serás|será|seremos|serán',
      going: 'voy a ser|vas a ser|va a ser|vamos a ser|van a ser', perfect: 'he sido|has sido|ha sido|hemos sido|han sido', would: 'sería|serías|sería|seríamos|serían',
    },
    estar: {
      present: 'estoy|estás|está|estamos|están', past: 'estaba|estabas|estaba|estábamos|estaban', future: 'estaré|estarás|estará|estaremos|estarán',
      going: 'voy a estar|vas a estar|va a estar|vamos a estar|van a estar', perfect: 'he estado|has estado|ha estado|hemos estado|han estado', would: 'estaría|estarías|estaría|estaríamos|estarían',
    },
    tener: {
      present: 'tengo|tienes|tiene|tenemos|tienen', past: 'tenía|tenías|tenía|teníamos|tenían', future: 'tendré|tendrás|tendrá|tendremos|tendrán',
      going: 'voy a tener|vas a tener|va a tener|vamos a tener|van a tener', perfect: 'he tenido|has tenido|ha tenido|hemos tenido|han tenido', would: 'tendría|tendrías|tendría|tendríamos|tendrían',
    },
  };
  const esVerb = (verb, who, tense) => ES[verb][tense || 'present'].split('|')[IDX[who]];

  /* decir({who, subject:'Mi hermana', verb:'estar', tense, form, rest:'en casa', when:'ahora'}) → «¿Está mi hermana en casa ahora?»
     Con un lugar, el sujeto va antes; con un adjetivo o «tener», después: «¿Es triste la película?» */
  function decir(o) {
    const v = esVerb(o.verb, o.who, o.tense);
    const s0 = o.subject && low(o.subject, DET_ES);
    const place = o.verb === 'estar' && /^(en |aquí|cerca |de )/.test(o.rest || '');
    const parts = o.form === 'ask'
      ? place ? [v, s0, o.rest, o.when] : [v, o.rest, s0, o.when]
      : [o.subject, o.form === 'neg' && 'no', v, o.rest, o.when];
    const s = cap(parts.filter(Boolean).join(' '));
    return o.form === 'ask' ? '¿' + s + '?' : s + '.';
  }

  /* ---------- ¿A qué pronombre equivale el sujeto de una frase? ---------- */
  const HE = ['leo', 'tom', 'omar', 'luis', 'your first teacher', 'my brother', 'my father', 'my son', 'the king', 'your brother', 'your son', 'that man'];
  const SHE = ['ana', 'nora', 'marta', 'emma', 'my best friend', 'your teacher', 'my sister', 'my mother', 'my daughter', 'the queen', 'your sister', 'that woman', 'the director'];

  /* Si la frase lleva una marca {…}, solo interesa la parte donde está */
  const FINITE = /\b(am|is|are|was|were|will|be)\b|'(m|s|re|ll)\b/i;
  function focus(sentence) {
    const parts = String(sentence).match(/[^.?!]+[.?!]*/g) || [String(sentence)];
    let p = parts.find((x) => x.includes('{')) || (parts.length > 1 && !FINITE.test(parts[0]) ? parts[1] : parts[0]);
    const cut = p.search(/,? (but|because|when|and) (?=\{?(I|you|he|she|it|we|they)\b)/i);
    if (cut > 0 && FINITE.test(p.slice(0, cut)) && p.indexOf('{') > cut) p = p.slice(cut).replace(/^,? \w+ /, '');
    return p.trim();
  }

  function whoOf(sentence) {
    const s = ' ' + Bis.plain(focus(sentence)).toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    const none = { who: null, pron: false };
    if (/^ (there|how many) /.test(s) || /^ (is|are|was|were|will) there /.test(s) || /^ there's /.test(s)) return none;
    if (/^ (be|don't be|let's|please|what time|everybody|yes) (?!i |you |he |she |it |we |they )/.test(s)) return none;
    if (/ and i('| )/.test(s.slice(0, 30))) return { who: 'we', pron: false };
    const m = s.match(/ (i|you|he|she|it|we|they)(?='| )/);
    const at = m ? s.indexOf(m[0]) : 99;
    if (at <= 14) return { who: m[1] === 'i' ? 'I' : m[1], pron: true };
    const head = s.slice(0, 36);
    if (/^ [a-z]+ and [a-z]+ /.test(head)) return { who: 'they', pron: false };
    const hit = (list) => list.some((n) => head.includes(' ' + n + ' ') || head.includes(' ' + n + "'"));
    if (hit(HE)) return { who: 'he', pron: false };
    if (hit(SHE)) return { who: 'she', pron: false };
    if (m) return { who: m[1] === 'i' ? 'I' : m[1], pron: true };
    if (/ (are|were|aren't|weren't) /.test(s)) return { who: 'they', pron: false };
    if (/ (is|was|isn't|wasn't|will) /.test(s)) return { who: 'it', pron: false };
    return none;
  }

  /* Primera forma del verbo que aparece en una frase */
  function verbIn(sentence) {
    const mark = (String(sentence).match(/\{([^}]+)\}/) || [])[1];
    if (mark && Bis.verbKey(mark)) return Bis.verbKey(mark);
    const s = Bis.plain(focus(sentence)).toLowerCase().replace(/[’]/g, "'");
    const at = (re) => { const i = s.search(re); return i < 0 ? 999 : i; };
    const helped = at(/\b(will|won't|can|can't|cannot|must|should|would|might|may|to|let's|don't|have|has|haven't|hasn't)\b[^.?!]*\bbe(en)?\b|\b(be|been)\b|'(s|ve|ll|d) been?\b/);
    const m = s.match(/\b(am|is|are|was|were|isn't|aren't|wasn't|weren't)\b|[a-z]+('m|'s|'re)\b/);
    if (helped < (m ? m.index + (m[2] ? m[0].length - m[2].length + 1 : 0) : 999)) return 'be';
    return m ? Bis.verbKey(m[1] || m[2]) : '';
  }

  Bis.grammar = { WHO, PRESENT, PAST, HAVE, TENSES, FORMS, pieces, say, decir, esVerb, whoOf, verbIn, cap };
})();
