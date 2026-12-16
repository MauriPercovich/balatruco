/* Arte por código: cartas españolas, dorsos, íconos, retratos, fósforos */
'use strict';
const ART = (() => {
  const COL = { espada: '#2a5fa6', basto: '#3c7d3a', oro: '#d49a12', copa: '#b8322a' };
  // ── palos (dibujados en una caja de -10..10 × -16..16) ──
  function pip(p) {
    if (p === 'oro') return `<circle r="10.4" fill="#f3c63e" stroke="#7a4e00" stroke-width="1.5"/><circle r="8" fill="#e0a822" stroke="#b07a10" stroke-width=".8"/>`
      + `<g stroke="#fff0a8" stroke-width=".9" stroke-linecap="round">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<line x1="0" y1="-5.2" x2="0" y2="-7.4" transform="rotate(${a})"/>`).join('')}</g>`
      + `<circle r="4.4" fill="#ffe27a" stroke="#9a6a08" stroke-width=".8"/><circle cx="-1.4" cy="-.8" r=".7" fill="#7a4e00"/><circle cx="1.4" cy="-.8" r=".7" fill="#7a4e00"/><path d="M-1.6,1.3 Q0,2.6 1.6,1.3" stroke="#7a4e00" stroke-width=".7" fill="none"/>`;
    if (p === 'copa') return `<path d="M-8.6,-11.5 Q-9.4,0 0,3.4 Q9.4,0 8.6,-11.5 Z" fill="#c8302a" stroke="#5e140f" stroke-width="1.3"/>`
      + `<path d="M-7.6,-6 Q0,-3.6 7.6,-6" stroke="#f2c84b" stroke-width="1.4" fill="none"/><ellipse cy="-11.5" rx="8.6" ry="2.5" fill="#f2c84b" stroke="#5e140f" stroke-width="1"/>`
      + `<path d="M-1.8,3.2 L-1.2,6 Q-3,7 -1.2,8 L-1.6,9.6 L1.6,9.6 L1.2,8 Q3,7 1.2,6 L1.8,3.2Z" fill="#f2c84b" stroke="#5e140f" stroke-width=".8"/>`
      + `<path d="M-7,12.6 Q0,8.4 7,12.6 Q0,14.6 -7,12.6Z" fill="#c8302a" stroke="#5e140f" stroke-width="1"/><path d="M-5.6,-8.6 Q-5.2,-3 -1.6,-.2" stroke="#ff9a8a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    if (p === 'espada') return `<path d="M0,-18 L2.8,-13 L2.4,5.4 L-2.4,5.4 L-2.8,-13 Z" fill="#e6edf4" stroke="#17355e" stroke-width="1.1"/><line x1="0" y1="-15" x2="0" y2="4.6" stroke="#9aaabd" stroke-width=".8"/>`
      + `<path d="M-8.6,5.2 Q-9.6,7 -7.6,8.4 L7.6,8.4 Q9.6,7 8.6,5.2 Z" fill="#2a5fa6" stroke="#0f2546" stroke-width=".8"/><circle cx="-8.6" cy="6.8" r="1.3" fill="#f2c84b"/><circle cx="8.6" cy="6.8" r="1.3" fill="#f2c84b"/>`
      + `<rect x="-1.6" y="8.4" width="3.2" height="6" fill="#6b3f1f" stroke="#3a2210" stroke-width=".6"/><line x1="-1.6" y1="10.4" x2="1.6" y2="10.4" stroke="#c9a06a" stroke-width=".6"/><line x1="-1.6" y1="12.4" x2="1.6" y2="12.4" stroke="#c9a06a" stroke-width=".6"/>`
      + `<circle cy="16" r="2.3" fill="#f2c84b" stroke="#7a5200" stroke-width=".8"/>`;
    return `<path d="M-2.8,15.4 L-4.8,-7 Q-5.4,-16.6 0,-17 Q5.4,-16.6 4.8,-7 L2.8,15.4 Q0,16.6 -2.8,15.4Z" fill="#a8692e" stroke="#43260c" stroke-width="1.2"/>`
      + `<path d="M-1.6,-13 Q-2.6,0 -.8,13" stroke="#d29a5e" stroke-width="1.1" fill="none" stroke-linecap="round"/>`
      + `<ellipse cx="-4.6" cy="-4" rx="1.8" ry="1.3" fill="#6b3f1f"/><ellipse cx="4.4" cy="2" rx="1.6" ry="1.2" fill="#6b3f1f"/><ellipse cx="-3.6" cy="8" rx="1.4" ry="1" fill="#6b3f1f"/>`
      + `<path d="M4.6,-9 Q10,-12 9.4,-6 Q7.4,-7.6 4.6,-6.6Z" fill="#3c8a3a" stroke="#1e4a1c" stroke-width=".7"/><path d="M-4.6,-12 Q-9.6,-15 -9.4,-10 Q-7.4,-11 -4.8,-10Z" fill="#3c8a3a" stroke="#1e4a1c" stroke-width=".7"/>`;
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
  // figuras: sota (paje de pie), caballo (jinete) y rey (sentado), cada una con su palo en la mano
  function figura(n, p) {
    const c = COL[p], robe = { espada: '#3f6fb8', basto: '#4f8a3c', oro: '#c98a1a', copa: '#b8322a' }[p];
    const robe2 = { espada: '#2a4a86', basto: '#356a28', oro: '#9a6810', copa: '#82201a' }[p];
    const tint = { espada: '#e2eaf6', basto: '#e2f0dc', oro: '#faf0cc', copa: '#f9e2dc' }[p];
    const skin = '#f1c9a0', ink = '#2a1a10';
    let s = `<defs><linearGradient id="fg${n}${p}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="${tint}" stop-opacity="0"/></linearGradient></defs>`
      + `<rect x="18" y="20" width="64" height="110" rx="6" fill="${tint}" stroke="${c}" stroke-width="2.6"/><rect x="18" y="20" width="64" height="50" rx="6" fill="url(#fg${n}${p})"/>`
      + `<rect x="21.5" y="23.5" width="57" height="103" rx="4" fill="none" stroke="${c}" stroke-width=".8" opacity=".6"/>`;
    const face = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${skin}" stroke="${ink}" stroke-width="1"/><circle cx="${cx - r * .35}" cy="${cy - r * .1}" r="${r * .11}" fill="${ink}"/><circle cx="${cx + r * .35}" cy="${cy - r * .1}" r="${r * .11}" fill="${ink}"/><path d="M${cx - r * .3},${cy + r * .4} Q${cx},${cy + r * .6} ${cx + r * .3},${cy + r * .4}" stroke="#8a3a2a" stroke-width=".9" fill="none"/>`;
    if (n === 10) { // sota: paje de pie, palo en alto
      s += `<path d="M42,126 L44,104 M58,126 L56,104" stroke="${robe2}" stroke-width="5" stroke-linecap="round"/>`
        + `<ellipse cx="42" cy="127" rx="5" ry="2.2" fill="${ink}"/><ellipse cx="58" cy="127" rx="5" ry="2.2" fill="${ink}"/>`
        + `<path d="M36,106 L39,74 Q50,68 61,74 L64,106 Q50,110 36,106Z" fill="${robe}" stroke="${ink}" stroke-width="1.2"/>`
        + `<path d="M39,90 Q50,93 61,90" stroke="#f2c84b" stroke-width="2.4" fill="none"/><circle cx="50" cy="91.6" r="1.8" fill="#f2c84b" stroke="${ink}" stroke-width=".5"/>`
        + `<path d="M40,76 Q30,84 33,104 L37,102 Q36,88 42,80Z" fill="${robe2}" stroke="${ink}" stroke-width=".8"/>`
        + `<path d="M60,77 Q66,66 66,56" stroke="${robe}" stroke-width="5.4" stroke-linecap="round" fill="none"/><circle cx="66" cy="55" r="3" fill="${skin}" stroke="${ink}" stroke-width=".8"/>`
        + `<path d="M40,78 Q36,92 40,100" stroke="${robe}" stroke-width="5" stroke-linecap="round" fill="none"/>`
        + face(50, 62, 8.5)
        + `<path d="M40.5,60 Q41,49 50,49 Q59.5,49 59.5,59 Q50,55 40.5,60Z" fill="${robe2}" stroke="${ink}" stroke-width=".9"/><path d="M57,52 Q68,40 66,33 Q61,42 54,50Z" fill="#fff" stroke="#888" stroke-width=".6"/>`
        + `<g transform="translate(66,42) scale(.66)">${pip(p)}</g>`;
    } else if (n === 11) { // caballo con jinete
      s += `<path d="M28,124 L31,104 M42,124 L42,106 M60,124 L60,106 M72,124 L70,104" stroke="#6b4426" stroke-width="3.6" stroke-linecap="round"/>`
        + `<path d="M27,106 Q26,92 36,90 L62,90 Q70,86 70,76 L66,66 Q72,60 78,66 L80,74 Q78,80 74,80 Q76,96 70,106 Q50,112 27,106Z" fill="#8a5a32" stroke="${ink}" stroke-width="1.2"/>`
        + `<path d="M66,66 Q62,74 64,86" stroke="#4a2c14" stroke-width="3" fill="none"/><circle cx="74" cy="69" r="1.2" fill="${ink}"/>`
        + `<path d="M28,96 Q20,100 22,112" stroke="#4a2c14" stroke-width="3" fill="none" stroke-linecap="round"/>`
        + `<path d="M40,92 Q50,96 58,92 L56,100 Q48,103 42,100Z" fill="${robe2}" stroke="${ink}" stroke-width=".8"/>`
        + `<path d="M42,92 L44,68 Q50,63 56,68 L58,92Z" fill="${robe}" stroke="${ink}" stroke-width="1.1"/>`
        + `<path d="M55,71 Q60,60 60,50" stroke="${robe}" stroke-width="4.6" stroke-linecap="round" fill="none"/><circle cx="60" cy="49" r="2.6" fill="${skin}" stroke="${ink}" stroke-width=".7"/>`
        + face(50, 58, 7)
        + `<ellipse cx="50" cy="51" rx="10" ry="2.2" fill="${ink}"/><path d="M44,51 Q44,43 50,43 Q56,43 56,51Z" fill="${ink}"/><rect x="44" y="48.5" width="12" height="1.8" fill="${robe}"/>`
        + `<g transform="translate(62,36) scale(.6)">${pip(p)}</g>`;
    } else { // rey sentado en el trono, palo en la mano
      s += `<path d="M28,40 Q28,30 38,30 L62,30 Q72,30 72,40 L72,118 L28,118Z" fill="${robe2}" opacity=".35"/>`
        + `<path d="M30,124 L33,84 Q50,74 67,84 L70,124Z" fill="${robe}" stroke="${ink}" stroke-width="1.2"/>`
        + `<path d="M33,84 Q30,104 30,124 L38,124 Q37,100 40,82Z" fill="#f6f2ea" stroke="${ink}" stroke-width=".7"/><path d="M67,84 Q70,104 70,124 L62,124 Q63,100 60,82Z" fill="#f6f2ea" stroke="${ink}" stroke-width=".7"/>`
        + [[33, 96], [34, 108], [35, 118], [66, 96], [65, 108], [64, 118]].map(([x, y]) => `<path d="M${x},${y} l1,2 l-1,1.6 l-1,-1.6Z" fill="${ink}"/>`).join('')
        + `<path d="M44,98 Q50,101 56,98" stroke="#f2c84b" stroke-width="2.4" fill="none"/>`
        + `<path d="M59,86 Q66,90 62,100" stroke="${robe}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="61" cy="101" r="2.8" fill="${skin}" stroke="${ink}" stroke-width=".7"/>`
        + face(50, 64, 9.5)
        + `<path d="M41.5,68 Q42,82 50,84 Q58,82 58.5,68 Q55,72 50,72 Q45,72 41.5,68Z" fill="#ece6da" stroke="${ink}" stroke-width=".7"/>`
        + `<path d="M40,56 L41.5,43 L46,50 L50,40 L54,50 L58.5,43 L60,56Z" fill="#f2c84b" stroke="#7a5200" stroke-width="1.1"/><circle cx="50" cy="46" r="1.6" fill="#c0392b"/><circle cx="43" cy="51" r="1" fill="#2a5fa6"/><circle cx="57" cy="51" r="1" fill="#2a5fa6"/>`
        + `<g transform="translate(63,104) scale(.62)">${pip(p)}</g>`;
    }
    return s;
  }
  const cache = {};
  function card(c, opts = {}) {
    const key = c.p + c.n + (opts.pieza ? 'P' : '');
    if (cache[key]) return cache[key];
    const col = COL[c.p];
    let s = `<svg viewBox="0 0 100 150" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="pp" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#fffaee"/><stop offset="1" stop-color="#f1e6cc"/></radialGradient></defs><rect x="1" y="1" width="98" height="148" rx="8" fill="url(#pp)" stroke="#b8a682" stroke-width="1.5"/>`;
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
  I.three = txt('3', '#ffd45a'); I.n10 = txt('10', '#ffd45a');
  I.hourglass = '<path d="M28,12 H72 V20 Q72,40 54,50 Q72,60 72,80 V88 H28 V80 Q28,60 46,50 Q28,40 28,20Z" fill="#f4e4c0" stroke="#4a2c12" stroke-width="4"/><path d="M36,78 Q50,62 64,78Z" fill="#d49a12"/><rect x="22" y="8" width="56" height="8" rx="3" fill="#8a5a32"/><rect x="22" y="84" width="56" height="8" rx="3" fill="#8a5a32"/>';
  I.candle = '<path d="M50,10 Q60,24 50,34 Q40,24 50,10Z" fill="#ffb02a"/><path d="M50,18 Q55,26 50,31 Q45,26 50,18Z" fill="#fff3b0"/><rect x="38" y="36" width="24" height="50" rx="4" fill="#f4ecd8" stroke="#8a7a5a" stroke-width="3"/><ellipse cx="50" cy="88" rx="22" ry="6" fill="#8a5a32"/>';
  I.devil = '<path d="M22,40 L14,10 L36,30Z M78,40 L86,10 L64,30Z" fill="#3a0a2a"/><circle cx="50" cy="54" r="30" fill="#7a1a4a" stroke="#2a0418" stroke-width="3"/><path d="M34,48 L44,52 M66,48 L56,52" stroke="#ffd45a" stroke-width="5" stroke-linecap="round"/><path d="M36,66 Q50,78 64,66" stroke="#2a0418" stroke-width="4" fill="none"/><path d="M50,84 L44,96 L56,96Z" fill="#2a0418"/>';
  I.infinity = '<path d="M50,50 C40,30 14,30 14,50 C14,70 40,70 50,50 C60,30 86,30 86,50 C86,70 60,70 50,50Z" fill="none" stroke="#ffd45a" stroke-width="9"/>'; I.four4 = txt('4', '#9fe0ff'); I.seven = txt('7', '#ffd45a'); I.six = txt('6', '#ff9a7a'); I.n37 = txt('37', '#ffd45a'); I.two = txt('2', '#ffd45a');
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
    if (name === 'Mandinga') { // figura encapuchada en sombra, con ojos que brillan
      return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="mgb" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#6a1a8a"/><stop offset="1" stop-color="#12021e"/></radialGradient>
        <radialGradient id="mge"><stop offset="0" stop-color="#fff2a0"/><stop offset=".4" stop-color="#ff3a8a"/><stop offset="1" stop-color="#ff3a8a" stop-opacity="0"/></radialGradient></defs>
        <rect width="100" height="100" fill="url(#mgb)"/>
        <path d="M8,100 Q10,70 30,58 Q24,40 32,24 Q42,8 50,6 Q58,8 68,24 Q76,40 70,58 Q90,70 92,100Z" fill="#0a0210"/>
        <path d="M30,24 L22,6 L38,20Z M70,24 L78,6 L62,20Z" fill="#0a0210"/>
        <path d="M34,42 Q50,30 66,42 Q64,64 50,70 Q36,64 34,42Z" fill="#000"/>
        <circle cx="42" cy="48" r="7" fill="url(#mge)"/><circle cx="58" cy="48" r="7" fill="url(#mge)"/>
        <path d="M39,47 L45,49 M61,47 L55,49" stroke="#fff6c0" stroke-width="2" stroke-linecap="round"/>
        <path d="M42,60 Q50,64 58,60" stroke="#ff3a8a" stroke-width="1.4" fill="none" opacity=".7"/></svg>`;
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
