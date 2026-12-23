/* Bis · Ilustraciones
   Todo el arte es SVG generado aquí: el elenco (un personaje por pronombre),
   los carteles de los ocho actos y los iconos de la interfaz.
   La luz viene siempre de arriba a la izquierda. Los trajes usan variables CSS:
   --c (traje), --ct (adornos). Así el mismo actor cambia de traje al cambiar de verbo. */
(function () {
  'use strict';
  const Bis = (window.Bis = window.Bis || {});

  const INK = '#1c1320';
  const BONE = '#f6efe4';
  const GOLD = '#f5b335';
  const SHADE = 'rgba(24,8,30,.24)';
  const LIGHT = 'rgba(255,255,255,.2)';
  const SKIN = {
    light: ['#f7d0ae', '#dfa47b'],
    tan: ['#e6aa78', '#c5834f'],
    brown: ['#ab6b41', '#854d2a'],
    deep: ['#74462c', '#55301f'],
  };

  let serial = 0;
  const uid = (p) => p + ++serial;
  const n1 = (v) => Math.round(v * 10) / 10;

  /* Curva cerrada con ondas: sirve para gorgueras, pelo rizado y cuellos */
  function wavy(cx, cy, rx, ry, waves, depth, from = 0, to = Math.PI * 2) {
    const steps = Math.max(24, Math.round(waves * 8));
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const a = from + ((to - from) * i) / steps;
      const k = 1 + depth * Math.cos(((a - from) / (Math.PI * 2)) * Math.PI * 2 * waves);
      d += (i ? 'L' : 'M') + n1(cx + rx * k * Math.cos(a)) + ' ' + n1(cy + ry * k * Math.sin(a));
    }
    return d;
  }

  function ruff(cx, cy, rx = 47, ry = 15, n = 15) {
    let folds = '';
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2;
      const c = Math.cos(a), s = Math.sin(a);
      folds += `M${n1(cx + rx * 0.42 * c)} ${n1(cy + ry * 0.42 * s)}L${n1(cx + rx * 0.86 * c)} ${n1(cy + ry * 0.86 * s)}`;
    }
    return `<path d="${wavy(cx, cy + 4, rx, ry, n, 0.075)}Z" fill="${SHADE}"/>
      <path d="${wavy(cx, cy, rx, ry, n, 0.075)}Z" fill="#fff"/>
      <path d="${folds}" stroke="#d3c7da" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="${cx}" cy="${cy - 1}" rx="${n1(rx * 0.44)}" ry="${n1(ry * 0.44)}" fill="#cdbfd6"/>`;
  }

  /* Capa o jubón: base, plano de sombra a la derecha y canto de luz a la izquierda */
  function cloak(cx, top, half, extra = '') {
    const id = uid('ck');
    const d = `M${cx - half * 0.46} ${top}C${cx - half * 0.86} ${top + 5} ${cx - half} ${top + 36} ${cx - half * 1.06} 244L${cx + half * 1.06} 244C${cx + half} ${top + 36} ${cx + half * 0.86} ${top + 5} ${cx + half * 0.46} ${top}Z`;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath>
      <path class="costume" d="${d}" fill="var(--c)"/>
      <g clip-path="url(#${id})">
        ${extra}
        <path d="M${cx + half * 0.3} ${top - 6}C${cx + half * 0.62} ${top + 36} ${cx + half * 0.5} ${top + 70} ${cx + half * 0.42} 250H${cx + half * 1.4}V${top - 6}Z" fill="${SHADE}"/>
        <path d="M${cx - half * 0.5} ${top - 4}C${cx - half * 0.9} ${top + 6} ${cx - half * 1.02} ${top + 40} ${cx - half * 1.1} 250H${cx - half * 0.96}C${cx - half * 0.88} ${top + 46} ${cx - half * 0.8} ${top + 14} ${cx - half * 0.36} ${top + 6}Z" fill="${LIGHT}"/>
      </g>`;
  }

  function buttons(cx, from, gap = 19, count = 5) {
    let s = `<path d="M${cx} ${from - 12}V246" stroke="var(--ct)" stroke-width="3"/>`;
    for (let i = 0; i < count; i++) s += `<circle cx="${cx}" cy="${from + i * gap}" r="4.4" fill="var(--ct)"/>`;
    return s;
  }

  /* Cara: óvalo, plano de sombra, orejas y facciones mínimas */
  function face(cx, cy, tone, o = {}) {
    const [base, dark] = SKIN[tone];
    const rx = o.rx || 30, ry = o.ry || 35;
    const id = uid('fc');
    const d = `M${cx - rx} ${cy - 7}C${cx - rx} ${cy - ry * 1.12} ${cx + rx} ${cy - ry * 1.12} ${cx + rx} ${cy - 7}C${cx + rx} ${cy + ry * 0.72} ${cx + rx * 0.46} ${cy + ry + 2} ${cx} ${cy + ry + 2}C${cx - rx * 0.46} ${cy + ry + 2} ${cx - rx} ${cy + ry * 0.72} ${cx - rx} ${cy - 7}Z`;
    const look = o.look || 0;
    const eyes = o.noEyes ? '' : `
      <ellipse class="blink" cx="${cx - 11 + look}" cy="${cy}" rx="3.3" ry="4" fill="${INK}"/>
      <ellipse class="blink" cx="${cx + 12 + look}" cy="${cy}" rx="3.3" ry="4" fill="${INK}"/>
      <path d="M${cx - 17 + look} ${cy - 10.5}q6 -4.5 12 -1M${cx + 6 + look} ${cy - 11.5}q6 -3.5 12 1" stroke="${o.brow || INK}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    const mouth = o.mouth === undefined
      ? `<path d="M${cx - 8} ${cy + 21}q9 7.5 18 -1" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" fill="none"/>`
      : o.mouth;
    return `${o.noEars ? '' : `<ellipse cx="${cx - rx}" cy="${cy + 2}" rx="5.5" ry="8" fill="${base}"/><ellipse cx="${cx + rx}" cy="${cy + 2}" rx="5.5" ry="8" fill="${dark}"/>`}
      <clipPath id="${id}"><path d="${d}"/></clipPath>
      <path d="${d}" fill="${base}"/>
      <g clip-path="url(#${id})">
        <path d="M${cx + 13} ${cy - ry - 6}C${cx + 24} ${cy - 10} ${cx + 22} ${cy + 16} ${cx + 4} ${cy + ry + 6}H${cx + rx + 8}V${cy - ry - 6}Z" fill="${dark}"/>
      </g>
      <path d="M${cx + 2} ${cy + 1}L${cx + 7} ${cy + 13}Q${cx + 2} ${cy + 16} ${cx - 3} ${cy + 13}Z" fill="${dark}"/>
      ${eyes}${mouth}`;
  }

  function hand(x, y, tone, r = 10) {
    const [base, dark] = SKIN[tone];
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${base}"/><path d="M${x + r * 0.2} ${y - r}A${r} ${r} 0 0 1 ${x + r * 0.2} ${y + r}A${r * 1.5} ${r * 1.5} 0 0 0 ${x + r * 0.2} ${y - r}Z" fill="${dark}"/>`;
  }

  function skull(x, y, k = 1) {
    return `<g class="skull" transform="translate(${x} ${y}) scale(${k})">
      <path d="M-23 -4C-23 -32 23 -32 23 -4C23 6 18 10 14 13L13 22Q0 28 -13 22L-14 13C-18 10 -23 6 -23 -4Z" fill="${BONE}"/>
      <path d="M8 -24C24 -18 26 4 14 13L13 22Q8 24.500 2 25C12 14 16 -8 8 -24Z" fill="#d8c9b4"/>
      <ellipse cx="-9.500" cy="-1" rx="6.200" ry="7" fill="${INK}"/><ellipse cx="9.500" cy="-1" rx="6.200" ry="7" fill="${INK}"/>
      <path d="M0 6L-3.500 12H3.500Z" fill="${INK}"/>
      <path d="M-7 17V23M0 18V25M7 17V23" stroke="${INK}" stroke-width="2.200"/>
    </g>`;
  }

  function bobHair(cx, cy) {
    return {
      back: `<path d="M${cx - 36} ${cy + 26}C${cx - 42} ${cy - 50} ${cx + 42} ${cy - 50} ${cx + 37} ${cy + 26}C${cx + 34} ${cy + 33} ${cx + 24} ${cy + 32} ${cx + 22} ${cy + 24}H${cx - 21}C${cx - 24} ${cy + 32} ${cx - 34} ${cy + 33} ${cx - 36} ${cy + 26}Z" fill="${INK}"/>`,
      front: `<path d="M${cx - 31} ${cy - 2}C${cx - 32} ${cy - 40} ${cx + 32} ${cy - 40} ${cx + 32} ${cy - 2}C${cx + 26} ${cy - 16} ${cx + 12} ${cy - 13} ${cx + 1} ${cy - 17}C${cx - 10} ${cy - 13} ${cx - 25} ${cy - 16} ${cx - 31} ${cy - 2}Z" fill="${INK}"/>`,
    };
  }

  function beret(cx, cy) {
    return `<path d="M${cx + 22} ${cy - 2}C${cx + 34} ${cy - 30} ${cx + 56} ${cy - 40} ${cx + 78} ${cy - 34}C${cx + 72} ${cy - 24} ${cx + 66} ${cy - 21} ${cx + 60} ${cy - 11}C${cx + 50} ${cy - 5} ${cx + 38} ${cy} ${cx + 24} ${cy + 4}Z" fill="var(--ct)"/>
      <path d="M${cx + 26} ${cy}C${cx + 40} ${cy - 18} ${cx + 54} ${cy - 27} ${cx + 72} ${cy - 32}" stroke="${INK}" stroke-width="1.800" fill="none" opacity=".45"/>
      <path d="M${cx - 38} ${cy + 3}C${cx - 42} ${cy - 21} ${cx + 38} ${cy - 27} ${cx + 38} ${cy - 1}C${cx + 36} ${cy + 9} ${cx + 10} ${cy + 4} ${cx} ${cy + 5}C${cx - 14} ${cy + 6} ${cx - 34} ${cy + 13} ${cx - 38} ${cy + 3}Z" fill="${INK}"/>
      <path d="M${cx - 30} ${cy - 4}C${cx - 24} ${cy - 15} ${cx - 6} ${cy - 18} ${cx + 8} ${cy - 17}" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  }

  /* ---------- El elenco ---------- */

  function figI() {
    const h = bobHair(114, 84);
    return `${cloak(108, 134, 64, buttons(112, 164))}
      ${h.back}${ruff(113, 130)}${face(114, 84, 'light')}${h.front}${beret(114, 50)}
      <path class="costume" d="M70 176C52 172 48 156 50 134L24 134C16 170 26 206 62 214Z" fill="var(--c)"/>
      <path d="M50 134C48 156 52 172 70 176L66 196C44 188 36 164 38 134Z" fill="${SHADE}"/>
      <path d="M22 136H52V127Q37 121 22 127Z" fill="#fff"/><path d="M40 124.500Q47 125 52 127V136H40Z" fill="#d3c7da"/>
      ${hand(37, 118, 'light', 12)}${skull(37, 90, 1)}`;
  }

  function figYou() {
    const lens = (x) => `<circle cx="${x}" cy="82" r="14.500" fill="${INK}"/><circle cx="${x}" cy="82" r="9.500" fill="#bfd0ff"/><path d="M${x - 6} 78a7.500 7.500 0 0 1 7 -4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    return `<path d="${wavy(100, 62, 45, 42, 13, 0.06)}Z" fill="#3b1c14"/>
      <path d="${wavy(104, 66, 41, 38, 13, 0.06)}Z" fill="#2a120e"/>
      ${cloak(100, 134, 66, `<path d="M78 128L100 196L122 128Z" fill="#fff"/><path d="M78 128L100 196L88 200L62 140Z" fill="var(--ct)"/><path d="M122 128L100 196L112 200L138 140Z" fill="var(--ct)"/><circle cx="100" cy="212" r="4.400" fill="var(--ct)"/><circle cx="100" cy="230" r="4.400" fill="var(--ct)"/>`)}
      <path d="M88 116H112V136Q100 144 88 136Z" fill="${SKIN.brown[1]}"/>
      ${face(100, 84, 'brown', { noEyes: true, mouth: `<path d="M92 107q8 7 17 -1q-1 9 -9 9q-7 0 -8 -8Z" fill="${INK}"/>` })}
      <path d="M100 142L80 131V153ZM100 142L120 131V153Z" fill="${INK}"/><circle cx="100" cy="142" r="5" fill="${INK}"/>
      <path class="costume" d="M168 240C182 200 176 150 158 126L136 136C146 160 144 184 128 200Z" fill="var(--c)"/>
      <path d="M150 129.500C166 160 168 200 152 226L168 240C182 200 176 150 158 126Z" fill="${SHADE}"/>
      <path d="M131 90L148 120" stroke="${INK}" stroke-width="5.500" stroke-linecap="round"/>
      ${lens(86)}${lens(115)}<path d="M96 78H106" stroke="${INK}" stroke-width="6"/>
      <path d="M133 137L160 124L155 115L130 127Z" fill="#fff"/>${hand(144, 116, 'brown', 11)}`;
  }

  function figHe() {
    const chain = [[64, 158], [72, 173], [84, 184], [100, 188], [116, 184], [128, 173], [136, 158]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${GOLD}"/>`).join('');
    return `${cloak(100, 134, 74, `${chain}<circle cx="100" cy="203" r="10" fill="${GOLD}"/><circle cx="100" cy="203" r="4.500" fill="var(--c)"/>`)}
      ${ruff(100, 132, 50, 15, 15)}
      ${face(100, 84, 'tan', { mouth: '', brow: '#5b2412' })}
      <path d="M69 80C68 126 84 150 100 150C116 150 132 126 131 80C128 96 118 99 109 96C104 94 96 94 91 96C82 99 72 96 69 80Z" fill="#8c3417"/>
      <path d="M112 97C122 98 129 94 131 80C132 126 116 150 100 150C112 136 118 116 112 97Z" fill="#682210"/>
      <path d="M100 100C92 93 80 97 74 106C84 111 95 110 100 105C105 110 116 111 126 106C120 97 108 93 100 100Z" fill="#b3491f"/>
      <path d="M94 113q6 4 12 0" stroke="${INK}" stroke-width="2.800" stroke-linecap="round" fill="none"/>
      <path d="M130 56C158 44 182 56 188 86C174 76 160 78 148 73C138 70 132 64 130 56Z" fill="var(--ct)"/>
      <path d="M134 59C154 56 172 66 184 82" stroke="${INK}" stroke-opacity=".4" stroke-width="1.800" fill="none"/>
      <path d="M62 58C56 28 144 26 138 58Z" fill="${INK}"/>
      <path d="M52 62C52 50 148 50 148 62C148 70 124 66 100 66C76 66 52 70 52 62Z" fill="${INK}"/>
      <path d="M64 52Q100 44 136 52" stroke="var(--ct)" stroke-width="5" fill="none"/>
      <path d="M70 42C76 34 86 32 96 32" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  }

  function figShe() {
    let rays = '';
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + (Math.PI * i) / 14;
      rays += `M${n1(100 + 30 * Math.cos(a))} ${n1(124 + 30 * Math.sin(a))}L${n1(100 + 66 * Math.cos(a))} ${n1(126 + 66 * Math.sin(a))}`;
    }
    const lace = [150, 165, 180, 195].map((y) => `M88 ${y}L112 ${y + 11}M112 ${y}L88 ${y + 11}`).join('');
    return `<path d="${wavy(100, 126, 71, 71, 26, 0.045, Math.PI * 0.94, Math.PI * 2.06)}Z" fill="#fff"/>
      <path d="${rays}" stroke="#d3c7da" stroke-width="2.600" stroke-linecap="round"/>
      <ellipse class="costume" cx="46" cy="178" rx="27" ry="30" fill="var(--c)"/><ellipse class="costume" cx="154" cy="178" rx="27" ry="30" fill="var(--c)"/>
      <ellipse cx="154" cy="178" rx="27" ry="30" fill="${SHADE}"/>
      <path d="M36 156q-9 22 0 44M50 152q-4 26 0 52M150 152q4 26 0 52M164 156q9 22 0 44" stroke="var(--ct)" stroke-width="4" stroke-linecap="round" fill="none"/>
      ${cloak(100, 136, 50, `<path d="M80 130H120L106 222L100 232L94 222Z" fill="var(--ct)"/><path d="${lace}" stroke="${INK}" stroke-width="2.400" stroke-linecap="round" opacity=".55"/>`)}
      <path d="M88 112H112V140Q100 150 88 140Z" fill="${SKIN.brown[1]}"/>
      <path d="M100 42C84 14 48 28 56 66C58 84 66 92 72 94L128 94C134 92 142 84 144 66C152 28 116 14 100 42Z" fill="#2b1420"/>
      ${face(100, 86, 'brown', { noEars: true, mouth: `<path d="M90 108q5 -4 10 -1q5 -3 10 1q-4 7 -10 7q-6 0 -10 -7Z" fill="#7b1236"/>` })}
      <path d="M70 84C70 56 88 50 100 58C112 50 130 56 130 84C126 70 114 64 100 66C86 64 74 70 70 84Z" fill="#2b1420"/>
      <path d="M62 50C66 36 78 32 88 38" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M77 40L74 14L88 27L100 6L112 27L126 14L123 40Q100 32 77 40Z" fill="${GOLD}"/>
      <path d="M112 27L126 14L123 40Q114 36.500 106 36Z" fill="#c9820f"/>
      <circle cx="100" cy="28" r="4" fill="var(--c)"/><circle cx="74" cy="13" r="3.600" fill="${GOLD}"/><circle cx="100" cy="5" r="3.600" fill="${GOLD}"/><circle cx="126" cy="13" r="3.600" fill="${GOLD}"/>
      <circle cx="70" cy="108" r="4.500" fill="#fff"/><circle cx="130" cy="108" r="4.500" fill="#d3c7da"/>
      <path d="M78 142q22 15 44 0" stroke="#fff" stroke-width="5" stroke-dasharray=".1 7.400" stroke-linecap="round" fill="none"/>`;
  }

  function figIt() {
    return `<path d="M138 228C182 226 192 178 168 160C154 150 142 166 154 174" stroke="${INK}" stroke-width="15" stroke-linecap="round" fill="none"/>
      <path d="M58 244C52 192 68 152 100 152C132 152 148 192 142 244Z" fill="${INK}"/>
      <path d="M84 244V214Q84 206 92 206T100 214V244M100 214Q100 206 108 206T116 214V244" stroke="#fff" stroke-opacity=".16" stroke-width="3" fill="none"/>
      <path d="M66 196C70 176 78 166 88 162" stroke="#fff" stroke-opacity=".2" stroke-width="4" stroke-linecap="round" fill="none"/>
      ${ruff(100, 154, 47, 15, 15)}
      <path d="M61 112L62 62Q63 57 68 61L94 84H106L132 61Q137 57 138 62L139 112C139 138 122 148 100 148C78 148 61 138 61 112Z" fill="${INK}"/>
      <path d="M69 88L70 74L83 86ZM131 88L130 74L117 86Z" fill="var(--ct)"/>
      <ellipse class="blink" cx="83" cy="110" rx="10.500" ry="9.500" fill="${GOLD}"/><ellipse class="blink" cx="117" cy="110" rx="10.500" ry="9.500" fill="${GOLD}"/>
      <ellipse class="blink" cx="83" cy="110" rx="2.800" ry="7.400" fill="${INK}"/><ellipse class="blink" cx="117" cy="110" rx="2.800" ry="7.400" fill="${INK}"/>
      <path d="M95 122H105L100 128Z" fill="var(--ct)"/>
      <path d="M100 128V131M100 131q-6 6 -11 1M100 131q6 6 11 1" stroke="#fff" stroke-opacity=".6" stroke-width="2.200" stroke-linecap="round" fill="none"/>
      <path d="M72 124L46 118M72 129L46 131M128 124L154 118M128 129L154 131" stroke="#fff" stroke-opacity=".75" stroke-width="1.800" stroke-linecap="round"/>
      <path d="M67 104C68 96 72 91 78 89" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  }

  function bunPerson(cx, cy, tone) {
    return `<circle cx="${cx + 4}" cy="${cy - 47}" r="16" fill="#6d2a12"/><circle cx="${cx + 8}" cy="${cy - 45}" r="12" fill="#4f1b0b"/>
      <path d="M${cx - 34} ${cy + 6}C${cx - 38} ${cy - 48} ${cx + 38} ${cy - 48} ${cx + 34} ${cy + 6}Z" fill="#6d2a12"/>
      ${face(cx, cy, tone)}
      <path d="M${cx - 31} ${cy - 4}C${cx - 32} ${cy - 40} ${cx + 32} ${cy - 40} ${cx + 32} ${cy - 4}C${cx + 24} ${cy - 24} ${cx - 2} ${cy - 20} ${cx - 10} ${cy - 24}C${cx - 18} ${cy - 20} ${cx - 27} ${cy - 16} ${cx - 31} ${cy - 4}Z" fill="#6d2a12"/>`;
  }

  function figWe() {
    const h = bobHair(84, 88);
    return `${cloak(176, 136, 64, buttons(180, 168))}
      ${ruff(176, 134, 45, 14)}${bunPerson(176, 90, 'deep')}
      ${cloak(80, 138, 64, buttons(76, 170))}
      ${h.back}${ruff(83, 136, 45, 14)}${face(84, 88, 'light', { look: 1 })}${h.front}${beret(84, 54)}
      <path class="costume" d="M112 158C140 150 176 156 204 172L198 196C172 186 146 184 116 192Z" fill="var(--c)"/>
      <path d="M116 192C146 184 172 186 198 196L201 184C172 172 142 172 114 180Z" fill="${SHADE}"/>
      <path d="M198 168L210 176L202 200L191 195Z" fill="#fff"/>${hand(213, 189, 'light', 12)}`;
  }

  function figThey() {
    const bell = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="${GOLD}"/><path d="M${x - 3} ${y + 2}h6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    const jester = `${cloak(150, 122, 56, `<path d="M150 116V246H220V116Z" fill="var(--ct)"/><path d="M132 150l9 12l-9 12l-9 -12ZM132 190l9 12l-9 12l-9 -12Z" fill="var(--ct)"/><path d="M168 150l9 12l-9 12l-9 -12ZM168 190l9 12l-9 12l-9 -12Z" fill="var(--c)"/>`)}
      ${ruff(150, 118, 46, 14)}${face(150, 74, 'tan')}
      <path class="costume" d="M118 70C112 40 92 30 74 44C68 50 70 60 78 62C90 56 98 62 104 82Z" fill="var(--c)"/>
      <path d="M182 70C188 40 208 30 226 44C232 50 230 60 222 62C210 56 202 62 196 82Z" fill="var(--ct)"/>
      <path class="costume" d="M116 74C118 30 140 20 150 8L150 62C136 58 124 62 116 74Z" fill="var(--c)"/>
      <path d="M184 74C182 30 160 20 150 8L150 62C164 58 176 62 184 74Z" fill="var(--ct)"/>
      ${bell(76, 66)}${bell(224, 66)}${bell(150, 9)}`;
    const knight = `${cloak(62, 146, 54, `<path d="M8 176Q62 200 116 176M8 204Q62 228 116 204" stroke="var(--ct)" stroke-width="5" fill="none"/>`)}
      <path d="M62 60C40 44 26 58 14 48C18 74 40 78 60 72Z" fill="var(--ct)"/>
      <path d="M30 148C26 80 40 62 62 62C84 62 98 80 94 148Q62 160 30 148Z" fill="#cdd6ea"/>
      <path d="M70 63C86 68 98 84 94 148Q84 152 72 153C84 128 84 88 70 63Z" fill="#94a2c8"/>
      <path d="M31 104H93" stroke="${INK}" stroke-width="9"/><path d="M62 62V153" stroke="#94a2c8" stroke-width="4"/>
      <path d="M42 124h.1M50 124h.1M42 133h.1M50 133h.1M74 124h.1M82 124h.1M74 133h.1M82 133h.1" stroke="${INK}" stroke-width="4.400" stroke-linecap="round"/>`;
    const lady = `<path d="M262 58C296 80 302 160 290 244H254Z" fill="#fff" opacity=".85"/>
      <path d="M212 70L268 6L258 78Z" fill="var(--ct)"/><path d="M244 34L268 6L258 78L246 76Z" fill="${SHADE}"/>
      ${cloak(238, 148, 54, `<path d="M222 142L238 196L254 142Z" fill="var(--ct)"/>`)}
      <path d="M206 98C202 60 274 58 270 98L272 128H204Z" fill="#f0c265"/>
      ${ruff(238, 146, 43, 13)}${face(238, 102, 'light', { noEars: true, look: -1 })}
      <path d="M206 92C206 62 270 62 270 92C260 78 246 78 238 80C228 78 216 78 206 92Z" fill="#f0c265"/>
      <path d="M206 84Q238 64 270 84" stroke="var(--c)" stroke-width="6" fill="none"/>`;
    return `${jester}${knight}${lady}`;
  }

  const CAST = {
    I: { w: 200, draw: figI, name: 'Yo, en escena' },
    you: { w: 200, draw: figYou, name: 'Tú, en la butaca' },
    he: { w: 200, draw: figHe, name: 'El rey' },
    she: { w: 200, draw: figShe, name: 'La reina' },
    it: { w: 200, draw: figIt, name: 'La gata del teatro' },
    we: { w: 256, draw: figWe, name: 'Nosotros, el dúo' },
    they: { w: 300, draw: figThey, name: 'La compañía' },
  };

  const cache = {};
  function figure(who, cls = '') {
    const f = CAST[who];
    if (!f) return '';
    /* los id de los clipPath deben ser únicos por copia, por eso se dibuja cada vez */
    return `<svg class="fig fig-${who} ${cls}" viewBox="0 0 ${f.w} 240" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${f.draw()}</svg>`;
  }

  /* Busto recortado para retratos pequeños (diálogos, listas) */
  function portrait(who) {
    const box = { I: '66 24 96 116', you: '48 14 104 116', he: '44 22 112 126', she: '32 0 136 136', it: '46 50 108 116', we: '30 24 200 130', they: '60 0 180 130' }[who];
    const f = CAST[who];
    return `<svg class="portrait" viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${f.draw()}</svg>`;
  }

  /* ---------- Carteles de los actos (300 × 340) ---------- */

  function cape(x, y, base, trim, k = 1) {
    const id = uid('cp');
    const d = 'M-14 0C-34 6 -44 30 -50 128Q0 146 50 128C44 30 34 6 14 0Q0 10 -14 0Z';
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <path d="M0 -26a9 9 0 1 1 9 9q-9 2 -9 11L-34 12H34L0 -6" stroke="${INK}" stroke-width="4.500" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <clipPath id="${id}"><path d="${d}"/></clipPath>
      <path d="${d}" fill="${base}"/>
      <g clip-path="url(#${id})"><path d="M18 -4C34 40 30 90 24 150H60V-4Z" fill="${SHADE}"/><path d="M-24 6C-38 30 -46 90 -48 130H-41C-37 80 -32 40 -14 8Z" fill="${LIGHT}"/>
      <path d="M0 4V150" stroke="${trim}" stroke-width="4"/><path d="M-52 121Q0 139 52 121V150H-52Z" fill="${trim}"/></g>
      ${[34, 58, 82, 106].map((v) => `<circle cx="0" cy="${v}" r="5" fill="${trim}"/>`).join('')}
    </g>`;
  }

  const POSTERS = {
    /* 1 · Tres trajes en el perchero */
    trajes: () => `<path d="M-1400 276H1700V340H-1400Z" fill="#e79a1c"/>
      <path d="M22 74H278" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><circle cx="22" cy="74" r="9" fill="${INK}"/><circle cx="278" cy="74" r="9" fill="${INK}"/>
      <path d="M36 74V296M264 74V296M18 298H54M246 298H282" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="150" cy="298" rx="98" ry="8" fill="${SHADE}"/>
      ${cape(84, 104, '#f0a01a', '#7a4300', 1.02)}${cape(216, 104, '#2a45d0', '#bfd0ff', 1.02)}${cape(150, 104, '#d9346b', '#ffd3e0', 1.12)}`,

    /* 2 · Las tijeras que recortan la «o» */
    tijeras: () => `<circle cx="150" cy="150" r="118" fill="#b81f54"/>
      <text x="58" y="196" class="ptype" font-size="150" fill="#fff">n</text><text x="196" y="196" class="ptype" font-size="150" fill="#fff">t</text>
      <path d="M176 66c14 0 21 9 21 21c0 17 -12 32 -29 37l-4 -8c9 -4 14 -10 15 -17c-10 1 -20 -5 -20 -17c0 -9 7 -16 17 -16Z" fill="${GOLD}"/>
      <text x="0" y="0" class="ptype" font-size="104" fill="#ff9dbb" transform="translate(196 318) rotate(24)">o</text>
      <g transform="translate(118 246) rotate(-38)">
        <path d="M-8 -6L104 -22Q112 -20 106 -14L0 14Z" fill="#dfe5f5"/><path d="M-8 6L104 26Q112 25 106 18L0 -14Z" fill="#a9b4d6"/>
        <circle cx="4" cy="0" r="6" fill="${INK}"/>
        <path d="M-10 -8C-30 -30 -66 -34 -72 -16C-76 2 -40 6 -10 -2ZM-10 8C-30 30 -66 34 -72 16C-76 -2 -40 -6 -10 2Z" fill="none" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/>
      </g>`,

    /* 3 · La gata cuya cola pregunta */
    pregunta: () => `<circle cx="150" cy="168" r="128" fill="#ffe6a3"/><path d="M-1400 296H1700V340H-1400Z" fill="#141c5e"/><path d="M46 296A128 128 0 0 0 254 296Z" fill="#e9c462"/>
      <path d="M152 226C150 176 220 168 214 108C209 56 122 44 102 98" stroke="${INK}" stroke-width="27" stroke-linecap="round" fill="none"/>
      <path d="M94 304C86 262 116 240 150 240C184 240 214 262 206 304Q150 316 94 304Z" fill="${INK}"/>
      <path d="M116 262L113 224Q114 218 119 222L138 236H162L181 222Q186 218 187 224L184 262C184 282 168 290 150 290C132 290 116 282 116 262Z" fill="${INK}"/>
      <path d="M126 246C128 240 132 236 138 236" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round" fill="none"/>
      <ellipse cx="136" cy="262" rx="9" ry="8" fill="${GOLD}"/><ellipse cx="164" cy="262" rx="9" ry="8" fill="${GOLD}"/><ellipse cx="136" cy="262" rx="2.600" ry="6.400" fill="${INK}"/><ellipse cx="164" cy="262" rx="2.600" ry="6.400" fill="${INK}"/>
      <path d="M145 274H155L150 279Z" fill="#ff9dbb"/>`,

    /* 4 · Dos máscaras para un solo verbo */
    mascaras: () => `<path d="M-1400 262H0C80 232 220 292 300 252H1700V340H-1400Z" fill="#ff9dbb"/>
      <path d="M196 92C250 84 262 120 288 108M58 100C28 92 22 130 6 124" stroke="${GOLD}" stroke-width="10" stroke-linecap="round" fill="none"/>
      <g transform="translate(190 176) rotate(12)">
        <path d="M-66 -78Q0 -96 66 -78C74 10 50 82 0 98C-50 82 -74 10 -66 -78Z" fill="#7b1236"/><path d="M20 -88Q46 -86 66 -78C74 10 50 82 0 98C36 60 44 -20 20 -88Z" fill="#560a24"/>
        <path d="M-46 -20Q-28 -44 -8 -22Q-28 -10 -46 -20ZM46 -20Q28 -44 8 -22Q28 -10 46 -20Z" fill="#ffd3e0"/><path d="M-30 56Q0 14 30 56Q0 40 -30 56Z" fill="#ffd3e0"/>
        <path d="M-50 -48L-14 -56M50 -48L14 -56" stroke="#ffd3e0" stroke-width="6" stroke-linecap="round"/>
      </g>
      <g transform="translate(112 158) rotate(-10)">
        <path d="M-68 -80Q0 -100 68 -80C78 14 52 86 0 102C-52 86 -78 14 -68 -80Z" fill="#fff"/><path d="M24 -92Q48 -88 68 -80C78 14 52 86 0 102C40 60 48 -20 24 -92Z" fill="#e6d6e2"/>
        <path d="M-48 -14Q-28 -46 -8 -14Q-28 -28 -48 -14ZM48 -14Q28 -46 8 -14Q28 -28 48 -14Z" fill="${INK}"/><path d="M-38 28Q0 44 38 28Q30 72 0 74Q-30 72 -38 28Z" fill="${INK}"/>
        <path d="M-22 60Q0 48 22 60Q12 73 0 74Q-12 73 -22 60Z" fill="#d9346b"/>
        <path d="M-52 -50Q-30 -66 -12 -54M52 -50Q30 -66 12 -54" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
      </g>`,

    /* 5 · Hay una silla, hay dos sillas */
    sillas: () => {
      const chair = (x, y, k, a, b) => `<g transform="translate(${x} ${y}) scale(${k})">
        <path d="M-34 -4L-38 66M34 -4L38 66M-22 -8L-24 50M22 -8L24 50" stroke="${b}" stroke-width="8" stroke-linecap="round"/>
        <path d="M-36 -120Q0 -146 36 -120L32 -10H-32Z" fill="${a}"/><path d="M12 -132Q26 -128 36 -120L32 -10H8Q18 -70 12 -132Z" fill="${SHADE}"/>
        <path d="M-22 -108Q0 -122 22 -108L20 -34H-20Z" fill="${b}"/>
        <path d="M-42 -18H42L48 6Q0 16 -48 6Z" fill="${a}"/><path d="M10 -18H42L48 6Q30 10 12 11Z" fill="${SHADE}"/></g>`;
      return `<path d="M-1400 248H1700V340H-1400Z" fill="#8fa6f7"/>
        <path d="M58 0H118L150 292H22Z" fill="#fff" opacity=".6"/><ellipse cx="86" cy="292" rx="66" ry="13" fill="#fff" opacity=".85"/>
        ${chair(86, 222, 1.02, '#d9346b', '#7b1236')}
        ${chair(252, 196, 0.8, '#2a45d0', '#141c5e')}${chair(188, 232, 0.94, '#2a45d0', '#141c5e')}`;
    },

    /* 6 · El reloj de arena */
    reloj: () => `<circle cx="222" cy="84" r="46" fill="#8f1a48"/><circle cx="242" cy="72" r="40" fill="#5e1030"/>
      <path d="M-1400 292H1700V340H-1400Z" fill="#3d071d"/><ellipse cx="150" cy="298" rx="94" ry="10" fill="rgba(0,0,0,.35)"/>
      <path d="M92 74C92 140 138 152 138 178C138 204 92 216 92 282H208C208 216 162 204 162 178C162 152 208 140 208 74Z" fill="#ffd3e0" opacity=".9"/>
      <path d="M176 74H208C208 140 162 152 162 178C162 204 208 216 208 282H176C184 224 152 206 152 178C152 150 184 132 176 74Z" fill="#d48aa4" opacity=".75"/>
      <path d="M104 112Q150 126 196 112C188 138 152 152 150 176C148 152 112 138 104 112Z" fill="${GOLD}"/><path d="M150 170V262" stroke="${GOLD}" stroke-width="5"/>
      <path d="M94 280C98 254 130 246 150 236C170 246 202 254 206 280Z" fill="${GOLD}"/><path d="M150 236C170 246 202 254 206 280H164C170 262 164 248 150 236Z" fill="#c9820f"/>
      <path d="M104 88Q100 116 116 132" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>
      <rect x="76" y="54" width="148" height="22" rx="6" fill="#f5b335"/><rect x="76" y="278" width="148" height="22" rx="6" fill="#f5b335"/><path d="M168 54H218a6 6 0 0 1 6 6V70a6 6 0 0 1 -6 6H168ZM168 278H218a6 6 0 0 1 6 6V294a6 6 0 0 1 -6 6H168Z" fill="#c9820f"/>
      <path d="M84 76V278M216 76V278" stroke="#c9820f" stroke-width="7"/>`,

    /* 7 · La bola de cristal */
    bola: () => {
      const g = uid('bg');
      const star = (x, y, r) => `<path d="M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z" fill="#ffe6a3"/>`;
      return `<defs><linearGradient id="${g}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#bfd0ff"/><stop offset="1" stop-color="#4a63e8"/></linearGradient></defs>
        ${star(50, 62, 15)}${star(252, 48, 20)}${star(270, 150, 9)}${star(34, 168, 9)}
        <path d="M-1400 286H0C60 268 240 268 300 286H1700V340H-1400Z" fill="#d9346b"/>
        <path d="M94 250H206L226 296H74Z" fill="${GOLD}"/><path d="M160 250H206L226 296H170Z" fill="#c9820f"/>
        <circle cx="150" cy="164" r="96" fill="url(#${g})"/><path d="M204 84A96 96 0 0 1 128 257A110 110 0 0 0 204 84Z" fill="#141c5e" opacity=".35"/>
        ${star(150, 164, 46)}<path d="M82 138A72 72 0 0 1 122 96" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/>
        <path d="M20 340C20 280 32 246 58 222C66 214 76 222 71 232C82 214 94 224 86 238C98 226 106 238 97 250C108 244 112 254 104 263C92 280 76 296 76 340Z" fill="${SKIN.tan[0]}"/>
        <path d="M280 340C280 280 268 246 242 222C234 214 224 222 229 232C218 214 206 224 214 238C202 226 194 238 203 250C192 244 188 254 196 263C208 280 224 296 224 340Z" fill="${SKIN.tan[1]}"/>
        <path d="M14 312H82V340H14ZM218 312H286V340H218Z" fill="#7b1236"/>`;
    },

    /* 8 · La marioneta: el verbo que mueve a otros verbos */
    marioneta: () => `<path d="M-1400 290H1700V340H-1400Z" fill="#d98a0b"/><ellipse cx="150" cy="298" rx="76" ry="10" fill="${SHADE}"/>
      <path d="M150 50V120M72 62L104 196M228 62L196 176M104 56L128 262M196 56L176 262" stroke="${INK}" stroke-width="2.600"/>
      <g transform="rotate(-6 150 46)"><rect x="56" y="36" width="188" height="17" rx="8" fill="#6d2a12"/><rect x="141" y="8" width="18" height="76" rx="8" fill="#8c3b1c"/><path d="M56 47Q150 53 244 47V45Q244 53 236 53H64Q56 53 56 45Z" fill="#471706"/></g>
      <path d="M132 214L126 262L112 290M166 214L174 262L190 288" stroke="#2a45d0" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="M96 292H124Q124 280 112 280ZM180 290H208Q206 278 192 278Z" fill="${INK}"/>
      <path d="M130 172L108 196L92 176M170 172L196 178L214 156" stroke="#d9346b" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="91" cy="173" r="8" fill="${SKIN.light[0]}"/><circle cx="216" cy="153" r="8" fill="${SKIN.light[1]}"/>
      <path d="M126 164H174L180 222Q150 234 120 222Z" fill="#d9346b"/><path d="M150 164H174L180 222Q166 228 150 229Z" fill="#2a45d0"/>
      <path d="M150 176l8 11l-8 11l-8 -11ZM150 202l8 11l-8 11l-8 -11Z" fill="#ffe6a3"/>
      ${ruff(150, 163, 34, 10, 13)}
      <g transform="translate(150 134) scale(.78)">${face(0, 0, 'light')}</g>
      <path d="M124 128C112 108 96 104 88 116C98 114 108 122 116 140ZM176 128C188 108 204 104 212 116C202 114 192 122 184 140Z" fill="#2a45d0"/>
      <path d="M124 130C124 104 138 98 150 96C162 98 176 104 176 130C166 116 134 116 124 130Z" fill="#d9346b"/><circle cx="88" cy="118" r="5.500" fill="#fff"/><circle cx="212" cy="118" r="5.500" fill="#fff"/>`,
  };

  const POSTER_BG = {
    trajes: '#ffd584', tijeras: '#d9346b', pregunta: '#2a45d0', mascaras: '#ffc6d5',
    sillas: '#c4d1ff', reloj: '#5e1030', bola: '#151c52', marioneta: '#f5b335',
  };
  const POSTER_DARK = { tijeras: 1, pregunta: 1, reloj: 1, bola: 1 };

  function poster(name, cls = '') {
    return `<svg class="poster-art ${cls}" viewBox="0 0 300 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><rect width="300" height="340" fill="${POSTER_BG[name]}"/>${POSTERS[name]()}</svg>`;
  }

  /* ---------- Iconos (trazo de 2 px sobre 24) ---------- */
  const ICONS = {
    stage: '<path d="M3 4h18M4 4c0 7-1 11-1 16h3c3-4 4-9 4-16M20 4c0 7 1 11 1 16h-3c-3-4-4-9-4-16"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    talk: '<path d="M4 5h12a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H9l-4 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><path d="M21 10a1 1 0 0 1 1 1v5a2 2 0 0 1-2 2v3l-3-3h-5"/>',
    book: '<path d="M12 6c-2-2-5-2.500-9-2.500V18c4 0 7 .5 9 2.500c2-2 5-2.500 9-2.500V3.500C17 3.500 14 4 12 6ZM12 6v14.500"/>',
    faders: '<path d="M5 3v18M12 3v18M19 3v18"/><path d="M2.500 9h5M9.500 15h5M16.500 7h5" stroke-width="4"/>',
    sound: '<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500H4Z"/><path d="M16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',
    slow: '<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500H4Z"/><path d="M17 9.500v5M20.500 9.500v5"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1.500"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>',
    close: '<path d="M5 5l14 14M19 5L5 19"/>',
    check: '<path d="M4 12.500l5 5L20 6.500"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    whisper: '<path d="M4 20c0-3 1-4 1-7a7 7 0 1 1 14 0c0 2-1 3-2 4s-2 3-4 3-3-1-3-1"/><path d="M9 12.500a3 3 0 1 1 5 2.200c-1 .8-1.500 1.300-1.500 2.300"/>',
    repeat: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    bug: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M8 8l5 5M13 8l-5 5"/>',
    ear: '<path d="M7 9a5.500 5.500 0 1 1 11 0c0 4-4 4.500-4 8a3 3 0 0 1-5.500 1.500"/><path d="M10 9.500a2.500 2.500 0 1 1 4 2c-1 .7-1.500 1-1.500 2"/>',
    sliders: '<path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>',
    search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
    save: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>',
    ticket: '<path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3V7ZM14 7v10" />',
    clap: '<path d="M8 13L4.500 8.500a1.500 1.500 0 0 1 2.300-1.900L10 10M10 10L6.500 5.500a1.500 1.500 0 0 1 2.300-1.900L13 9M13 9l-1-3.500a1.400 1.400 0 0 1 2.700-.8L17 11.500c1.500 4.500-.5 8-4 9s-6-1-8-3.500l-2-2.500a1.500 1.500 0 0 1 2.300-1.900"/><path d="M18 3l.5 2M21 5l-1.500 1.500M21.500 9H19.500"/>',
    medal: '<circle cx="12" cy="15" r="6"/><path d="M9 9.500L6 3h4l2 4 2-4h4l-3 6.500"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',
    pin: '<path d="M12 21s7-6.500 7-11.500a7 7 0 1 0-14 0C5 14.500 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
    eye: '<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12Z"/><circle cx="12" cy="12" r="2.500"/>',
    spark: '<path d="M12 3q.8 8.200 9 9q-8.200.8-9 9q-.8-8.200-9-9q8.200-.8 9-9Z"/>',
    app: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M12 12v5M9.500 15l2.500 2.500 2.500-2.500"/>',
  };
  function icon(name, cls = '') {
    return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  }

  Bis.art = { figure, portrait, poster, icon, skull, ruff, face, CAST, POSTER_BG, POSTER_DARK, INK, GOLD, cache };
})();
