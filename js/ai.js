/* IA del rival: razona con sus cartas y lo que ya vio, miente cada tanto,
   y se asusta (o no) con los cantos del jugador según lo que aprendió de él. */
'use strict';
const AI = (() => {
  const full = makeDeck();
  const r = Math.random;
  const oppP = (H, c) => H.oppPow ? H.oppPow(c) : power(c, H.muestra); // poder real de la carta del jugador (con sus comodines)
  const sig = x => 1 / (1 + Math.exp(-x));
  // memoria de la partida: cuánto miente el jugador
  let mem = { pTruco: 0, caught: 0, pEnv: 0, envBluff: 0 };
  const susp = () => (mem.caught + 1) / (mem.pTruco + 4);     // ~0.25 al principio
  const envSusp = () => (mem.envBluff + 1) / (mem.pEnv + 5);   // ~0.2 al principio
  function reset() { mem = { pTruco: 0, caught: 0, pEnv: 0, envBluff: 0 }; }

  // probabilidad de que una carta le gane a una carta desconocida (sacando las que ya vio)
  function winFrac(c, H) {
    const m = H.muestra, seen = new Set([...H.rHand0, ...H.tricks.map(t => t.p).filter(Boolean)].map(x => x.p + x.n));
    if (m) seen.add(m.p + m.n);
    const pw = power(c, m); let n = 0, tot = 0;
    for (const d of full) { if (seen.has(d.p + d.n)) continue; tot++; if (power(d, m) < pw) n++; }
    return tot ? n / tot : .5;
  }
  function estimate(H) {
    const m = H.muestra, hand = H.rHand, res = H.res, opp = H.cur.p;
    let ps = hand.map(c => winFrac(c, H)).sort((a, b) => b - a);
    if (opp && !H.cur.r) {
      const beats = hand.filter(c => power(c, m) > oppP(H, opp)).sort((a, b) => power(a, m) - power(b, m));
      if (beats.length) ps = [1, ...hand.filter(c => c !== beats[0]).map(c => winFrac(c, H)).sort((a, b) => b - a)];
      else ps = [hand.some(c => power(c, m) === oppP(H, opp)) ? .5 : 0, ...ps.slice(1)];
    }
    const won = res.filter(x => x === 'r').length, lost = res.filter(x => x === 'p').length, tie = res.includes('t');
    const [a = 0, b = 0, c = 0] = ps;
    if (res.length === 0) return a * b + a * c + b * c - 2 * a * b * c;
    if (tie && won === 0 && lost === 0) return a;
    if (won === 1 && lost === 0) return 1 - (1 - a) * (1 - b);
    if (lost === 1 && won === 0) return a * b;
    return a;
  }
  // lo que el jugador ya mostró: si tiró cartas bajas, probablemente no tenga mucho
  function playerShowedWeak(H) {
    const pl = H.tricks.map(t => t.p).filter(Boolean);
    return pl.length && pl.every(c => oppP(H, c) <= 6);
  }

  // un farol sólo es creíble si todavía tiene cartas escondidas que puedan cambiar la mano:
  // si la carta que decide ya está en la mesa (o no le quedan cartas), no hay nada que mentir
  // un farol sólo es creíble si todavía tiene cartas escondidas que puedan cambiar la mano y
  // si lo que el jugador ya mostró no lo obliga a ganar todo lo que queda
  function credible(H) {
    if (!H.rHand.length) return false;
    if (H.cur.r && (H.trick === 2 || (H.res.length === 1 && H.res[0] !== 'r'))) return false;
    if (H.res.includes('p') && !H.res.includes('r')) return false; // ya perdió una baza: necesita ganar todas
    if (estimate(H) < .05) return false;
    return true;
  }
  // sin ninguna chance de ganar la mano
  const hopeless = H => estimate(H) <= 0.001;
  // cada rival tiene su carácter (más jugado o más cauto) y cada decisión tiene un poco de azar.
  // El escalón de la mesa decide cuánto se equivoca: novato (1-3), baqueano (4-6), tahúr (7-8).
  // Sólo con cartas muy buenas no duda.
  let P = { env: 0, tru: 0, bluff: 1, k: 1, tier: 0 };
  function newRival(tier = 0, opts = {}) {
    P = { env: (r() * 4 - 2), tru: (r() * .12 - .06), bluff: (.5 + r() * 1.1) * [1, 1.1, 1.25][tier] * (opts.bluff || 1), k: [1.5, 1, .6][tier], tier };
  }
  const jit = k => (r() + r() + r() - 1.5) * k * P.k;
  const onlyFalta = (S, list) => S.aUno ? list.filter(x => x === 'falta') : list;
  function wantTruco(H, S) {
    const L = H.truco.level; if (L >= 3) return false;
    if (L > 0 && H.truco.owner !== 'r') return false;
    const e = estimate(H), urg = S.rivalPts >= S.rivalTarget - 3 ? .1 : 0;
    const ej = e - P.tru + jit(.06);
    if (L === 0) {
      if (e > .85) return r() < .85;
      if (ej > .68) return r() < .8;
      if (ej > .5) return r() < .3 + urg;
      // farol: más probable si ya ganó primera o si el jugador mostró cartas flojas
      if (!credible(H)) return false;
      const bluff = (.07 + (H.res[0] === 'r' ? .08 : 0) + (playerShowedWeak(H) ? .06 : 0)) * P.bluff;
      return r() < bluff;
    }
    if (e > .88 || ej > .8) return r() < .75;
    return credible(H) && r() < .05 * P.bluff; // farol de retruco / vale cuatro
  }
  // newLvl: el nivel que cantó el jugador. maxLvl: hasta dónde puede revirar el rival (3)
  function respondTruco(H, S, newLvl) {
    const canRaise = newLvl < 3;
    const e0 = estimate(H);
    if (e0 > .88) return canRaise && r() < .7 ? 'raise' : 'quiero'; // cartas muy buenas: no duda
    let e = e0;
    // miedo al canto del jugador: menos miedo si ya lo agarró mintiendo o si tiró cartas flojas
    const fear = .07 * (1 - 1.8 * susp()) - (playerShowedWeak(H) ? .05 : 0);
    e -= Math.max(-.06, fear);
    const desperate = S.playerPts >= S.pTarget - 3 ? .06 : 0;
    // revirar con buenas cartas (bastante más seguido que antes)
    if (canRaise && e > .72 && r() < .7) return 'raise';
    if (canRaise && e > .6 && r() < .3) return 'raise';
    // sin chances reales no quiere: si quiere mentir, revira (sólo si el farol es creíble)
    if (e0 < .1) return canRaise && credible(H) && r() < (.05 + susp() * .1) * P.bluff ? 'raise' : 'noquiero';
    if (canRaise && e < .25 && credible(H) && r() < (.04 + susp() * .08) * P.bluff) return 'raise'; // contra-farol
    // v3: rechazar te cuesta puntos seguros, así que conviene querer con bastante menos de la mitad de chances
    const thr = [0, .30, .22, .17, .15, .13][newLvl] - desperate + P.tru + jit(.05);
    return r() < sig((e - thr) / .07) ? 'quiero' : 'noquiero';
  }
  // en el uruguayo (con muestra) los tantos son más altos: las piezas valen 27 a 30
  const off = H => H.muestra ? 4 : 0;
  function wantEnvido(H, S) {
    const k = wantEnvido0(H, S);
    return k && S.aUno ? 'falta' : k; // a un punto de ganar sólo se puede falta envido
  }
  function wantEnvido0(H, S) {
    const t = H.rTanto - off(H), tj = t - P.env * .5 + jit(1.5);
    // "ir a la pesca": con buen tanto, a veces se calla para que el jugador cante y después le sube
    if (t >= 28 && !H.rFishDecided) { H.rFishDecided = true; if (r() < .2) H.rFishing = true; }
    if (H.rFishing) return null;
    if (S.aUno) return t >= 29 || (t >= 26 && r() < .3) ? 'falta' : null;
    if (t >= 31 && (S.rivalTarget - S.rivalPts) <= 6 && r() < .5) return 'falta';
    if (t >= 31) return r() < .55 ? 'real' : 'envido'; // muy bueno: siempre canta
    if (tj >= 30) return r() < .5 ? 'real' : 'envido';
    if (tj >= 27) return r() < .7 ? 'envido' : null;
    if (tj >= 24) return r() < .25 ? 'envido' : null;
    return r() < .08 * P.bluff ? 'envido' : null; // envido mentiroso, una vez cada tanto
  }
  function respondEnvido(H, S, chain) {
    const t = H.rTanto - off(H), last = chain[chain.length - 1], raises = onlyFalta(S, envidoRaises(chain));
    if (H.rFishing) { H.rFishing = false; if (!raises.length) return 'quiero'; return raises.includes('falta') && (t >= 31 || r() < .4) ? 'falta' : raises.includes('real') ? 'real' : raises[0]; }
    // revirar: con muy buen tanto casi siempre, con bueno a veces
    if (t >= 31 && raises.length && r() < .7) return raises.includes('real') && r() < .55 ? 'real' : raises.includes('falta') && t >= 32 ? 'falta' : raises[0];
    if (t >= 29 && raises.length && r() < .35) return raises.includes('real') ? 'real' : raises[0];
    if (t < 22 && raises.length && r() < .04 * P.bluff) return raises[0]; // farol
    if (S.boss === 'abuela') return t >= 27 ? 'quiero' : 'noquiero'; // La Abuela: con 27 o más siempre quiere
    let need = { envido: 24, real: 26, falta: 28 }[last] + (chain.length > 1 ? 1 : 0) + (S.mano === 'r' ? -.5 : .5);
    need -= (envSusp() - .2) * 6; // si el jugador miente seguido, le cree menos
    need += P.env + jit(1.8);
    if (t >= need + 5 || t >= 32) return 'quiero'; // muy bueno: no duda
    if (t < need - 5) return 'noquiero'; // con poco nunca quiere: sería aceptar la derrota
    if (H.rTanto < (H.muestra ? 25 : 21)) return 'noquiero'; // piso: uruguayo 25, argentino 21 (equivalente sin muestra)
    return r() < sig((t - need) / 2.2) ? 'quiero' : 'noquiero';
  }
  function chooseCard(H) {
    const m = H.muestra, hand = H.rHand.slice().sort((a, b) => power(a, m) - power(b, m));
    const opp = H.cur.p;
    if (opp && !H.cur.r) {
      const pw = oppP(H, opp);
      const beat = hand.find(c => power(c, m) > pw);
      const tieC = hand.find(c => power(c, m) === pw);
      if (beat) return beat;
      if (tieC && (H.res.length === 0 || H.res[0] !== 'p')) return tieC;
      return hand[0];
    }
    if (P.tier === 0 && hand.length > 1 && r() < .1) return hand[Math.floor(r() * hand.length)]; // el novato a veces se equivoca
    if (hand.length === 3) return r() < .2 ? hand[2] : hand[1];
    if (H.res[H.res.length - 1] === 'r') return power(hand[hand.length - 1], m) >= 10 && r() < .5 ? hand[hand.length - 1] : hand[0];
    return hand[hand.length - 1];
  }
  // al terminar cada mano: aprende si el jugador mentía
  function observe(H) {
    if (!H) return;
    const shown = H.tricks.map(t => t.p).filter(Boolean).length;
    if (H.truco.pCalled && shown >= 2) {
      mem.pTruco++;
      const avg = H.pHand0.reduce((s, c) => s + winFrac(c, H), 0) / 3;
      if (!H.pHand0.some(c => isMata(c, H.muestra)) && avg < .55) mem.caught++;
    }
    if (H.envido.pCalled && H.envido.shown) { mem.pEnv++; if (H.pTanto - off(H) < 25) mem.envBluff++; }
  }
  return { newRival, hopeless, estimate, wantTruco, respondTruco, wantEnvido, respondEnvido, chooseCard, observe, reset, mem: () => mem };
})();
