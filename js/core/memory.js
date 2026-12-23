/* Bis · Memoria
   Repaso espaciado con el modelo FSRS-5 (parámetros por defecto).
   Cada tarjeta guarda estabilidad (s, en días), dificultad (d, 1-10), último repaso y próxima cita. */
(function () {
  'use strict';
  const Bis = window.Bis;
  const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
  const DECAY = -0.5, FACTOR = 19 / 81;
  const { clamp, DAY } = Bis;

  /* Notas: 1 fallo, 2 con ayuda, 3 bien, 4 fácil */
  const recall = (card, now = Date.now()) => (card && card.s ? Math.pow(1 + (FACTOR * Math.max(0, now - card.last)) / DAY / card.s, DECAY) : 0);
  const d0 = (g) => W[4] - Math.exp(W[5] * (g - 1)) + 1;

  function review(card, grade, now = Date.now()) {
    if (!card || !card.s) {
      const s = W[grade - 1];
      return { s, d: clamp(d0(grade), 1, 10), last: now, due: now + span(s, grade), n: 1, bad: grade === 1 ? 1 : 0 };
    }
    const elapsed = (now - card.last) / DAY;
    const R = recall(card, now);
    let { s, d } = card;
    if (elapsed < 0.5) {
      /* mismo día: ajuste corto, sin inflar la estabilidad */
      s = s * Math.exp(W[17] * (grade - 3 + W[18]));
      if (grade >= 3) s = Math.max(s, card.s);
      if (grade === 1) s = Math.min(s, card.s);
    } else if (grade === 1) {
      s = Math.min(card.s, W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)));
    } else {
      const k = Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1);
      s = s * (1 + k * (grade === 2 ? W[15] : grade === 4 ? W[16] : 1));
    }
    d = d + (-W[6] * (grade - 3) * (10 - d)) / 9;
    d = clamp(W[7] * d0(4) + (1 - W[7]) * d, 1, 10);
    s = clamp(s, 0.1, 365);
    return { s, d, last: now, due: now + span(s, grade), n: (card.n || 0) + 1, bad: (card.bad || 0) + (grade === 1 ? 1 : 0) };
  }
  /* Intervalo para un 90 % de recuerdo esperado: coincide con la estabilidad */
  function span(s, grade) {
    if (grade === 1) return 10 * 60e3;
    return Math.max(1, Math.round(s)) * DAY - 4 * 36e5;
  }

  /* Destreza: media móvil de aciertos × recuerdo estimado × cobertura.
     Dentro del mismo día solo cambia la media: repetir mucho hoy no alarga la memoria de golpe. */
  function trainSkill(sk, ok, grade, now = Date.now()) {
    const p = sk || { n: 0, a: 0 };
    const a = p.n ? p.a * 0.82 + (ok ? 0.18 : 0) : ok ? 1 : 0;
    let mem;
    if (!p.s) mem = review(null, ok ? 3 : 2, now);
    else if (now - p.last < DAY / 2) mem = { ...p, last: now, s: ok ? p.s : Math.max(0.6, p.s * 0.88) };
    else mem = ok ? review(p, Math.min(grade, 3), now) : { ...p, last: now, s: Math.max(0.6, p.s * 0.65) };
    return { s: mem.s, d: mem.d, last: now, n: p.n + 1, a };
  }
  function skillLevel(sk, now = Date.now()) {
    if (!sk || !sk.n) return 0;
    return clamp(sk.a * recall(sk, now) * Math.min(1, sk.n / 10), 0, 1);
  }

  Bis.memory = { review, recall, trainSkill, skillLevel };
})();
