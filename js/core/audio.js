/* Bis · Voz, dictado y efectos
   Voz: la de Claude cuando la página vive en claude.ai; si no, la del navegador.
   Dictado: el de Claude o, fuera de él, el reconocimiento del navegador. */
(function () {
  'use strict';
  const Bis = window.Bis;
  const cloud = (Bis.cloud = {});
  const inClaude = !!(window.claude && window.claude.use);
  Bis.inClaude = inClaude;

  /* ---------- Capacidades de la plataforma ---------- */
  function connect() {
    if (!inClaude) return;
    const want = ['tts', 'dictation', 'sample', 'db', 'user', 'downloads', 'desktop'];
    want.forEach((name) => {
      let p;
      try { p = window.claude.use(name); } catch (e) { return; }
      Promise.resolve(p).then((ns) => {
        if (!ns) return;
        cloud[name] = ns;
        if (name === 'tts') watchTts(ns);
        if ((name === 'db' || name === 'user') && cloud.db && cloud.user) Bis.store.cloudStart(cloud.db, cloud.user);
        Bis.emit('cloud', name);
      }).catch(() => {});
    });
  }

  /* ---------- Voz ---------- */
  const synth = window.speechSynthesis || null;
  let voices = [];
  const loadVoices = () => {
    voices = synth ? synth.getVoices().filter((v) => /^en/i.test(v.lang)) : [];
    Bis.emit('voice');
  };
  if (synth) {
    loadVoices();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices);
  }
  function bestVoice(slot = 0) {
    const score = (v) => (/natural|online|neural|premium|enhanced/i.test(v.name) ? 6 : 0) + (/google/i.test(v.name) ? 4 : 0) +
      (/aria|jenny|samantha|guy|libby|sonia|ryan/i.test(v.name) ? 2 : 0) + (/en[-_](US|GB)/i.test(v.lang) ? 1 : 0);
    const list = voices.slice().sort((a, b) => score(b) - score(a));
    return list[slot % Math.max(1, Math.min(list.length, 3))] || null;
  }

  let off = false; /* la persona ha apagado la lectura en voz alta */
  let turn = 0;
  const canSpeak = () => !off && !!(cloud.tts || voices.length);

  function watchTts(t) {
    try {
      t.onState(({ state, reason }) => {
        if (state === 'idle' && reason === 'not_granted') { off = true; Bis.emit('voice'); }
      });
    } catch (e) { /* sin estado */ }
    Bis.emit('voice');
  }

  function hush(keepCloud) {
    turn++;
    if (cloud.tts && !keepCloud) { try { cloud.tts.stop().catch(() => {}); } catch (e) { /* nada sonando */ } }
    if (synth) synth.cancel();
    document.querySelectorAll('.speaking:not(.mic)').forEach((b) => b.classList.remove('speaking'));
  }
  const stop = () => hush(false);

  const CAST_VOICE = { I: 'rounded', you: 'buttery', he: 'glassy', she: 'airy', it: 'rounded', we: 'buttery', they: 'glassy' };
  const SLOT = { I: 0, you: 1, he: 2, she: 1, it: 0, we: 0, they: 2 };

  /* say('She is ready.', {slow, who, btn}) → true si se ha oído entera */
  async function say(what, o = {}) {
    if (!canSpeak()) return false;
    const claude = !!cloud.tts && (Bis.store.s.voice !== 'browser' || !voices.length);
    hush(claude); /* la lectura nueva de Claude sustituye sola a la anterior */
    const mine = turn;
    const lines = (Array.isArray(what) ? what : [{ text: what, who: o.who }]).map((l) => ({ ...l, text: Bis.plain(l.text) }));
    const btn = o.btn;
    if (btn) btn.classList.add('speaking');
    const done = (v) => { if (btn) btn.classList.remove('speaking'); return v; };
    if (claude) {
      try {
        const rate = o.slow ? 0.7 : 1;
        if (lines.length === 1 && !lines[0].who) await cloud.tts.speak(lines[0].text, { language: 'en', rate });
        else await cloud.tts.speak(lines.map((l) => ({ text: l.text, voice: CAST_VOICE[l.who] || 'buttery', language: 'en', rate })));
        return done(true);
      } catch (e) {
        const code = e && e.code;
        if (code === 'not_granted') { off = true; Bis.emit('voice'); return done(false); }
        if (mine !== turn || ['stopped', 'no_gesture', 'busy'].includes(code)) return done(false);
        if (code === 'unavailable') { delete cloud.tts; Bis.emit('voice'); }
        if (!voices.length) Bis.emit('notice', code === 'rate_limited' ? 'Has escuchado mucho seguido. Prueba dentro de un rato.' : 'Ahora mismo no se puede leer en voz alta.');
      }
    }
    if (!voices.length) return done(false);
    for (const l of lines) {
      if (mine !== turn) return done(false);
      await new Promise((res) => {
        const u = new SpeechSynthesisUtterance(l.text);
        const v = bestVoice(SLOT[l.who] || 0);
        if (v) u.voice = v;
        u.lang = v ? v.lang : 'en-US';
        u.rate = o.slow ? 0.6 : 0.95;
        u.onend = u.onerror = () => res();
        synth.speak(u);
        setTimeout(res, 1500 + l.text.length * (o.slow ? 220 : 130));
      });
    }
    return done(mine === turn);
  }

  /* ---------- Dictado ---------- */
  const Rec = !inClaude && (window.SpeechRecognition || window.webkitSpeechRecognition);
  let micOff = false;
  const canListen = () => !micOff && !!(cloud.dictation || Rec);

  const MIC_TROUBLE = {
    not_granted: 'Sin permiso para usar el micrófono. Puedes escribir la respuesta.',
    unavailable: 'El dictado no está disponible aquí. Puedes escribir la respuesta.',
    rate_limited: 'El micrófono está ocupado. Prueba dentro de un momento.',
    upstream_error: 'El micrófono ha fallado. Prueba otra vez o escribe la respuesta.',
  };
  const REC_ERROR = { 'not-allowed': 'not_granted', 'service-not-allowed': 'not_granted', 'language-not-supported': 'unavailable', network: 'upstream_error', 'audio-capture': 'upstream_error' };

  /* listen({onText(texto, definitivo), onEnd(motivo, texto)}) escucha inglés y devuelve una función para parar */
  function listen({ onText, onEnd }) {
    stop();
    let text = '', ended = false;
    const subs = [];
    const finish = (why) => {
      if (ended) return;
      ended = true;
      subs.forEach((f) => f());
      if (why === 'not_granted' || why === 'unavailable') { micOff = true; Bis.emit('voice'); }
      if (MIC_TROUBLE[why]) Bis.emit('notice', MIC_TROUBLE[why]);
      onEnd(why, text.trim());
    };
    const d = cloud.dictation;
    if (d) {
      subs.push(d.onPartial(({ text: t }) => onText((text + ' ' + t).replace(/\s+/g, ' ').trim(), false)));
      subs.push(d.onFinal(({ text: t }) => { text += t; onText(text.trim(), true); }));
      subs.push(d.onState(({ state, reason }) => { if (state === 'idle') finish(reason || 'stopped'); }));
      d.start({ language: 'en' }).catch((e) => finish((e && e.code) || 'upstream_error'));
      return () => d.stop().then(() => finish('stopped'), () => finish('stopped'));
    }
    if (!Rec) { setTimeout(() => finish('unavailable'), 0); return () => {}; }
    const r = new Rec();
    r.lang = 'en-US';
    r.interimResults = true;
    r.onresult = (e) => {
      text = Array.from(e.results).map((x) => x[0].transcript).join(' ');
      onText(text.trim(), e.results[e.results.length - 1].isFinal);
    };
    r.onerror = (e) => finish(REC_ERROR[e.error] || 'stopped');
    r.onend = () => finish('stopped');
    try { r.start(); } catch (e) { setTimeout(() => finish('upstream_error'), 0); }
    return () => { try { r.stop(); } catch (e) { finish('stopped'); } };
  }

  /* ---------- Efectos: campanilla, madera y aplausos, todo sintetizado ---------- */
  let ctx = null;
  function audio() {
    if (!Bis.store.s.sfx) return null;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function tone(f, at, len, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, ctx.currentTime + at);
    g.gain.linearRampToValueAtTime(vol, ctx.currentTime + at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + len);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + at);
    o.stop(ctx.currentTime + at + len + 0.05);
  }
  let claps = null;
  const sfx = {
    ok() { if (audio()) { tone(784, 0, 0.35, 'sine', 0.09); tone(1175, 0.08, 0.5, 'sine', 0.08); } },
    no() { if (audio()) { tone(196, 0, 0.16, 'triangle', 0.13); tone(147, 0.05, 0.2, 'triangle', 0.1); } },
    tick() { if (audio()) tone(520, 0, 0.06, 'triangle', 0.05); },
    applause() {
      if (!audio()) return;
      if (!claps) {
        const sr = ctx.sampleRate, len = Math.floor(sr * 2.6);
        claps = ctx.createBuffer(2, len, sr);
        for (let ch = 0; ch < 2; ch++) {
          const d = claps.getChannelData(ch);
          for (let i = 0; i < 230; i++) {
            const t = Math.random(), at = Math.floor(t * (len - sr * 0.05));
            const vol = (0.25 + Math.random() * 0.75) * Math.min(1, t * 9) * (1 - Math.pow(t, 3)), tau = sr * (0.003 + Math.random() * 0.006);
            let last = 0;
            for (let k = 0; k < sr * 0.035; k++) {
              const x = (Math.random() * 2 - 1) * Math.exp(-k / tau) * vol;
              last = last * 0.45 + x * 0.55;
              d[at + k] += last * 0.42;
            }
          }
        }
      }
      const s = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = 0.5;
      s.buffer = claps;
      s.connect(g).connect(ctx.destination);
      s.start();
    },
  };

  Bis.audio = { connect, say, stop, canSpeak, listen, canListen, sfx, hasBrowserVoice: () => voices.length > 0 };
})();
