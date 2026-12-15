/* Arte por código: cartas españolas, dorsos, íconos, retratos, fósforos */
'use strict';
const ART = (() => {
  const COL = { espada: '#2a5fa6', basto: '#3c7d3a', oro: '#d49a12', copa: '#b8322a' };
  // ── palos (dibujados en una caja de -10..10 × -16..16) ──
  function pip(p) {
    if (p === 'oro') return `<circle r="10" fill="#f0c03a" stroke="#8a5a00" stroke-width="1.6"/><circle r="6.6" fill="none" stroke="#a8700a" stroke-width="1.2"/><g stroke="#b07a10" stroke-width="1">${[0, 45, 90, 135].map(a => `<line x1="-6" y1="0" x2="6" y2="0" transform="rotate(${a})"/>`).join('')}</g><circle r="2.4" fill="#fff3b0" stroke="#8a5a00" stroke-width=".8"/>`;
    if (p === 'copa') return `<path d="M-8.5,-11 Q-9,1 0,3.5 Q9,1 8.5,-11 Z" fill="#d23b2e" stroke="#6e1a14" stroke-width="1.3"/><ellipse cy="-11" rx="8.5" ry="2.4" fill="#f2c84b" stroke="#6e1a14" stroke-width="1"/><rect x="-1.6" y="3" width="3.2" height="7" fill="#f2c84b" stroke="#6e1a14" stroke-width=".8"/><ellipse cy="11.5" rx="6.5" ry="2.3" fill="#d23b2e" stroke="#6e1a14" stroke-width="1"/><path d="M-5,-6 Q-4,-1 -1,1" stroke="#ffb0a0" stroke-width="1.2" fill="none"/>`;
    if (p === 'espada') return `<path d="M0,-17 L2.6,-12 L2.6,5.5 L-2.6,5.5 L-2.6,-12 Z" fill="#dfe6ee" stroke="#1c3c66" stroke-width="1.1"/><line x1="0" y1="-14" x2="0" y2="4" stroke="#9aaabd" stroke-width=".8"/><rect x="-8" y="5.4" width="16" height="3" rx="1.2" fill="#2a5fa6" stroke="#122a4a" stroke-width=".8"/><rect x="-1.5" y="8.4" width="3" height="6" fill="#7a4a22"/><circle cy="15.6" r="2.2" fill="#2a5fa6" stroke="#122a4a" stroke-width=".8"/>`;
    return `<path d="M-2.6,15 L-4.6,-7 Q-5,-16 0,-16.5 Q5,-16 4.6,-7 L2.6,15 Z" fill="#a46a32" stroke="#4a2c12" stroke-width="1.2"/><circle cx="-4" cy="-3" r="1.9" fill="#3c7d3a"/><circle cx="4.2" cy="2" r="1.7" fill="#3c7d3a"/><circle cx="-3" cy="7" r="1.5" fill="#3c7d3a"/><path d="M-2,-13 Q0,-11 2,-13" stroke="#e0a870" stroke-width="1" fill="none"/>`;
  }
  const LAY = {
    1: [[50, 75]], 2: [[50, 46], [50, 104]], 3: [[50, 40], [50, 75], [50, 110]],
    4: [[37, 46], [63, 46], [37, 104], [63, 104]], 5: [[37, 44], [63, 44], [50, 75], [37, 106], [63, 106]],
    6: [[37, 40], [63, 40], [37, 75], [63, 75], [37, 110], [63, 110]], 7: [[37, 38], [63, 38], [50, 57], [37, 76], [63, 76], [37, 112], [63, 112]],
  };
  const GAPS = { oro: 0, copa: 1, espada: 2, basto: 3 };
  function pinta(p, col) { // la "pinta": cortes en el marco que indican el palo
    const g = GAPS[p]; if (!g) return `<line x1="10" y1="9" x2="90" y2="9" stroke="${col}" stroke-width="2.4"/><line x1="10" y1="141" x2="90" y2="141" stroke="${col}" stroke-width="2.4"/>`;
    let s = ''; const seg = 80 / (g + 1);
    for (let i = 0; i <= g; i++) { const a = 10 + i * seg + (i ? 2 : 0), b = 10 + (i + 1) * seg - (i < g ? 2 : 0);
      s += `<line x1="${a}" y1="9" x2="${b}" y2="9" stroke="${col}" stroke-width="2.4"/><line x1="${a}" y1="141" x2="${b}" y2="141" stroke="${col}" stroke-width="2.4"/>`; }
    return s;
  }
  function figura(n, p) {
    const c = COL[p], robe = { espada: '#3f6fb8', basto: '#4f8a3c', oro: '#c98a1a', copa: '#b8322a' }[p];
    const tint = { espada: '#dbe6f6', basto: '#dcefd6', oro: '#f8ecc4', copa: '#f8dcd6' }[p];
    let s = `<rect x="18" y="20" width="64" height="110" rx="6" fill="${tint}" stroke="${c}" stroke-width="3"/>`;
    if (n === 11) { // caballo
      s += `<path d="M36,118 Q30,98 38,84 Q34,70 42,60 L46,46 L50,54 Q58,50 64,58 Q74,64 70,74 L64,74 Q60,72 58,76 Q60,92 66,118 Z" fill="#8a5a32" stroke="#3a2210" stroke-width="1.4"/>
        <path d="M46,46 Q40,58 38,72 Q44,66 48,58 Z" fill="#3a2210"/><circle cx="58" cy="62" r="1.8" fill="#111"/>
        <path d="M40,96 Q50,86 66,92 L64,104 Q52,100 42,106 Z" fill="${robe}" stroke="#3a2210" stroke-width="1"/>`;
      s += `<g transform="translate(66,40) scale(.62)">${pip(p)}</g>`;
    } else {
      const crown = n === 12;
      s += `<path d="M30,128 L34,84 Q50,74 66,84 L70,128 Z" fill="${robe}" stroke="#2a1a10" stroke-width="1.4"/>
        <path d="M44,80 L50,110 L56,80" fill="#f2e2b0" stroke="#2a1a10" stroke-width="1"/>
        <rect x="34" y="112" width="32" height="4" fill="#f2c84b"/>
        <circle cx="50" cy="64" r="11" fill="#f1c9a0" stroke="#2a1a10" stroke-width="1.2"/>
        <circle cx="46" cy="63" r="1.3" fill="#222"/><circle cx="54" cy="63" r="1.3" fill="#222"/>`;
      if (crown) s += `<path d="M38,76 Q50,92 62,76 Q58,72 50,73 Q42,72 38,76Z" fill="#e8e0d0" stroke="#2a1a10" stroke-width=".8"/>
        <path d="M38,54 L40,42 L45,49 L50,39 L55,49 L60,42 L62,54 Z" fill="#f2c84b" stroke="#8a5a00" stroke-width="1.2"/><circle cx="50" cy="45" r="1.6" fill="#c0392b"/>`;
      else s += `<path d="M37,58 Q38,46 50,46 Q63,46 64,58 Q50,53 37,58Z" fill="#c0392b" stroke="#2a1a10" stroke-width="1"/><path d="M60,49 Q72,36 70,30 Q64,40 56,47Z" fill="#f2f2f2" stroke="#666" stroke-width=".7"/>
        <path d="M46,70 Q50,73 54,70" stroke="#7a3a2a" stroke-width="1.2" fill="none"/>`;
      s += `<g transform="translate(${n === 12 ? 69 : 31},96) scale(.7)">${pip(p)}</g>`;
    }
    return s;
  }
  const cache = {};
  function card(c, opts = {}) {
    const key = c.p + c.n + (opts.pieza ? 'P' : '');
    if (cache[key]) return cache[key];
    const col = COL[c.p];
    let s = `<svg viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="98" height="148" rx="8" fill="#fbf4e2" stroke="#b8a682" stroke-width="1.5"/>`;
    s += pinta(c.p, col);
    s += `<line x1="9" y1="12" x2="9" y2="138" stroke="${col}" stroke-width="1"/><line x1="91" y1="12" x2="91" y2="138" stroke="${col}" stroke-width="1"/>`;
    if (c.n >= 10) s += figura(c.n, c.p);
    else if (c.n === 1) {
      const big = c.p === 'espada' || c.p === 'basto';
      if (big) s += `<circle cx="50" cy="75" r="30" fill="${col}" opacity=".09"/>`;
      s += `<g transform="translate(50,75) scale(${big ? 3 : 2.5})">${pip(c.p)}</g>`;
      if (c.p === 'espada') s += `<path d="M30,52 Q50,40 70,52" stroke="#f2c84b" stroke-width="2" fill="none"/><path d="M30,98 Q50,110 70,98" stroke="#f2c84b" stroke-width="2" fill="none"/>`;
    } else for (const [x, y] of LAY[c.n]) s += `<g transform="translate(${x},${y}) scale(.95)">${pip(c.p)}</g>`;
    // índices de esquina: número grande + palo debajo, para leer el palo de un vistazo (sobre todo en figuras)
    const num = String(c.n);
    const corner = `<rect x="3" y="4" width="22" height="44" rx="5" fill="#fbf4e2"/><text x="14" y="23" font-family="'Alfa Slab One',Georgia,serif" font-size="${num.length > 1 ? 14 : 17}" fill="${col}" text-anchor="middle">${num}</text><g transform="translate(14,36) scale(.52)">${pip(c.p)}</g>`;
    s += corner + `<g transform="rotate(180 50 75)">${corner}</g>`;
    s += `</svg>`;
    return cache[key] = s;
  }
  const BACK = `<svg viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="bk" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#6e1420"/><rect width="6" height="6" fill="#821a28"/></pattern></defs>
    <rect x="1" y="1" width="98" height="148" rx="8" fill="#fbf4e2" stroke="#b8a682" stroke-width="1.5"/><rect x="7" y="7" width="86" height="136" rx="5" fill="url(#bk)" stroke="#f2c84b" stroke-width="1.6"/>
    <circle cx="50" cy="75" r="20" fill="#5a0f18" stroke="#f2c84b" stroke-width="1.6"/><g transform="translate(50,75) scale(1.05)"><path d="M0,-13 L3.5,-3.5 L13,0 L3.5,3.5 L0,13 L-3.5,3.5 L-13,0 L-3.5,-3.5Z" fill="#f2c84b"/></g></svg>`;

  // ── íconos (caja 0..100) ──
  const I = {
    star: '<path d="M50,12 L61,38 L89,40 L67,58 L74,86 L50,71 L26,86 L33,58 L11,40 L39,38Z" fill="#ffd45a" stroke="#7a5200" stroke-width="3"/>',
    bubble: '<path d="M14,22 H86 Q92,22 92,28 V62 Q92,68 86,68 H46 L28,84 L32,68 H14 Q8,68 8,62 V28 Q8,22 14,22Z" fill="#fff" stroke="#222" stroke-width="3"/><text x="50" y="55" font-size="24" text-anchor="middle" font-family="Alfa Slab One,Georgia" fill="#b8322a">¡TRUCO!</text>',
    zip: '<circle cx="50" cy="50" r="36" fill="#f1c9a0" stroke="#2a1a10" stroke-width="3"/><circle cx="38" cy="40" r="4"/><circle cx="62" cy="40" r="4"/><rect x="30" y="58" width="40" height="8" rx="3" fill="#888"/><g stroke="#333" stroke-width="2">' + [34, 40, 46, 52, 58, 64].map(x => `<line x1="${x}" y1="56" x2="${x}" y2="68"/>`).join('') + '</g>',
    hand: '<path d="M30,90 L26,50 Q26,44 32,44 Q37,44 37,50 L37,30 Q37,24 43,24 Q48,24 48,30 V22 Q48,16 54,16 Q60,16 60,22 V30 Q60,24 66,24 Q72,24 72,30 V62 Q72,82 60,90Z" fill="#f1c9a0" stroke="#2a1a10" stroke-width="3"/>',
    foot: '<path d="M38,14 Q58,14 60,40 Q62,62 70,74 Q76,88 60,90 Q38,92 34,74 Q30,50 30,34 Q30,14 38,14Z" fill="#7a4a22" stroke="#2a1a10" stroke-width="3"/><rect x="28" y="82" width="46" height="8" fill="#2a1a10"/>',
    eq: '<rect x="18" y="32" width="64" height="12" rx="4" fill="#fff"/><rect x="18" y="56" width="64" height="12" rx="4" fill="#fff"/>',
    eye: '<path d="M8,50 Q50,10 92,50 Q50,90 8,50Z" fill="#fff" stroke="#222" stroke-width="3"/><circle cx="50" cy="50" r="16" fill="#3c7d3a"/><circle cx="50" cy="50" r="7" fill="#111"/>',
    fire: '<path d="M50,8 Q74,34 72,58 Q70,90 50,92 Q28,90 28,62 Q28,46 40,34 Q40,50 48,52 Q42,30 50,8Z" fill="#ff7a2a" stroke="#7a2200" stroke-width="3"/><path d="M50,50 Q62,64 58,78 Q50,88 42,78 Q40,66 50,50Z" fill="#ffd45a"/>',
    mask: '<path d="M10,30 Q50,18 90,30 Q92,62 70,74 Q58,78 50,66 Q42,78 30,74 Q8,62 10,30Z" fill="#2a2a2a" stroke="#f2c84b" stroke-width="3"/><ellipse cx="32" cy="44" rx="10" ry="6" fill="#f2e6d0"/><ellipse cx="68" cy="44" rx="10" ry="6" fill="#f2e6d0"/>',
    up: '<path d="M50,10 L86,50 H64 V90 H36 V50 H14Z" fill="#ff5a8a" stroke="#5a0a24" stroke-width="3"/>',
    jar: '<rect x="24" y="28" width="52" height="62" rx="10" fill="#9fd6ff" stroke="#1c3c66" stroke-width="3" opacity=".9"/><rect x="30" y="14" width="40" height="14" rx="3" fill="#a46a32" stroke="#2a1a10" stroke-width="3"/><circle cx="42" cy="66" r="8" fill="#f2c84b" stroke="#8a5a00" stroke-width="2"/><circle cx="58" cy="74" r="8" fill="#f2c84b" stroke="#8a5a00" stroke-width="2"/><circle cx="54" cy="56" r="8" fill="#f2c84b" stroke="#8a5a00" stroke-width="2"/>',
    arrow: '<path d="M12,80 Q30,20 70,26 L66,12 L92,32 L62,50 L66,38 Q38,36 12,80Z" fill="#7cff9a" stroke="#0a5a24" stroke-width="3"/>',
    sleeve: '<path d="M10,20 L62,20 L70,80 L18,80Z" fill="#3a2a6a" stroke="#120a2a" stroke-width="3"/><rect x="56" y="30" width="30" height="44" rx="4" fill="#fbf4e2" stroke="#222" stroke-width="2" transform="rotate(14 70 52)"/><text x="72" y="60" font-size="20" text-anchor="middle" font-family="Alfa Slab One,Georgia" fill="#2a5fa6" transform="rotate(14 70 52)">1</text>',
    mate: '<path d="M26,40 Q24,88 50,90 Q76,88 74,40Z" fill="#8a5a32" stroke="#2a1a10" stroke-width="3"/><ellipse cx="50" cy="40" rx="24" ry="7" fill="#5fae3a" stroke="#2a1a10" stroke-width="3"/><path d="M58,40 L76,6" stroke="#c0c0c8" stroke-width="5" stroke-linecap="round"/><rect x="26" y="56" width="48" height="6" fill="#f2c84b"/>',
    crown: '<path d="M14,74 L18,30 L36,50 L50,22 L64,50 L82,30 L86,74Z" fill="#f2c84b" stroke="#7a5200" stroke-width="3"/><rect x="14" y="74" width="72" height="10" fill="#d49a12" stroke="#7a5200" stroke-width="3"/><circle cx="50" cy="60" r="6" fill="#c0392b"/>',
    hat: '<ellipse cx="50" cy="66" rx="44" ry="12" fill="#3a2a1a" stroke="#120a00" stroke-width="3"/><path d="M28,64 Q28,28 50,28 Q72,28 72,64Z" fill="#4a3826" stroke="#120a00" stroke-width="3"/><rect x="28" y="52" width="44" height="8" fill="#b8322a"/>',
    piece: '<circle cx="50" cy="50" r="38" fill="#f2c84b" stroke="#7a5200" stroke-width="3"/><text x="50" y="66" font-size="44" text-anchor="middle" font-family="Alfa Slab One,Georgia" fill="#7a2200">P</text>',
    flower: [0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="28" rx="13" ry="20" fill="#ff8ab0" stroke="#7a1a40" stroke-width="2" transform="rotate(${a} 50 50)"/>`).join('') + '<circle cx="50" cy="50" r="11" fill="#ffd45a" stroke="#7a5200" stroke-width="2"/>',
    horseshoe: '<path d="M22,88 L22,48 Q22,14 50,14 Q78,14 78,48 L78,88 L62,88 L62,48 Q62,30 50,30 Q38,30 38,48 L38,88Z" fill="#c0c8d4" stroke="#333" stroke-width="3"/>' + [[30, 70], [30, 50], [70, 70], [70, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#333"/>`).join(''),
    clover: [[50, 30], [70, 50], [50, 70], [30, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#4fb04a" stroke="#1a4a1a" stroke-width="3"/>`).join('') + '<path d="M50,50 Q56,76 70,92" stroke="#1a4a1a" stroke-width="5" fill="none"/>',
    evil: '<circle cx="50" cy="50" r="40" fill="#1f4fae" stroke="#0a1a4a" stroke-width="3"/><circle cx="50" cy="50" r="28" fill="#fff"/><circle cx="50" cy="50" r="17" fill="#7fd0ff"/><circle cx="50" cy="50" r="9" fill="#111"/>',
    salt: '<path d="M32,30 H68 L74,90 H26Z" fill="#f4f4f4" stroke="#333" stroke-width="3"/><path d="M34,14 H66 L68,30 H32Z" fill="#c0c8d4" stroke="#333" stroke-width="3"/>' + [[42, 20], [50, 22], [58, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#333"/>`).join(''),
    ribbon: '<path d="M50,40 Q20,10 18,30 Q16,50 50,44 Q84,50 82,30 Q80,10 50,40Z" fill="#d42a2a" stroke="#5a0a0a" stroke-width="3"/><path d="M46,44 L30,90 L42,84 L50,94 L54,46Z" fill="#d42a2a" stroke="#5a0a0a" stroke-width="3"/><circle cx="50" cy="42" r="7" fill="#a01a1a"/>',
    coin: '<circle cx="50" cy="50" r="38" fill="#f0c03a" stroke="#7a5200" stroke-width="4"/><circle cx="50" cy="50" r="28" fill="none" stroke="#a8700a" stroke-width="3"/><text x="50" y="64" font-size="38" text-anchor="middle" font-family="Alfa Slab One,Georgia" fill="#7a5200">$</text>',
    paw: '<ellipse cx="50" cy="66" rx="20" ry="17" fill="#e8dcc8" stroke="#5a4a3a" stroke-width="3"/>' + [[26, 42], [42, 28], [58, 28], [74, 42]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="#e8dcc8" stroke="#5a4a3a" stroke-width="3"/>`).join(''),
    guitar: '<path d="M36,56 Q18,58 20,76 Q22,94 40,92 Q54,90 56,76 Q66,72 64,60 Q62,46 48,50Z" fill="#c98a3a" stroke="#4a2a10" stroke-width="3"/><circle cx="40" cy="72" r="6" fill="#2a1a10"/><path d="M52,58 L84,14" stroke="#4a2a10" stroke-width="7" stroke-linecap="round"/>',
  };
  const txt = (t, c = '#fff') => `<text x="50" y="66" font-size="${t.length > 1 ? 46 : 54}" text-anchor="middle" font-family="Alfa Slab One,Georgia" fill="${c}" stroke="#000" stroke-width="2">${t}</text>`;
  I.three = txt('3', '#ffd45a'); I.four4 = txt('4', '#9fe0ff'); I.seven = txt('7', '#ffd45a'); I.six = txt('6', '#ff9a7a'); I.n37 = txt('37', '#ffd45a'); I.two = txt('2', '#ffd45a');
  I.muestra = `<rect x="24" y="14" width="52" height="74" rx="7" fill="#fbf4e2" stroke="#7a5200" stroke-width="3" transform="rotate(-8 50 50)"/><g transform="translate(50,51) scale(1.5)">${pip('oro')}</g><path d="M14,86 L30,70 M86,86 L70,70" stroke="#f2c84b" stroke-width="4" stroke-linecap="round"/>`; I.n33 = txt('33', '#ffd45a'); I.one = txt('1ª', '#7cff9a'); I.four = txt('×4', '#ff7a7a');
  for (const p of ['espada', 'basto', 'oro', 'copa']) I[p] = `<g transform="translate(50,50) scale(2.6)">${pip(p)}</g>`;
  const icon = id => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${I[id] || I.star}</svg>`;

  // ── retrato de rival (determinista por nombre) ──
  function h(s, k) { let x = 2166136261 ^ k; for (const ch of s) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; }
  function portrait(name, boss) {
    const skin = ['#f1c9a0', '#d9a77a', '#b07a4a', '#8a5a32'][Math.floor(h(name, 1) * 4)];
    const shirt = ['#3f6fb8', '#b8322a', '#4f8a3c', '#6a4a8a', '#c98a1a', '#333'][Math.floor(h(name, 2) * 6)];
    const fem = /^(Doña|La |Mirta|Pirucha)/.test(name);
    const hatT = Math.floor(h(name, 3) * 4);
    let s = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="${boss ? '#2a0a14' : '#14281c'}"/>`;
    if (boss) s += `<circle cx="50" cy="44" r="40" fill="#5a0a20" opacity=".6"/>`;
    s += `<path d="M14,100 Q16,72 50,70 Q84,72 86,100Z" fill="${shirt}"/>`;
    if (name === 'Mandinga') {
      s += `<circle cx="50" cy="48" r="22" fill="#a01a1a"/><path d="M32,32 L24,8 L40,28Z M68,32 L76,8 L60,28Z" fill="#2a0a0a"/><circle cx="42" cy="46" r="3.5" fill="#ffd45a"/><circle cx="58" cy="46" r="3.5" fill="#ffd45a"/><path d="M40,58 Q50,66 60,58" stroke="#2a0a0a" stroke-width="3" fill="none"/><path d="M44,64 L50,80 L56,64" fill="#2a0a0a"/></svg>`;
      return s;
    }
    if (fem) s += `<path d="M26,54 Q24,20 50,20 Q76,20 74,54 Q74,74 66,74 L34,74 Q26,74 26,54Z" fill="${['#2a1a10', '#7a4a22', '#c0c0c0', '#a02a1a'][Math.floor(h(name, 4) * 4)]}"/>`;
    s += `<circle cx="50" cy="48" r="21" fill="${skin}"/>`;
    s += `<circle cx="42" cy="46" r="2.6" fill="#1a1a1a"/><circle cx="58" cy="46" r="2.6" fill="#1a1a1a"/>`;
    if (!fem && h(name, 5) > .35) s += `<path d="M38,57 Q44,53 50,56 Q56,53 62,57 Q56,61 50,58 Q44,61 38,57Z" fill="#3a2a1a"/>`;
    else s += `<path d="M43,59 Q50,63 57,59" stroke="#7a3a2a" stroke-width="2" fill="none"/>`;
    if (!fem) {
      if (hatT === 0) s += `<ellipse cx="50" cy="31" rx="30" ry="6" fill="#2a2a2a"/><path d="M34,31 Q34,14 50,14 Q66,14 66,31Z" fill="#3a3a3a"/><rect x="34" y="25" width="32" height="4" fill="#b8322a"/>`;
      else if (hatT === 1) s += `<path d="M28,34 Q30,22 50,22 Q72,22 72,36 Q50,30 28,34Z" fill="#4a3a6a"/><rect x="64" y="32" width="14" height="4" rx="2" fill="#4a3a6a"/>`;
      else if (hatT === 2) s += `<path d="M30,40 Q28,24 50,26 Q72,24 70,40 Q64,32 50,32 Q36,32 30,40Z" fill="#7a7a7a"/>`;
      else s += `<path d="M30,38 Q30,22 50,24 Q70,22 70,38 Q62,30 50,31 Q38,30 30,38Z" fill="#2a1a10"/>`;
    }
    if (boss) s += `<path d="M30,22 L36,6 L44,18 L50,2 L56,18 L64,6 L70,22Z" fill="#f2c84b" stroke="#7a5200" stroke-width="1.5"/>`;
    return s + '</svg>';
  }

  // ── tanteador de fósforos (grupos de 5: cuadrado + diagonal) ──
  function fosforos(n, max = 15) {
    const groups = Math.ceil(max / 5); let s = `<svg viewBox="0 0 ${groups * 34} 34" xmlns="http://www.w3.org/2000/svg">`;
    const stick = (x1, y1, x2, y2, on) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? '#f4e4c0' : 'rgba(255,255,255,.08)'}" stroke-width="2.6" stroke-linecap="round"/>` + (on ? `<circle cx="${x1}" cy="${y1}" r="2.4" fill="#d83a2a"/>` : '');
    for (let g = 0; g < groups; g++) {
      const ox = g * 34 + 4, k = Math.max(0, Math.min(5, n - g * 5));
      s += stick(ox, 4, ox, 28, k >= 1) + stick(ox, 28, ox + 24, 28, k >= 2) + stick(ox + 24, 28, ox + 24, 4, k >= 3) + stick(ox + 24, 4, ox, 4, k >= 4) + stick(ox, 4, ox + 24, 28, k >= 5);
    }
    return s + '</svg>';
  }
  return { card, BACK, icon, portrait, fosforos, COL };
})();
