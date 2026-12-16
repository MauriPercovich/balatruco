/* Reglas del truco: argentino (sin flor) y uruguayo (con muestra, piezas y flor). */
'use strict';
const PALOS = ['espada', 'basto', 'oro', 'copa'];
const NUMS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
const NOMBRE_NUM = { 1: 'As', 2: 'Dos', 3: 'Tres', 4: 'Cuatro', 5: 'Cinco', 6: 'Seis', 7: 'Siete', 10: 'Sota', 11: 'Caballo', 12: 'Rey' };
const NOMBRE_PALO = { espada: 'espadas', basto: 'bastos', oro: 'oros', copa: 'copas' };

let _cid = 0;
function makeCard(p, n) { return { uid: ++_cid, p, n, enh: null }; }
function makeDeck() { const d = []; for (const p of PALOS) for (const n of NUMS) d.push(makeCard(p, n)); return d; }
function shuffled(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function cardName(c) { return `${NOMBRE_NUM[c.n]} de ${NOMBRE_PALO[c.p]}`; }

// ── Jerarquía argentina (más alto = mejor) ──
function basePower(c) {
  const { n, p } = c;
  if (n === 1 && p === 'espada') return 14;
  if (n === 1 && p === 'basto') return 13;
  if (n === 7 && p === 'espada') return 12;
  if (n === 7 && p === 'oro') return 11;
  if (n === 3) return 10;
  if (n === 2) return 9;
  if (n === 1) return 8;
  if (n === 12) return 7;
  if (n === 11) return 6;
  if (n === 10) return 5;
  if (n === 7) return 4;
  if (n === 6) return 3;
  if (n === 5) return 2;
  return 1;
}
// ── Uruguayo: piezas de la muestra ──
const PIEZA_ORDEN = [2, 4, 5, 11, 10];
const PIEZA_VAL = { 2: 30, 4: 29, 5: 28, 11: 27, 10: 27 };
// Devuelve el número de pieza que representa la carta (o null). El rey toma el lugar de la pieza que salió de muestra.
// m puede ser una muestra o una lista de muestras (comodín Doble Muestra): vale la pieza más alta
function piezaDe(c, m) {
  if (Array.isArray(m)) { let best = null; for (const x of m) { const p = piezaDe(c, x); if (p != null && (best == null || PIEZA_ORDEN.indexOf(p) < PIEZA_ORDEN.indexOf(best))) best = p; } return best; }
  if (!m || c.p !== m.p) return null;
  if (PIEZA_ORDEN.includes(c.n)) return c.n === m.n ? null : c.n;
  if (c.n === 12 && PIEZA_ORDEN.includes(m.n)) return m.n;
  return null;
}
function power(c, m) {
  const pz = piezaDe(c, m);
  if (pz != null) return 20 + (5 - PIEZA_ORDEN.indexOf(pz)); // 25..21
  return basePower(c);
}
const isMata = (c, m) => power(c, m) >= 11; // anchos, sietes bravos y piezas
const envVal = c => c.n <= 7 ? c.n : 0;

function tanto(hand, m) {
  let best = 0;
  const pz = hand.map(c => piezaDe(c, m));
  if (pz.some(x => x != null)) {
    let bi = -1;
    pz.forEach((x, i) => { if (x != null && (bi < 0 || PIEZA_VAL[x] > PIEZA_VAL[pz[bi]])) bi = i; });
    let o = 0;
    hand.forEach((c, i) => { if (i === bi) return; o = Math.max(o, pz[i] != null ? PIEZA_VAL[pz[i]] % 10 : envVal(c)); });
    best = PIEZA_VAL[pz[bi]] + o;
  }
  for (let i = 0; i < hand.length; i++) {
    best = Math.max(best, envVal(hand[i]));
    for (let j = i + 1; j < hand.length; j++) if (hand[i].p === hand[j].p) best = Math.max(best, 20 + envVal(hand[i]) + envVal(hand[j]));
  }
  return best;
}
function tieneFlor(hand, m) {
  if (!m || (Array.isArray(m) && !m.length) || hand.length < 3) return false;
  const pz = hand.filter(c => piezaDe(c, m) != null);
  if (pz.length >= 2) return true;
  const rest = hand.filter(c => piezaDe(c, m) == null);
  if (pz.length === 1) return rest[0].p === rest[1].p;
  return hand[0].p === hand[1].p && hand[1].p === hand[2].p;
}
function valorFlor(hand, m) {
  const pz = hand.map(c => piezaDe(c, m));
  if (pz.some(x => x != null)) {
    let bi = -1; pz.forEach((x, i) => { if (x != null && (bi < 0 || PIEZA_VAL[x] > PIEZA_VAL[pz[bi]])) bi = i; });
    let s = PIEZA_VAL[pz[bi]];
    hand.forEach((c, i) => { if (i !== bi) s += pz[i] != null ? PIEZA_VAL[pz[i]] % 10 : envVal(c); });
    return s;
  }
  return 20 + hand.reduce((s, c) => s + envVal(c), 0);
}

// ── Ganador de la mano a partir de las bazas ('p' jugador, 'r' rival, 't' parda) ──
function handWinner(res, mano) {
  const p = res.filter(x => x === 'p').length, r = res.filter(x => x === 'r').length;
  if (p >= 2) return 'p'; if (r >= 2) return 'r';
  if (res.length >= 2) {
    if (res[0] === 't' && res[1] !== 't') return res[1];
    if (res[0] !== 't' && res[1] === 't') return res[0];
  }
  if (res.length === 3) {
    if (res[2] !== 't') return res[2];
    return res[0] !== 't' ? res[0] : mano;
  }
  return null;
}

// ── Envido ──
const ENV_PTS = { envido: 2, real: 3 };
const ENV_NOMBRE = { envido: 'Envido', real: 'Real Envido', falta: 'Falta Envido' };
function envidoRaises(chain) {
  const last = chain[chain.length - 1];
  const nEnv = chain.filter(c => c === 'envido').length;
  if (!last) return ['envido', 'real', 'falta'];
  if (last === 'envido') return nEnv < 2 ? ['envido', 'real', 'falta'] : ['real', 'falta'];
  if (last === 'real') return ['falta'];
  return [];
}
function envidoQuerido(chain, falta) { return chain.includes('falta') ? falta : chain.reduce((s, c) => s + ENV_PTS[c], 0); }
function envidoNoQuerido(chain) { if (chain.length <= 1) return 1; return chain.slice(0, -1).reduce((s, c) => s + (ENV_PTS[c] || 0), 0) || 1; }

// ── Truco ──
// niveles 4 y 5 sólo con el comodín legendario Truco Infinito
const TRUCO_NOMBRE = ['', 'Truco', 'Retruco', 'Vale Cuatro', 'Vale Seis', 'Vale Ocho'];
const TRUCO_PTS = [1, 2, 3, 4, 6, 8];
const trucoPts = lvl => TRUCO_PTS[lvl];                 // puntos si se juega a ese nivel
const trucoNoQuerido = newLvl => TRUCO_PTS[newLvl - 1];  // si rechazan el nivel n, el que cantó gana lo que valía el anterior
