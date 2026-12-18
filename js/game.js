/* Balatruco — flujo de la partida, interfaz y puntaje */
'use strict';
(() => {
const $ = id => document.getElementById(id);
const other = w => w === 'p' ? 'r' : 'p';
const pick = a => a[Math.floor(Math.random() * a.length)];
const PREF = (() => { try { return JSON.parse(localStorage.getItem('balatruco_prefs')) || {}; } catch (e) { return {}; } })();
const savePref = () => { try { localStorage.setItem('balatruco_prefs', JSON.stringify(PREF)); } catch (e) {} };
if (PREF.sound == null) PREF.sound = true; if (PREF.vol == null) PREF.vol = 80; if (PREF.fast == null) PREF.fast = false;
let SPEED = PREF.fast ? .55 : 1;
// cada partida tiene un número: al reiniciar, las esperas de la partida vieja se cortan solas
let RUN = 0; const ABORT = { abort: true };
// con los ajustes abiertos el juego queda en pausa
const paused = () => document.getElementById('cfgOv').classList.contains('show');
const sleep = ms => { const run = RUN; return new Promise((r, j) => { const tick = () => run !== RUN ? j(ABORT) : paused() ? setTimeout(tick, 100) : r(); setTimeout(tick, ms * SPEED); }); };

// ───────── escala: el juego se adapta a cualquier resolución ─────────
const stage = $('stage'); let SC = 1;
function fit() {
  const W = innerWidth, Hh = innerHeight;
  // celular en vertical: diseño compacto de 430 px de ancho, escalado al ancho de la pantalla
  const portrait = W < Hh && W < 760;
  document.body.classList.toggle('portrait', portrait);
  SC = portrait ? W / 430 : Math.min(Hh / 768, W / 1180);
  stage.style.width = (W / SC) + 'px'; stage.style.height = (Hh / SC) + 'px';
  stage.style.transform = `scale(${SC})`;
}
addEventListener('resize', fit); fit();
const toStage = (x, y) => { const r = stage.getBoundingClientRect(); return [(x - r.left) / SC, (y - r.top) / SC]; };

// ───────── audio ─────────
let AC = null;
let MG = null;
function setVol() { if (MG) MG.gain.value = PREF.sound ? PREF.vol / 100 : 0; }
const wakeAudio = () => { if (AC && AC.state !== 'running') AC.resume().catch(() => {}); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) wakeAudio(); });
['pointerdown', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, wakeAudio, true));
function audio() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); MG = AC.createGain(); MG.connect(AC.destination); setVol(); } catch (e) {} if (AC && AC.state === 'suspended') AC.resume(); }
function tone(f, d = .1, type = 'triangle', v = .08, delay = 0, slide = 0) {
  if (!AC) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f + slide, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(MG); o.start(t); o.stop(t + d + .02);
}
function flick() { if (!AC) return; const t = AC.currentTime, b = AC.createBuffer(1, 1800 + Math.floor(Math.random() * 1400), AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = .25; s.connect(g); g.connect(MG); s.start(t); }
const SND = {
  card: flick, chip: (k = 0) => tone(520 + k * 40, .07, 'square', .04), mult: (k = 0) => tone(330 + k * 30, .09, 'sawtooth', .05),
  x: () => { tone(220, .2, 'sawtooth', .07, 0, 200); }, cash: () => [1320, 1760].forEach((f, i) => tone(f, .08, 'square', .04, i * .06)),
  canto: () => { tone(392, .12, 'triangle', .1); tone(523, .16, 'triangle', .1, .1); }, win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .1, i * .09)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, .25, 'triangle', .1, i * .12)), score: () => tone(880, .25, 'sine', .08, 0, 440),
};


// un sonido distinto según lo que se dice, con una leve variación de tono cada vez
function cantoSound(who, text) {
  if (!AC) return;
  const t = text.toLowerCase(), v = (who === 'r' ? .9 : 1) * (1 + (Math.random() - .5) * .06);
  const seq = (notes, type, vol, gap, dur) => notes.forEach((f, i) => tone(f * v, dur, type, vol, i * gap));
  if (t.includes('no quiero')) seq([330, 262, 196], 'triangle', .08, .11, .22);
  else if (t.includes('quiero')) seq([392, 494, 587], 'triangle', .09, .07, .16);
  else if (t.includes('vale cuatro')) { seq([392, 494, 587, 784], 'sawtooth', .05, .06, .22); tone(98 * v, .5, 'square', .05); }
  else if (t.includes('retruco')) { seq([349, 440, 523, 698], 'sawtooth', .05, .07, .2); tone(87 * v, .4, 'square', .04); }
  else if (t.includes('truco')) { seq([294, 370, 440], 'sawtooth', .05, .08, .2); tone(73 * v, .35, 'square', .04); }
  else if (t.includes('contraflor')) seq([523, 659, 784, 988, 1175, 1568], 'triangle', .07, .05, .2);
  else if (t.includes('flor')) seq([659, 784, 988, 1319], 'sine', .08, .06, .22);
  else if (t.includes('falta')) { seq([220, 208, 196], 'sawtooth', .06, .12, .3); tone(55 * v, .6, 'triangle', .08); }
  else if (t.includes('real')) seq([440, 554, 440], 'square', .045, .08, .14);
  else if (t.includes('envido') || t.includes('toco')) seq([440, 523], 'triangle', .08, .09, .15);
  else if (t.includes('mazo')) { tone(110 * v, .3, 'triangle', .1, 0, -40); flick(); }
  else if (t.includes('buenas')) seq([392, 330], 'sine', .06, .1, .18);
  else if (/\d/.test(t)) seq([523, 587], 'sine', .07, .08, .12);
  else seq([392, 523], 'triangle', .08, .1, .14);
}

// ───────── estado ─────────
let S = null, H = null;
function newRun(mode) {
  S = { mode, mesa: 1, idx: 0, money: 4, jokers: [], cabalas: [], coplas: {}, enh: {}, rivals: [], usedBosses: [],
    rivalPts: 0, playerPts: 0, rivalTarget: 15, slots: 3, mana: null, mano: 'p', roundOver: null, rerollCost: 4,
    stats: { hands: 0, trucos: 0, envidos: 0, puntos: 0 } };
  document.body.classList.toggle('uy', mode === 'uy');
  $('modeLbl').textContent = mode === 'uy' ? 'TRUCO URUGUAYO · ROGUELIKE' : 'TRUCO ARGENTINO · ROGUELIKE';
  AI.reset(); genMesa();
}
function genMesa() {
  const names = shuffled(RIVALES);
  const target = RIVAL_TARGET(S.mode, S.mesa), tier = tierOf(S.mesa);
  const light = shuffled(MANAS.filter(m => (!m.mode || m.mode === S.mode) && (MANA_DESDE[m.id] || 1) <= tier + 1));
  const jefes = JEFES.filter(j => !j.mode || j.mode === S.mode);
  let boss;
  if (S.mesa === MESAS) boss = MANDINGA;
  else { const pool = jefes.filter(j => !S.usedBosses.includes(j.id)); boss = pick(pool.length ? pool : jefes); S.usedBosses.push(boss.id); }
  // mesas 1-3: una maña liviana (el primer rival, ninguna) · 4-6: dos · 7-8: dos, y el jefe dos pesadas (Mandinga: la suya + una)
  const heavy2 = pick(jefes.filter(j => j.id !== boss.id));
  let li = 0; const nextLight = () => light[li++ % light.length];
  const bol = BOLICHES.filter(b => !b.mode || b.mode === S.mode);
  S.boliche = S.mesa >= 2 && S.mesa < MESAS && Math.random() < .6 ? pick(bol) : null;
  S.rivals = TIPO_RIVAL.map((t, i) => {
    let manas;
    if (i === 0 && S.mesa === 1) manas = [];
    else if (i < 2) manas = tier === 0 ? [nextLight()] : [nextLight(), nextLight()];
    else if (boss.id === 'mandinga') manas = [boss, pick(jefes.filter(j => !['patron', 'abuela', 'tahur'].includes(j.id)))]; // Mandinga: la suya + una de jefe
    else manas = tier === 0 ? [boss] : tier === 1 ? [boss, nextLight()] : [boss, heavy2];
    return { ...t, name: i === 2 ? boss.name : names[i], boss: i === 2, manas, mana: manas[0], target, tier };
  });
}
const R = () => S.rivals[S.idx];
// rareza que se muestra: en el uruguayo, Manga Larga luce como legendario (sale igual y cuesta lo mismo)
const shownRar = def => def.auraUY && S && S.mode === 'uy' ? 4 : def.rar;
const PT = () => PLAYER_TARGET_MESA[S.mesa] || 15; // a cuánto jugás en esta mesa
const manaHas = id => !!S.manas && S.manas.some(m => m.id === id || (m.id === 'mandinga' && id === 'pardero'));
const manasHTML = manas => manas.length ? manas.map(m => `<b>${m.name}:</b> ${manaDesc(m)}`).join('<br>') : '<b>Sin maña:</b> juega derecho.';
const bolicheHTML = () => S.boliche ? `<br><b style="color:var(--gold)">${S.boliche.name}:</b> ${S.boliche.desc}` : '';
const manaDesc = m => (S.mode === 'uy' && m.descUY) || m.desc;
// comodines activos (La Bruja apaga el más caro) y El Imitador copia al de su derecha
const brujaOff = () => S.jokers.map((j, i) => [COMODIN[j.id].cost, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]);
const activeJ = i => !(manaHas('bruja') && inGame && brujaOff().includes(i));
function effDef(i) {
  const id = S.jokers[i].id;
  if (id !== 'imitador') return COMODIN[id];
  const nb = S.jokers[i + 1]; return nb && nb.id !== 'imitador' ? COMODIN[nb.id] : null;
}
function hasJ(id) { return S.jokers.some((j, i) => activeJ(i) && effDef(i) && effDef(i).id === id); }
const aUno = () => S.playerPts === PT() - 1 || S.rivalPts === S.rivalTarget - 1;
const ctx = () => ({ aUno: aUno(), mano: S.mano, rivalPts: S.rivalPts, rivalTarget: S.rivalTarget, playerPts: S.playerPts, pTarget: PT(), boss: S.mana && S.mana.id });

// ───────── utilidades de interfaz ─────────
function popAt(el, text, cls = 'w') {
  if (!el) return; const r = el.getBoundingClientRect(); const d = document.createElement('div');
  const [x, y] = toStage(r.left + r.width / 2, r.top - 6);
  d.className = 'pop ' + cls; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px';
  stage.appendChild(d); setTimeout(() => d.remove(), 950);
}
function isPieza(c) { if (!H || S.mode !== 'uy') return false; return piezaDe(c, H.muestra) != null || (H.muestra2 && piezaDe(c, H.muestra2) != null); }
function cardEl(c, opts = {}) {
  const d = document.createElement('div');
  d.className = 'card' + (c.enh ? ' ' + c.enh : '') + (opts.cls ? ' ' + opts.cls : '');
  d.dataset.uid = c.uid;
  d.innerHTML = ART.card(c) + (c.enh ? `<div class="enh">${ENH[c.enh].name}</div>` : '');
  if (!opts.noPz && (opts.mine ? isPieza(c) : H && S.mode === 'uy' && piezaDe(c, H.muestra) != null)) d.insertAdjacentHTML('beforeend', `<span class="pz">PIEZA</span>`);
  return d;
}
function backEl(cls = '') { const d = document.createElement('div'); d.className = 'card ' + cls; d.innerHTML = ART.BACK; return d; }
const tip = $('tip');
const HOVER = matchMedia('(hover: hover)').matches;
function tipOn(el, fn) {
  if (!HOVER) return;
  el.addEventListener('mouseenter', () => { tip.innerHTML = fn(); tip.style.display = 'block'; });
  el.addEventListener('mousemove', e => { const w = tip.offsetWidth, h = tip.offsetHeight, [x, y] = toStage(e.clientX, e.clientY), sw = stage.offsetWidth, sh = stage.offsetHeight; tip.style.left = Math.min(sw - w - 8, x + 14) + 'px'; tip.style.top = Math.max(8, Math.min(sh - h - 8, y - h - 12)) + 'px'; });
  el.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
}
function jokerDesc(def, inst) {
  const d = (S && S.mode === 'uy' && def.descUY) || (S && S.mode === 'ar' && def.descAR) || def.desc;
  return d.replace('{v}', inst ? inst.v : 0);
}
function tileEl(kind, id, inst) {
  const d = document.createElement('div');
  if (kind === 'j') { const def = COMODIN[id]; d.className = 'tile r' + shownRar(def); d.innerHTML = ART.icon(def.icon) + `<div class="tn">${def.name}</div>`;
    tipOn(d, () => `<h4>${def.name}</h4>${jokerDesc(def, inst)}<div class="rar">${RAREZA[shownRar(def)]} · ${def.passive ? 'rompe una regla' : 'comodín'}</div>`); }
  else if (kind === 'c') { const def = CABALA[id]; d.className = 'tile cab'; d.innerHTML = ART.icon(def.icon) + `<div class="tn">${def.name}</div>`;
    tipOn(d, () => `<h4>${def.name}</h4>${def.desc}<div class="rar">Cábala · se usa durante tu turno</div>`); }
  else { const def = COPLA[id]; d.className = 'tile cop'; d.innerHTML = ART.icon('guitar') + `<div class="tn">${def.name}</div>`;
    tipOn(d, () => `<h4>${def.name}</h4>${def.desc}<div class="rar">Copla · para siempre · ahora: +${S.coplas[id] || 0}</div>`); }
  return d;
}
function say(who, text) {
  const b = who === 'r' ? $('bubble') : $('pBubble');
  b.textContent = text; b.classList.add('on'); cantoSound(who, text);
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), 1500 * SPEED);
}
function setCuenta(name, val, rival) {
  $('evName').innerHTML = name || '&nbsp;';
  const c = $('cuenta'); c.textContent = val == null ? ' ' : (val > 0 ? '+' : '') + val; c.classList.toggle('r', !!rival);
  $('pizarra').classList.toggle('on', val != null);
}

// ───────── render ─────────
function renderSide() {
  const r = R();
  $('rivPor').innerHTML = ART.portrait(r.name, r.boss);
  $('rivName').textContent = r.name; $('rivType').textContent = r.label;
  const rr = $('rivalRule'); rr.style.display = 'block'; rr.innerHTML = manasHTML(r.manas) + bolicheHTML();
  const tgt = inGame ? S.rivalTarget : r.target;
  $('pPts').textContent = S.playerPts; $('rPts').textContent = S.rivalPts; $('rTgt').textContent = `juega a ${tgt}`; $('pTgt').textContent = `jugás a ${PT()}`;
  $('pFos').innerHTML = ART.fosforos(Math.min(PT(), S.playerPts), PT());
  $('rFos').innerHTML = ART.fosforos(Math.min(tgt, S.rivalPts), tgt);
  document.querySelector('#partido .riv').classList.toggle('near', inGame && tgt - S.rivalPts <= 3);
  $('money').textContent = '$' + S.money; $('mesaLbl').textContent = `${S.mesa} / ${MESAS} · rival ${S.idx + 1}/3`;
}
let selJoker = -1;
function renderRack() {
  const J = $('jokers'); J.innerHTML = '';
  S.jokers.forEach((inst, i) => {
    const t = tileEl('j', inst.id, inst); if (!activeJ(i)) t.classList.add('off');
    if (selJoker === i) t.classList.add('sel');
    t.onclick = e => { e.stopPropagation(); if (replacing) { replacing(i); return; } if (busy) return; selJoker = selJoker === i ? -1 : i; renderRack(); showSell(document.querySelectorAll('#jokers .tile')[i], i); };
    // arrastrar para ordenar: se activan de izquierda a derecha (los que multiplican conviene tenerlos al final)
    t.draggable = true;
    t.addEventListener('dragstart', e => { if (busy) { e.preventDefault(); return; } e.dataTransfer.setData('text/plain', String(i)); t.classList.add('drag'); tip.style.display = 'none'; });
    t.addEventListener('dragend', () => t.classList.remove('drag'));
    t.addEventListener('dragover', e => { e.preventDefault(); t.classList.add('over'); });
    t.addEventListener('dragleave', () => t.classList.remove('over'));
    t.addEventListener('drop', e => { e.preventDefault(); t.classList.remove('over'); const from = +e.dataTransfer.getData('text/plain'); if (isNaN(from) || from === i || busy) return;
      const [m] = S.jokers.splice(from, 1); S.jokers.splice(i, 0, m); selJoker = -1; $('sellBar').style.display = 'none'; SND.card(); renderRack(); if (shopping()) renderShop(); });
    t.insertAdjacentHTML('beforeend', `<span class="ord">${i + 1}</span>`);
    J.appendChild(t);
  });
  for (let i = S.jokers.length; i < 5; i++) { const e = document.createElement('div'); e.className = 'empty' + (i >= S.slots ? ' lock' : ''); if (i >= S.slots) e.innerHTML = ART.icon('lock'); J.appendChild(e); }
  $('jCount').textContent = `${S.jokers.length}/${S.slots}`;
  const C = $('cabalas'); C.innerHTML = '';
  S.cabalas.forEach((id, i) => { const t = tileEl('c', id); t.onclick = e => { if (HOVER) return useCabalaClick(i); e.stopPropagation(); showInfo(t, CABALA[id].name, CABALA[id].desc, 'Usar', () => useCabalaClick(i)); }; C.appendChild(t); });
  for (let i = S.cabalas.length; i < 2; i++) { const e = document.createElement('div'); e.className = 'empty'; C.appendChild(e); }
}
const shopping = () => $('table').classList.contains('shopping');
// tocar un comodín: barra con su descripción y flechas para ordenarlo (sin vender: ahora se reemplaza al comprar)
// la barra vive dentro del escenario escalado: se ubica en coordenadas del escenario, bajo la ficha tocada
function placeBar(bar, tile) {
  const r = tile.getBoundingClientRect(); bar.style.display = 'flex';
  const [x, yb] = toStage(r.left + r.width / 2, r.bottom + 6), [, yt] = toStage(0, r.top - 6);
  const w = bar.offsetWidth, h = bar.offsetHeight, W = stage.offsetWidth, Hh = stage.offsetHeight;
  bar.style.left = Math.max(4, Math.min(W - w - 4, x - w / 2)) + 'px'; bar.style.top = (yb + h > Hh - 4 ? Math.max(4, yt - h) : yb) + 'px';
}
function showSell(tile, i) {
  const bar = $('sellBar');
  if (selJoker !== i) { bar.style.display = 'none'; return; }
  const def = COMODIN[S.jokers[i].id];
  $('mvL').style.display = ''; $('mvR').style.display = '';
  $('sellBtn').innerHTML = `<b>${def.name}</b><span>${jokerDesc(def, S.jokers[i])}</span>`;
  placeBar(bar, tile);
  const move = d => e => { e.stopPropagation(); const j = i + d; if (j < 0 || j >= S.jokers.length || busy) return; [S.jokers[i], S.jokers[j]] = [S.jokers[j], S.jokers[i]]; selJoker = j; SND.card(); renderRack(); if (shopping()) renderShop(); showSell(document.querySelectorAll('#jokers .tile')[j], j); };
  $('mvL').onclick = move(-1); $('mvR').onclick = move(1); $('mvL').disabled = i === 0; $('mvR').disabled = i === S.jokers.length - 1;
  $('sellBtn').onclick = e => e.stopPropagation();
}
// en el celu: tocar algo muestra su descripción en la barra (no hay carteles flotantes)
function showInfo(tile, name, desc, actLabel, act) {
  const bar = $('sellBar'); selJoker = -1;
  $('mvL').style.display = 'none'; $('mvR').style.display = 'none';
  $('sellBtn').innerHTML = `<b>${name}</b><span>${desc}</span>` + (actLabel ? `<button class="act ok" id="infoAct">${actLabel}</button>` : '');
  placeBar(bar, tile);
  if (actLabel) $('infoAct').onclick = e => { e.stopPropagation(); bar.style.display = 'none'; act(); };
}
// con 5/5, comprar pide elegir cuál reemplazar (no devuelve plata)
let replacing = null;
function chooseReplace(id) {
  return new Promise(res => {
    replacing = i => { replacing = null; $('replBar').classList.remove('on'); $('jokers').classList.remove('repl'); res(i); };
    $('replTxt').innerHTML = `Tocá el comodín que querés reemplazar por <b>${COMODIN[id].name}</b>`;
    $('replCancel').onclick = e => { e.stopPropagation(); replacing && replacing(-1); };
    $('replBar').classList.add('on'); $('jokers').classList.add('repl');
    selJoker = -1; $('sellBar').style.display = 'none'; renderRack();
  });
}
async function placeJoker(id) {
  if (S.jokers.length < S.slots) { S.jokers.push({ id, v: 0 }); renderRack(); return S.jokers.length - 1; }
  const i = await chooseReplace(id);
  if (i >= 0) { const old = COMODIN[S.jokers[i].id].name; S.jokers[i] = { id, v: 0 }; renderRack(); popAt(document.querySelectorAll('#jokers .tile')[i], `Chau ${old}`, 'w'); }
  return i;
}
document.addEventListener('click', () => { if (selJoker >= 0) { selJoker = -1; renderRack(); } $('sellBar').style.display = 'none'; });

function renderRival() {
  const Rh = $('rHand'); Rh.innerHTML = '';
  const rl = $('revealLbl'); rl.classList.toggle('on', !!(H && H.reveal)); if (H && H.reveal) rl.textContent = H.reveal;
  if (!H) return;
  (H.reveal ? H.rHand0 : H.rHand).forEach((c, i, arr) => {
    const show = H.reveal || H.seeAll || H.peek === c;
    const el = show ? cardEl(c, H.reveal ? { cls: 'rin' } : {}) : backEl(); el.style.margin = '0 -8px'; el.style.transform = `rotate(${(i - (arr.length - 1) / 2) * 6}deg)`; Rh.appendChild(el);
  });
  const mb = $('muestra'); mb.innerHTML = '';
  if (S.mode === 'uy' && H.muestra) { mb.appendChild(cardEl(H.muestra, { noPz: true })); if (H.muestra2) mb.appendChild(cardEl(H.muestra2, { noPz: true })); }
  $('muestraTit').textContent = H.muestra2 ? 'Muestras' : 'Muestra';
  $('manoLbl').innerHTML = `Es mano:<br><b class="slab" style="color:var(--gold)">${S.mano === 'p' ? 'Vos' : 'El rival'}</b>`;
  $('valeLbl').textContent = `La mano vale ${trucoPts(H.truco.level)}`;
  $('mironLbl').textContent = hasJ('miron') ? (H.rTanto - (H.muestra ? 4 : 0) >= 27 ? 'El Mirón: tiene buen envido' : 'El Mirón: no tiene buen envido') : '';
}
function renderBazas() {
  const B = $('bazas'); B.innerHTML = '';
  if (!H) return;
  for (let t = 0; t < 3; t++) {
    const tr = H.tricks[t] || {}; const col = document.createElement('div'); col.className = 'baza';
    const s1 = document.createElement('div'); s1.className = 'slot'; const s2 = document.createElement('div'); s2.className = 'slot';
    const res = document.createElement('div'); res.className = 'res';
    if (tr.r) { const e = cardEl(tr.r, { cls: tr.fresh === 'r' ? 'rin' : '' }); if (tr.res === 'p') e.classList.add('lose'); if (tr.res === 'r') e.classList.add('win'); e.style.position = 'absolute'; e.style.inset = '-2px'; s1.appendChild(e); }
    if (tr.p) { const e = cardEl(tr.p, { cls: tr.fresh === 'p' ? 'in' : '', mine: true }); if (tr.res === 'r') e.classList.add('lose'); if (tr.res === 'p') e.classList.add('win'); e.style.position = 'absolute'; e.style.inset = '-2px'; s2.appendChild(e); }
    tr.fresh = null;
    if (tr.res) { res.textContent = tr.res === 'p' ? 'Ganaste' : tr.res === 'r' ? 'Perdiste' : 'Parda'; res.classList.add(tr.res); }
    else res.textContent = ['Primera', 'Segunda', 'Tercera'][t];
    col.append(s1, res, s2); B.appendChild(col);
  }
}
let handMode = 'locked', targeting = null;
function renderHand() {
  const E = $('hand'); E.innerHTML = '';
  E.classList.toggle('locked', handMode !== 'turn' && !targeting);
  if (!H) { $('tantoLbl').innerHTML = ''; return; }
  H.pHand.forEach((c, i) => {
    const el = H.blind ? backEl() : cardEl(c, { cls: 'in', mine: true }); el.style.transform = `rotate(${(i - (H.pHand.length - 1) / 2) * 4}deg)`;
    if (targeting) el.classList.add('tgt');
    el.onclick = () => {
      if (targeting) { const t = targeting; targeting = null; t(c); return; }
      if (handMode === 'turn' && pending) { const r = pending; pending = null; r({ type: 'play', card: c }); }
    };
    E.appendChild(el);
  });
  let lbl = `Tu tanto: <b>${H.pTanto}</b>`;
  if (H.flor && H.flor.p) lbl += ` · <b>¡Tenés flor! (${H.pFlorVal})</b>`;
  $('tantoLbl').innerHTML = H.blind ? '' : lbl;
}
function renderAll() { renderSide(); renderRack(); renderRival(); renderBazas(); renderHand(); }

// ───────── acciones del jugador ─────────
let pending = null, busy = false, inGame = false;
function btn(label, cls, val, dis = false) { return { label, cls, val, dis }; }
function setActions(list, prompt = '') {
  const A = $('actions'); A.innerHTML = '';
  if (prompt) { const p = document.createElement('div'); p.id = 'prompt'; p.innerHTML = prompt; A.appendChild(p); }
  for (const b of list) {
    const e = document.createElement('button'); e.className = 'act ' + (b.cls || ''); e.innerHTML = b.label; e.disabled = b.dis;
    e.onclick = () => { if (pending) { const r = pending; pending = null; setActions([]); r(b.val); } };
    A.appendChild(e);
  }
}
function canEnvido(w) {
  if (H.envido.done) return false;
  if (H.flor && H.flor[w] && !H.flor.done) return false;
  if (w === 'p' && hasJ('envidoeterno')) return !H.cur.p;
  return H.trick === 0 && !H.playedFirst[w] && H.truco.level === 0;
}
const maxTruco = w => w === 'p' && hasJ('trucoinfinito') ? 5 : 3;
function canTruco(w) { const T = H.truco; if (T.level >= maxTruco(w)) return false; if (T.level > 0 && T.owner !== w && !(w === 'p' && hasJ('trucoinfinito'))) return false; if (w === 'p' && manaHas('mudo')) return false; return true; }
const envKinds = () => aUno() ? ['falta'] : ['envido', 'real', 'falta']; // a un punto de ganar sólo se puede falta envido
const tocoLbl = k => ENV_NOMBRE[k];
function playerTurn() {
  return new Promise(res => {
    pending = res; handMode = H.blind ? 'locked' : 'turn'; renderHand();
    const L = H.truco.level; const list = [];
    if (H.blind) { setActions([btn(S.mode === 'uy' ? '¡Grito truco a ciegas!' : '¡Truco a ciegas!', 'tr', { type: 'ciegas' }), btn('Ver mis cartas', 'gray', { type: 'ver' })]); return; }
    if (canTruco('p')) {
      list.push(btn('¡' + TRUCO_NOMBRE[L + 1] + '!', 'tr', { type: 'truco', jump: 1 }));
      if (L === 0 && hasJ('retrucador')) list.push(btn('¡Retruco de entrada!', 'tr', { type: 'truco', jump: 2 }));
    }
    if (canEnvido('p')) for (const k of envKinds()) list.push(btn(tocoLbl(k), 'en', { type: 'envido', kind: k }));
    if (hasJ('cambiazo') && !S.cambiazo && H.trick >= 1 && H.pHand.length && H.deck.length) list.push(btn('Cambiazo', 'gray', { type: 'cambiazo' }));
    if (!hasJ('sinred') && !manaHas('comisario')) list.push(btn('Me voy al mazo', 'gray', { type: 'mazo' }));
    setActions(list);
  }).then(v => { handMode = 'locked'; setActions([]); renderHand(); return v; });
}
function ask(list, prompt) { if (H && H.blind) { H.blind = false; renderHand(); } return new Promise(res => { pending = res; setActions(list, prompt); }); }

// ───────── cábalas ─────────
function useCabalaClick(i) {
  if (!pending || handMode !== 'turn' || targeting) { const t = document.querySelectorAll('#cabalas .tile')[i]; popAt(t, 'Usala en tu turno', 'w'); return; }
  const id = S.cabalas[i], def = CABALA[id], tileE = document.querySelectorAll('#cabalas .tile')[i];
  const done = msg => { S.cabalas.splice(i, 1); popAt(tileE, msg || def.name, 'g'); SND.cash(); renderRack(); renderHand(); renderRival(); renderSide(); };
  if (def.target) {
    const orig = pending;
    const resume = () => { targeting = null; renderHand(); playerTurn().then(orig); };
    targeting = c => { def.apply(c); S.enh[ckey(c)] = c.enh; computePlayerTantos(); done('¡' + def.name + '!'); pending = null; resume(); };
    setActions([btn('Cancelar', 'gray', null)], `Elegí una carta de tu mano para <b>${def.name}</b>`);
    pending = () => resume();
    renderHand(); return;
  }
  if (id === 'cinta') { H.seeAll = true; done('Ves sus cartas'); }
  else if (id === 'contraflor') { S.contraflor = true; done('Contraflor lista'); }
  else if (id === 'doblenada') { S.dobleNada = true; done('Doble o Nada'); }
  else if (id === 'vela') { const l = Math.min(1, S.rivalPts); S.rivalPts -= l; done(`Rival −${l}`); }
  else if (id === 'yerba') { const l = Math.min(2, S.rivalPts); S.rivalPts -= l; done(`Rival −${l}`); }
  else if (id === 'pata') {
    if (H.trick !== 0 || H.playedFirst.p || H.envido.sung || (H.flor && H.flor.sung.p)) { popAt(tileE, 'Sólo antes de jugar', 'w'); return; }
    H.pHand = H.deck.splice(0, H.pHand.length); prepPlayerHand(); done('Mano nueva');
  }
}

// ───────── poder de las cartas (con tus comodines) ─────────
const ckey = c => c.p + c.n;
function powerP(c) {
  if (c.enh === 'vidrio') return 100;
  let pw = power(c, H.muestra2 ? [H.muestra, H.muestra2] : H.muestra);
  if (hasJ('cuatrobravo') && c.n === 4) pw = Math.max(pw, 14.5);
  if (hasJ('reyes') && c.n >= 10) pw = Math.max(pw, 10.5);
  if (hasJ('sietebravo') && c.n === 7 && (c.p === 'copa' || c.p === 'basto')) pw = Math.max(pw, 11);
  return pw;
}
const powerR = c => power(c, H.muestra);
function subsets3(h) { if (h.length <= 3) return [h]; const out = []; for (let i = 0; i < h.length; i++) out.push(h.filter((_, j) => j !== i)); return out; }
function computePlayerTantos() {
  const h = H.pHand0, ms = [H.muestra, H.muestra2].filter(Boolean);
  let t = tanto(h, ms.length ? ms : null);
  t += 3 * h.filter(c => c.enh === 'bendita').length;
  H.pTanto = t;
  if (S.mode === 'uy') {
    let fl = false, fv = 0;
    for (const s of subsets3(h)) if (tieneFlor(s, ms)) { fl = true; fv = Math.max(fv, valorFlor(s, ms)); }
    H.pFlorVal = fv + 3 * h.filter(c => c.enh === 'bendita').length;
    if (H.flor) H.flor.p = fl && !manaHas('cura');
  }
}
function prepPlayerHand() {
  for (const c of H.pHand) c.enh = S.enh[ckey(c)] || null;
  if (S.mode === 'uy') { // piezas a la izquierda, de la más fuerte a la más débil
    const pz = H.pHand.filter(isPieza).sort((a, b) => powerP(b) - powerP(a));
    H.pHand = [...pz, ...H.pHand.filter(c => !pz.includes(c))];
  }
  H.pHand0 = H.pHand.slice(); computePlayerTantos();
}

// ───────── mano de truco ─────────
function dealHand() {
  // un solo mazo de 40: cada carta existe una vez. Tus mejoras se aplican sólo a tus cartas.
  const deck = shuffled(makeDeck().filter(c => !(hasJ('mazocorto') && (c.n === 4 || c.n === 5))));
  if (hasJ('cartabrava')) { const i = deck.findIndex(c => c.p === 'espada' && c.n === 1); deck.unshift(deck.splice(i, 1)[0]); }
  let pHand = deck.splice(0, hasJ('mangalarga') ? 4 : 3);
  let muestra = S.mode === 'uy' ? deck.splice(0, 1)[0] : null;
  const muestra2 = S.mode === 'uy' && hasJ('doblemuestra') ? deck.splice(0, 1)[0] : null;
  let rHand;
  if (manaHas('mandinga') || manaHas('tahur')) { const n = manaHas('mandinga') ? 5 : 4, some = deck.splice(0, n); rHand = some.sort((a, b) => power(b, muestra) - power(a, muestra)).slice(0, 3); }
  else rHand = deck.splice(0, 3);
  if (window.__force) { const f = window.__force; window.__force = null; pHand = f.p.map(([p, n]) => makeCard(p, n)); rHand = f.r.map(([p, n]) => makeCard(p, n)); if (f.m) muestra = makeCard(...f.m); }
  H = { pHand, rHand, rHand0: rHand.slice(), muestra, muestra2, res: [], tricks: [{}, {}, {}], trick: 0, cur: null,
    playedFirst: { p: false, r: false }, truco: { level: 0, owner: null, pCalled: false }, envido: { done: false, sung: false },
    ended: false, wonCards: [], seeAll: false, peek: null, rTried: {}, deck, oppPow: c => powerP(c) };
  H.cur = H.tricks[0];
  H.flor = { p: false, r: S.mode === 'uy' && !manaHas('cura') && tieneFlor(rHand, muestra), sung: { p: false, r: false }, done: false };
  H.rFlor = H.flor.r;
  prepPlayerHand();
  H.rTanto = tanto(rHand, muestra) + (manaHas('tantero') ? 2 : 0);
  if (hasJ('manga')) H.peek = pick(rHand);
  if (hasJ('ojodiablo')) H.seeAll = true;
  H.blind = hasJ('ciegas') && S.mano === 'p';
}
function playCard(who, c) {
  const hand = who === 'p' ? H.pHand : H.rHand; hand.splice(hand.indexOf(c), 1);
  H.cur[who] = c; H.cur.fresh = who; if (H.trick === 0) H.playedFirst[who] = true;
  SND.card(); renderBazas(); who === 'p' ? renderHand() : renderRival();
}
async function playHand() {
  dealHand(); S.stats.hands++;
  setActions([]); renderAll(); setCuenta('', null); SND.card();
  await sleep(450);
  let leader = S.mano;
  for (let t = 0; t < 3; t++) {
    H.trick = t; H.cur = H.tricks[t]; renderBazas();
    for (const who of [leader, other(leader)]) { await turn(who); if (H.ended || S.roundOver) return; }
    const pw = powerP(H.cur.p), rw = powerR(H.cur.r);
    let r = pw > rw ? 'p' : rw > pw ? 'r' : 't';
    if (r === 't') { const pf = hasJ('pardas'), rf = manaHas('pardero'); if (hasJ('pacto') || (pf && !rf)) r = 'p'; else if (rf && !pf) r = 'r'; }
    H.cur.res = r; H.res.push(r); await sleep(350); renderBazas();
    const pc = H.cur.p;
    if (pc.enh === 'vidrio' && Math.random() < 1 / 3) { delete S.enh[ckey(pc)]; pc.enh = null; await sleep(200); renderBazas(); popAt(document.querySelector(`#bazas [data-uid="${pc.uid}"]`), '¡Se rompió el vidrio!', 'w'); await sleep(500); }
    if (r === 'p') { H.wonCards.push(pc); if (t === 0) await fireHook('primeraGanada');
      if (isMata(pc, H.muestra)) S.jokers.forEach(j => { if (j.id === 'coleccionista' && j.v < 4) j.v++; });
      if (t === 0 && hasJ('sena') && H.rHand.length) { H.peek = H.rHand.slice().sort((x, y) => powerR(y) - powerR(x))[0]; renderRival(); popAt($('rHand'), 'La Seña', 'g'); } }
    const w = handWinner(H.res, S.mano);
    if (w) { await sleep(500); await award(w, trucoPts(H.truco.level), 'hand'); return; }
    if (r !== 't') leader = r;
    await sleep(350);
  }
}

// ── flor (uruguayo): se canta cuando a cada uno le toca hablar en primera, o para contestar un envido o truco ──
const florPend = w => H.flor && H.flor[w] && !H.flor.sung[w] && !H.flor.done && H.trick === 0 && !H.playedFirst[w];
const florVals = () => ({ p: H.pFlorVal, r: valorFlor(H.rHand0, H.muestra) });
async function singFlor(w) {
  H.flor.sung[w] = true; H.envido.done = true;
  say(w, '¡Flor!'); await sleep(1000);
  const o = other(w);
  if (H.flor[o] && !H.flor.sung[o]) { H.flor.sung[o] = true; say(o, '¡Flor!'); await sleep(1000); H.flor.done = true; await florDuel(); return; }
  H.flor.done = true; await award(w, w === 'r' && manaHas('florero') ? 5 : 3, 'flor');
}
const FLOR_N = ['La mía flor', 'Con flor envido', 'Contraflor al resto'];
function aiFlorOpen() { const v = florVals().r, r = Math.random(); if (v >= 38 && r < .6) return Math.random() < .35 ? 2 : 1; if (v >= 34 && r < .4) return 1; return Math.random() < .08 ? 1 : 0; }
function aiFlorRespond(lvl, prev) {
  const v = florVals().r, r = Math.random();
  if (lvl === 0) { if (v >= 38 && r < .55) return Math.random() < .3 ? 2 : 1; if (v >= 35 && r < .3) return 1; return 0; }
  if (lvl === 1) { if (v >= 39 && r < .45) return 2; if (v < 29 && r < .05) return 2; if (v < 32 && r < .55) return 'noquiero'; return 'quiero'; }
  return v >= 36 || (v >= 32 && r < .5) ? 'quiero' : 'noquiero';
}
const faltaPts = () => Math.max(1, Math.min(PT() - S.playerPts, S.rivalTarget - S.rivalPts));
async function florDuel() {
  const mano = S.mano; let lvl, by = mano, prevLvl = -1;
  if (mano === 'p') lvl = await ask(FLOR_N.map((n, i) => btn(n, i ? 'tr' : 'ok', i)), `Los dos tienen flor. Sos mano: ¿qué cantás? · tu flor: <b class=d>${florVals().p}</b>`);
  else { await sleep(500); lvl = aiFlorOpen(); }
  say(by, '¡' + FLOR_N[lvl] + '!'); await sleep(900);
  while (true) {
    const resp = other(by); let ans;
    const opts = lvl === 0 ? [0, 1, 2] : lvl === 1 ? ['quiero', 'noquiero', 2] : ['quiero', 'noquiero'];
    const nqPts = lvl === 1 ? 3 : prevLvl === 1 ? 5 : 3; // si no quiere, el que cantó se lleva lo anterior
    if (resp === 'r') { await sleep(400); ans = aiFlorRespond(lvl, prevLvl); if (ans === 'noquiero' && S.playerPts + nqPts >= PT()) ans = 'quiero'; }
    else ans = await ask(opts.map(o => o === 'quiero' ? btn('Quiero', 'ok', 'quiero') : o === 'noquiero' ? btn('No quiero', 'no', 'noquiero') : btn(FLOR_N[o], o ? 'tr' : 'ok', o)), `El rival cantó <b style="color:#ff8ab0">${FLOR_N[lvl]}</b> · tu flor: <b class=d>${florVals().p}</b>`);
    if (lvl === 0 && ans === 0) { say(resp, '¡La mía flor!'); H.florDeferred = true; await sleep(800); return; }
    if (ans === 'quiero') { say(resp, '¡Quiero!'); await sleep(700); await resolveFlor(lvl === 1 ? 5 : faltaPts()); return; }
    if (ans === 'noquiero') { say(resp, 'No quiero'); await sleep(700); await award(by, nqPts, 'flor'); return; }
    prevLvl = lvl; lvl = ans; by = resp; say(by, '¡' + FLOR_N[lvl] + '!'); await sleep(900);
  }
}
async function resolveFlor(pts) {
  const v = florVals(), m = S.mano, o = other(m);
  say(m, `${v[m]} de flor`); await sleep(900);
  const w = v[o] > v[m] ? o : m;
  say(o, w === o ? `${v[o]} son mejores` : 'Son buenas'); await sleep(900);
  await award(w, pts, 'flor');
}
async function settleFlor() { if (!H || !H.florDeferred || S.roundOver) return; H.florDeferred = false; await sleep(400); await resolveFlor(3); }
// al final de la mano el rival muestra sus tantos (envido querido) o su flor
async function revealTantos() {
  if (!H) return;
  const flor = H.flor && H.flor.r && H.flor.sung.r;
  if (!flor && !H.envido.shown) return;
  H.reveal = flor ? `Mostró la flor: ${valorFlor(H.rHand0, H.muestra)}` : `Mostró sus tantos: ${H.rTanto}${manaHas('tantero') ? ' (con su maña)' : ''}`;
  renderRival(); await sleep(2800); H.reveal = null; renderRival();
}
async function turn(who) {
  while (!H.ended && !S.roundOver) {
    if (florPend(who)) { if (who === 'r') await sleep(450); await singFlor(who); if (S.roundOver) return; continue; }
    if (who === 'r') {
      await sleep(450);
      if (canEnvido('r')) { const k = AI.wantEnvido(H, ctx()); if (k) { await envidoCall('r', k); if (S.roundOver) return; } }
      if (canTruco('r') && !H.rTried[H.trick]) { H.rTried[H.trick] = 1; if (AI.wantTruco(H, ctx())) { await trucoCall('r', manaHas('mudo') && H.truco.level === 0 ? 2 : 1); if (H.ended || S.roundOver) return; } }
      if (H.truco.level > 0 && AI.hopeless(H) && Math.random() < .85) {
        say('r', 'Me voy al mazo'); H.ended = true; await sleep(700);
        const pts = trucoPts(H.truco.level) + (H.trick === 0 && !H.envido.done && !H.playedFirst.p ? 1 : 0);
        await award('p', pts, 'mazo'); return;
      }
      await sleep(350); playCard('r', AI.chooseCard(H)); return;
    }
    const a = await playerTurn();
    if (!a) continue;
    if (a.type === 'play') { playCard('p', a.card); return; }
    if (a.type === 'mazo') { say('p', 'Me voy al mazo'); H.ended = true; const pts = (H.truco.level ? trucoPts(H.truco.level) : 1) + (H.trick === 0 && !H.envido.done && !H.playedFirst.r ? 1 : 0); await sleep(600); await award('r', pts, 'mazo'); return; }
    if (a.type === 'truco') { await trucoCall('p', a.jump); continue; }
    if (a.type === 'ver') { H.blind = false; renderHand(); continue; }
    if (a.type === 'ciegas') { H.blind = false; H.ciegas = true; renderHand(); await trucoCall('p', 1); continue; }
    if (a.type === 'cambiazo') {
      S.cambiazo = true; const low = H.pHand.slice().sort((x, y) => powerP(x) - powerP(y))[0], nc = H.deck.shift();
      if (S.enh[ckey(nc)]) nc.enh = S.enh[ckey(nc)];
      H.pHand[H.pHand.indexOf(low)] = nc; SND.card(); renderHand(); popAt($('hand'), 'Cambiazo', 'g'); continue;
    }
    if (a.type === 'envido') { await envidoCall('p', a.kind); continue; }
  }
}
async function trucoCall(caller, jump = 1) {
  let lvl = H.truco.level + jump, by = caller;
  say(by, '¡' + TRUCO_NOMBRE[lvl] + '!'); if (by === 'p') H.truco.pCalled = true;
  await sleep(700);
  while (true) {
    const resp = other(by);
    if (florPend(resp)) { await singFlor(resp); if (S.roundOver) return; }
    const envPrimero = lvl === 1 && H.truco.level === 0 && !H.envido.done && H.trick === 0 && !H.playedFirst[resp];
    let ans;
    if (resp === 'r') {
      if (envPrimero) { const k = AI.wantEnvido(H, ctx()); if (k) { say('r', '¡El envido está primero!'); await sleep(900); await envidoCall('r', k); if (S.roundOver) return; } }
      await sleep(400); ans = AI.respondTruco(H, ctx(), lvl);
      if (ans === 'quiero' && by === 'p' && hasJ('poker') && Math.random() < 1 / 3) ans = 'noquiero'; // Cara de Póker
      if (ans === 'raise' && lvl >= 3) ans = 'quiero';
      if (ans === 'noquiero' && S.playerPts + trucoNoQuerido(lvl) >= PT()) ans = 'quiero'; // rechazar sería perder el partido
    } else {
      ans = await askTruco(lvl, envPrimero);
      if (ans.envido) { say('p', '¡El envido está primero!'); await sleep(700); await envidoCall('p', ans.envido); if (S.roundOver) return; ans = await askTruco(lvl, false); }
    }
    if (ans === 'quiero') { say(resp, '¡Quiero!'); H.truco.level = lvl; H.truco.owner = resp; H.truco.querido = true; renderRival(); await sleep(600); return; }
    if (ans === 'noquiero') {
      say(resp, 'No quiero'); H.ended = true; await sleep(700);
      await award(by, trucoNoQuerido(lvl), 'noquiero', { rejected: 'truco' }); return;
    }
    H.truco.level = lvl; H.truco.owner = resp; H.truco.querido = true; lvl++; by = resp;
    say(by, '¡' + TRUCO_NOMBRE[lvl] + '!'); if (by === 'p') H.truco.pCalled = true; renderRival(); await sleep(800);
  }
}
function askTruco(lvl, envPrimero) {
  const list = [btn('Quiero', 'ok', 'quiero')];
  if (!hasJ('sinred')) list.push(btn('No quiero', 'no', 'noquiero'));
  if (lvl < maxTruco('p')) list.push(btn('¡' + TRUCO_NOMBRE[lvl + 1] + '!', 'tr', 'raise'));
  if (envPrimero) for (const k of envKinds()) list.push(btn(tocoLbl(k), 'en', { envido: k }));
  return ask(list, `El rival ${S.mode === 'uy' ? 'gritó' : 'cantó'} <b style="color:#ff8a5a">¡${TRUCO_NOMBRE[lvl]}!</b>`);
}
async function envidoCall(caller, kind) {
  const chain = [kind]; let by = caller; H.envido.done = true; H.envido.sung = true; if (caller === 'p') H.envido.pCalled = true;
  say(by, '¡' + ENV_NOMBRE[kind] + '!'); await sleep(800);
  while (true) {
    const resp = other(by); let ans;
    if (H.flor && H.flor[resp] && !H.flor.done) { await sleep(300); await singFlor(resp); return; }
    if (resp === 'r') {
      await sleep(300); ans = AI.respondEnvido(H, ctx(), chain);
      // si decir "no quiero" te da los puntos para ganar el partido, el rival está obligado a querer
      if (ans === 'noquiero' && S.playerPts + envidoNoQuerido(chain) >= PT()) ans = 'quiero';
    }
    else {
      const list = [btn('Quiero', 'ok', 'quiero'), btn('No quiero', 'no', 'noquiero')];
      for (const r of envidoRaises(chain).filter(x => !aUno() || x === 'falta')) list.push(btn(ENV_NOMBRE[r], 'en', r));
      ans = await ask(list, `El rival ${S.mode === 'uy' ? 'tocó' : 'cantó'} <b style="color:#7ac0ff">${chain.map(c => ENV_NOMBRE[c]).join(' + ')}</b> · tu tanto: <b class=d>${H.pTanto}</b>`);
    }
    if (ans === 'quiero') { say(resp, '¡Quiero!'); await sleep(700); await resolveEnvido(chain); return; }
    if (ans === 'noquiero') { say(resp, 'No quiero'); await sleep(700); await award(by, envidoNoQuerido(chain), 'noquiero', { rejected: 'envido' }); return; }
    chain.push(ans); by = resp; say(by, '¡' + ENV_NOMBRE[ans] + '!'); await sleep(800);
  }
}
async function resolveEnvido(chain) {
  const m = S.mano, tv = { p: H.pTanto, r: H.rTanto }; H.envido.shown = true;
  say(m, String(tv[m])); await sleep(900);
  const o = other(m); const ow = tv[o] > tv[m];
  say(o, ow ? `${tv[o]} son mejores` : 'Son buenas'); await sleep(900);
  const w = ow ? o : m;
  const pts = envidoQuerido(chain, faltaPts()) * (manaHas('abuela') ? 2 : 1) * (manaHas('cura') && w === 'r' ? 2 : 1);
  const type = chain.includes('falta') ? 'falta' : chain.includes('real') ? 'real' : 'envido';
  if (w === 'p') S.stats.envidos++;
  await award(w, pts, type);
}

// ───────── puntos: lo que suma cada uno, con comodines y mañas ─────────
async function award(w, pts, type, opt = {}) {
  busy = true;
  if (S.boliche) {
    const b = S.boliche.id;
    if (b === 'envido2' && ['envido', 'real', 'falta'].includes(type)) pts *= 2;
    if (b === 'truco1' && type === 'hand' && H.truco.querido) pts += 1;
    if (b === 'faroles' && type === 'noquiero') pts += 1;
    if (b === 'flor5' && type === 'flor' && pts === 3) pts = 5;
  }
  if (w === 'r' && type === 'flor') {
    if (S.contraflor) { S.contraflor = false; pts = 0; popAt($('rivalRule'), 'Contraflor: su flor no vale', 'g'); }
    else if (hasJ('mataflor') && H.pHand0.some(isPieza)) { pts = Math.min(pts, 1); popAt($('rivalRule'), 'Mata Flor: vale 1', 'g'); }
  }
  const handLost = w === 'r' && (type === 'hand' || type === 'mazo' || (type === 'noquiero' && opt.rejected === 'truco'));
  const handWon = w === 'p' && (type === 'hand' || type === 'mazo' || (type === 'noquiero' && opt.rejected === 'truco'));
  const cantoQuerido = w === 'p' && ((type === 'hand' && H.truco.querido) || ['envido', 'real', 'falta'].includes(type) || (type === 'flor' && H.flor && H.flor.r));
  if (cantoQuerido) S.jokers.forEach(j => { if (j.id === 'payador' || (j.id === 'novato' && j.v < 4)) j.v++; });
  if (handLost) { for (const j of S.jokers) if (j.id === 'manocaliente') j.v = 0; }
  if (handWon) await fireHook('manoGanada');
  if (w === 'r') await scoreRival(pts, type, opt); else await scorePlayer(pts, type, opt);
  busy = false;
}
async function scoreRival(pts, type, opt) {
  let total = pts; const name = type === 'hand' ? EV_NOMBRE[HAND_EVS[H.truco.level]] : EV_NOMBRE[type] || 'Punto';
  if (ENV_EVS.includes(type) && hasJ('cantor')) { total = Math.max(0, total - 1); popAt($('cuenta'), 'El Cantor −1', 'g'); }
  setCuenta(`Rival · ${name}`, total, true); await sleep(450);
  const manaPop = (n, why) => { total += n; setCuenta(`Rival · ${name}`, total, true); popAt($('rivalRule'), `${why} +${n}`, 'm'); };
  if (type === 'hand' && H.truco.querido && manaHas('griton')) { manaPop(1, 'Gritón'); await sleep(450); }
  if (type === 'noquiero' && opt.rejected === 'truco' && manaHas('cuentero')) { manaPop(1, 'El Cuentero'); await sleep(450); }
  if (type === 'noquiero' && opt.rejected && manaHas('comisario')) { manaPop(1, 'El Comisario'); await sleep(450); }
  if (type === 'noquiero' && opt.rejected && manaHas('cobrador')) { manaPop(1, 'Cobrador'); await sleep(450); }
  if (type === 'hand' && H.truco.querido) {
    const tiles = document.querySelectorAll('#jokers .tile');
    S.jokers.forEach((j, i) => { if (activeJ(i) && effDef(i) && effDef(i).id === 'timbero') { total += 1; popAt(tiles[i], 'Rival +1', 'm'); } });
    setCuenta(`Rival · ${name}`, total, true);
  }
  if (hasJ('apostador')) { const l = Math.min(S.money, total); if (l) { S.money -= l; popAt($('money'), `−$${l}`, 'm'); } }
  S.rivalPts += total; renderSide(); popAt($('rFos'), `+${total}`, 'm'); tone(200, .2, 'square', .05);
  if (S.rivalPts >= S.rivalTarget) S.roundOver = 'lose';
  await sleep(700); setCuenta('', null);
}
async function scorePlayer(pts, type, opt) {
  let evType = type, cat = 'noquiero';
  if (type === 'hand') { evType = HAND_EVS[H.truco.level]; cat = 'hand'; if (H.truco.level > 0) S.stats.trucos++; }
  else if (ENV_EVS.includes(type)) cat = 'envido';
  else if (type === 'flor') cat = 'flor';
  else if (type === 'mazo') cat = 'mazo';
  // las cartas que ganaron bazas siempre cuentan, también si la mano terminó con un "no quiero" al truco
  const cards = cat === 'hand' || cat === 'mazo' || (cat === 'noquiero' && H.ended) ? H.wonCards.slice() : [];
  const ev = { type: evType, cat, pts, cards, hand: H.pHand0, isMano: S.mano === 'p', tanto: H.pTanto, pardas: H.res.filter(x => x === 't').length,
    level: H.truco.level, calledByMe: H.truco.pCalled, muestra: H.muestra, rejected: opt.rejected, rivalNear: S.rivalTarget - S.rivalPts <= 3, total: pts,
    handWon: cat === 'hand' || cat === 'mazo' || opt.rejected === 'truco', res3: H.res[2], res: H.res.slice(), ciegas: !!H.ciegas }; // un "no quiero" al truco es mano ganada
  let total = pts; const name = EV_NOMBRE[evType];
  const show = () => { ev.total = total; setCuenta(name, total); };
  show(); SND.score(); await sleep(550);
  // coplas
  for (const cp of COPLAS) if (S.coplas[cp.id] && cp.match(ev)) { total += S.coplas[cp.id]; show(); popAt($('cuenta'), `${cp.name} +${S.coplas[cp.id]}`, 'g'); SND.chip(); await sleep(450); }
  // mejoras de las cartas que ganaron bazas
  for (const c of cards) {
    const el = document.querySelector(`#bazas [data-uid="${c.uid}"]`);
    if (c.enh === 'marcada') { total += 1; show(); popAt(el, '+1', 'g'); SND.chip(); await sleep(380); }
    if (c.enh === 'dorada') { S.money += 1; renderSide(); popAt(el, '+$1', 'd'); SND.cash(); await sleep(380); }
  }
  // comodines, de izquierda a derecha
  const tiles = document.querySelectorAll('#jokers .tile'); let k = 0;
  for (let i = 0; i < S.jokers.length; i++) {
    if (!activeJ(i)) continue;
    const def = effDef(i), inst = def && S.jokers.find(j => j.id === def.id) || S.jokers[i];
    if (!def || !def.fn) continue;
    for (const e of def.fn(ev, inst, S) || []) {
      const t = tiles[i]; t && (t.classList.remove('jig'), void t.offsetWidth, t.classList.add('jig'));
      if (e.p) { total += e.p; popAt(t, `+${e.p}`, 'g'); SND.chip(k++); }
      if (e.x) { total = Math.round(total * e.x); popAt(t, `×${e.x}`, 'x'); SND.x(); }
      if (e.$) { S.money += e.$; renderSide(); popAt(t, `+$${e.$}`, 'd'); SND.cash(); }
      show(); await sleep(e.x ? 520 : 420);
    }
  }
  S.playerPts += total; S.stats.puntos += total; renderSide(); popAt($('pFos'), `+${total}`, 'g'); SND.cash();
  if (S.playerPts >= PT()) S.roundOver = 'win';
  await sleep(700); setCuenta('', null);
}
async function fireHook(name) {
  const tiles = document.querySelectorAll('#jokers .tile');
  for (let i = 0; i < S.jokers.length; i++) {
    if (!activeJ(i)) continue;
    const def = effDef(i); if (!def) continue;
    if (name === 'manoGanada' && def.id === 'manocaliente') { const inst = S.jokers.find(j => j.id === 'manocaliente'); if (S.jokers[i].id === 'manocaliente') inst.v++; continue; }
    if (!def.on || !def.on[name]) continue;
    const r = def.on[name](S.jokers[i]);
    if (r && r.$) { S.money += r.$; popAt(tiles[i], '+$' + r.$, 'd'); SND.cash(); renderSide(); }
    tiles[i] && (tiles[i].classList.remove('jig'), void tiles[i].offsetWidth, tiles[i].classList.add('jig'));
    await sleep(380);
  }
}

// ───────── partido contra un rival ─────────
async function playRound() {
  const r = R();
  S.mana = r.mana; S.manas = r.manas; S.rivalTarget = r.target; S.playerPts = 0; S.roundOver = null;
  S.rivalPts = (manaHas('ventaja') ? 2 : 0) + (manaHas('patron') ? 4 : 0) + (manaHas('abuela') ? 2 : 0) + (manaHas('mandinga') ? 3 : 0) + (hasJ('fiado') ? 3 : 0); S.contraflor = false; S.cambiazo = false; S.dobleNada = false;
  S.playerPts = hasJ('pacto') ? 3 : 0;
  for (const j of S.jokers) if (j.id === 'manocaliente') j.v = 0;
  if (manaHas('mandinga')) { await mandingaIntro(); document.body.classList.add('mandinga'); requestAnimationFrame(alignMg); }
  S.mano = manaHas('tahur') ? 'r' : Math.random() < .5 ? 'p' : 'r';
  AI.newRival(r.tier || 0, { bluff: manaHas('cuentero') ? 2 : 1 });
  inGame = true; H = null; renderAll(); setCuenta('', null);
  while (!S.roundOver) {
    await playHand();
    await settleFlor();
    await revealTantos();
    AI.observe(H);
    if (S.roundOver) break;
    await sleep(600);
    S.mano = manaHas('tahur') ? 'r' : other(S.mano);
  }
  inGame = false; setActions([]); document.body.classList.remove('mandinga');
  return S.roundOver;
}
async function showStarter() {
  const box = $('startItems'); box.innerHTML = '';
  const pool = shuffled(COMODINES.filter(c => c.rar === 1 && (!c.mode || c.mode === S.mode))).slice(0, 3);
  show('startOv');
  await new Promise(res => {
    for (const def of pool) box.appendChild(shopItem('j', def.id, null, jokerDesc(def), () => { S.jokers.push({ id: def.id, v: 0 }); SND.win(); res(); }));
  });
  hide('startOv'); renderRack();
}
async function runLoop() {
  await showStarter();
  while (true) {
    await showMesa();
    const res = await playRound();
    if (res === 'lose') { SND.lose(); await sleep(900); return showOver(false); }
    SND.win(); await sleep(700);
    await showWin();
    S.idx++;
    if (S.idx > 2) { S.mesa++; S.idx = 0; if (S.mesa > MESAS) return showVictory(); genMesa(); }
    await showShop();
  }
}

// ───────── pantallas ─────────
const show = id => $(id).classList.add('show'), hide = id => $(id).classList.remove('show');
function once(el) { return new Promise(r => { el.onclick = () => { audio(); r(); }; }); }
async function showMesa() {
  $('mesaTitle').textContent = S.mesa === MESAS ? `Mesa ${S.mesa} · la última` : `Mesa ${S.mesa}`;
  $('mesaSub').textContent = `Ganá el partido: vos jugás a ${PT()}, ellos a ${RIVAL_TARGET(S.mode, S.mesa)}. Tu meta sube y la de ellos baja en cada mesa.` + (S.boliche ? ` Esta mesa: ${S.boliche.name} (${S.boliche.desc.toLowerCase()})` : '');
  const row = $('mesaRow'); row.innerHTML = '';
  S.rivals.forEach((rv, i) => {
    const d = document.createElement('div'); d.className = 'rv' + (i === S.idx ? ' cur' : i < S.idx ? ' done' : '');
    d.innerHTML = `<div class="por">${ART.portrait(rv.name, rv.boss)}</div><div class="k">${rv.label.toUpperCase()}</div><h3 class="slab">${rv.name}</h3>
      <div class="lbl">Juega a</div><div class="mt">${rv.target}</div><div class="rule">${manasHTML(rv.manas)}</div><div class="lbl">Premio: <b class=d>$${rv.pay}</b></div>`;
    row.appendChild(d);
  });
  S.mana = null; S.manas = null; S.playerPts = 0; S.rivalPts = 0; renderSide(); renderRack();
  show('mesaOv'); await once($('btnFight')); hide('mesaOv');
}
async function showWin() {
  const r = R();
  const left = Math.floor(Math.max(0, S.rivalTarget - S.rivalPts) / 2), interest = Math.min(5, Math.floor(S.money / 5)), tac = manaHas('tacano') ? 2 : 0;
  const mate = 2 * S.jokers.filter(j => j.id === 'matecocido').length, dn = S.dobleNada ? (S.rivalPts <= S.rivalTarget / 2 ? 10 : -5) : 0, extra = Math.floor(Math.max(0, S.playerPts - PT()) / 3);
  const tot = Math.max(0, r.pay + left + interest - tac + mate + extra + dn);
  $('winTitle').textContent = r.boss ? `¡Le ganaste a ${r.name}!` : '¡Ganaste el partido!';
  $('winSum').innerHTML = `<span>Premio por ${r.label.toLowerCase()}</span><b>$${r.pay}</b><span>Puntos que le faltaron al rival (1 cada 2)</span><b>$${left}</b>
    <span>Interés (1 cada $5, máx 5)</span><b>$${interest}</b>${tac ? `<span>Tacaño</span><b>−$${tac}</b>` : ''}${mate ? `<span>Mate Cocido</span><b>$${mate}</b>` : ''}${extra ? `<span>Puntos de más (1 cada 3)</span><b>$${extra}</b>` : ''}${dn ? `<span>Doble o Nada</span><b>${dn > 0 ? '$' + dn : '−$' + (-dn)}</b>` : ''}<span style="border-top:1px solid #5a4a3a;padding-top:6px">Total</span><b style="border-top:1px solid #5a4a3a;padding-top:6px">$${tot}</b>`;
  show('winOv'); await once($('btnCash')); hide('winOv');
  S.money += tot; SND.cash(); renderSide();
}
// tienda
let shop = null;
function rollJokers(n) {
  if (window.__forceJ) { const f = window.__forceJ; window.__forceJ = null; return f; }
  const owned = new Set(S.jokers.map(j => j.id)); const pool = COMODINES.filter(c => !owned.has(c.id) && (!c.mode || c.mode === S.mode));
  const out = [];
  for (let i = 0; i < n && pool.length; i++) {
    const r = Math.random(), legend = S.mesa >= LEGEND_MESA, rar = r < .58 ? 1 : r < .84 ? 2 : r < .92 || !legend ? 3 : 4;
    let cand = pool.filter(c => c.rar === rar); if (!cand.length) cand = pool;
    const c = pick(cand); out.push(c.id); pool.splice(pool.indexOf(c), 1);
  }
  return out;
}
const coplaPool = () => COPLAS.filter(c => !c.mode || c.mode === S.mode).map(c => c.id);
function rollItems(n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(Math.random() < .55 ? { kind: 'c', id: pick(CABALAS.filter(c => !c.mode || c.mode === S.mode)).id, cost: 3 } : { kind: 'k', id: pick(coplaPool()) });
  return out;
}
const SOBRES = [
  { id: 'pj', name: 'Sobre de Comodines', cost: 6, icon: 'star', n: 2, kind: 'j', desc: 'Elegí 1 de 2 comodines' },
  { id: 'pc', name: 'Sobre de Cábalas', cost: 4, icon: 'clover', n: 3, kind: 'c', desc: 'Elegí 1 de 3 cábalas' },
  { id: 'pk', name: 'Sobre de Coplas', cost: 9, icon: 'guitar', n: 3, kind: 'k', desc: 'Elegí 1 de 3 coplas' },
];
function shopItem(kind, id, price, desc, onBuy, disabledReason, label) {
  const it = document.createElement('div'); it.className = 'item';
  if (price != null) it.insertAdjacentHTML('beforeend', `<div class="price">$${price}</div>`);
  it.appendChild(tileEl(kind, id));
  it.insertAdjacentHTML('beforeend', `<div class="d">${desc}</div>`);
  const b = document.createElement('button'); b.className = 'buy';
  b.textContent = disabledReason || label || (price != null ? 'Comprar' : 'Elegir');
  b.disabled = !!disabledReason || (price != null && S.money < price);
  b.onclick = e => { e.stopPropagation(); onBuy(b); };
  it.appendChild(b); return it;
}
// cada copla que juntás encarece la siguiente: $4, $6, $8…
const coplaCost = () => 6 + 3 * (S.coplasBought || 0);
const SILLA_COST = { 3: 8, 4: 12 };
const rerollPrice = () => Math.max(1, S.rerollCost - (hasJ('barajador') ? 1 : 0));
function giveCopla(id, el) { S.coplas[id] = (S.coplas[id] || 0) + 1; S.coplasBought = (S.coplasBought || 0) + 1; popAt(el, `¡${COPLA[id].name}: +${S.coplas[id]}!`, 'g'); }
function coplaDesc(id) { return `${COPLA[id].desc} <i>(Tenés +${S.coplas[id] || 0}.)</i>`; }
function renderShop() {
  const rrc = rerollPrice(); $('rrCost').textContent = S.freeReroll ? 'gratis' : '$' + rrc; $('btnReroll').disabled = !S.freeReroll && S.money < rrc;
  const J = $('shopJ'); J.innerHTML = '';
  shop.j.forEach((id, i) => {
    if (!id) { const s = document.createElement('div'); s.className = 'item sold'; J.appendChild(s); return; }
    const def = COMODIN[id];
    J.appendChild(shopItem('j', id, def.cost, jokerDesc(def), async b => {
      const slot = await placeJoker(id); if (slot < 0) return;
      S.money -= def.cost; shop.j[i] = null; SND.cash(); popAt(b, '¡Tuyo!', 'g'); refreshShop();
    }, null, S.jokers.length >= S.slots ? 'Reemplazar' : null));
  });
  const C = $('shopC'); C.innerHTML = '';
  shop.c.forEach((o, i) => {
    if (!o) { const s = document.createElement('div'); s.className = 'item sold'; C.appendChild(s); return; }
    const isC = o.kind === 'c';
    const cost = isC ? o.cost : coplaCost();
    C.appendChild(shopItem(isC ? 'c' : 'k', o.id, cost, isC ? CABALA[o.id].desc : coplaDesc(o.id), b => {
      S.money -= cost; shop.c[i] = null; SND.cash();
      if (isC) S.cabalas.push(o.id); else giveCopla(o.id, b);
      refreshShop();
    }, isC && S.cabalas.length >= 2 ? 'Sin lugar' : null));
  });
  if (S.slots < 5) { // silla: un lugar más para comodines
    const cost = SILLA_COST[S.slots], it = document.createElement('div'); it.className = 'item';
    it.innerHTML = `<div class="price">$${cost}</div><div class="tile silla">${ART.icon('chair')}<div class="tn">Silla</div></div><div class="d">Un lugar más para comodines (${S.slots + 1}/5).</div>`;
    const b = document.createElement('button'); b.className = 'buy'; b.textContent = 'Comprar'; b.disabled = S.money < cost;
    b.onclick = e => { e.stopPropagation(); if (S.money < cost) return; S.money -= cost; S.slots++; SND.cash(); popAt(b, '¡Silla nueva!', 'g'); refreshShop(); };
    it.appendChild(b); C.appendChild(it);
  }
  const P = $('shopP'); P.innerHTML = '';
  shop.p.forEach((pid, i) => {
    const it = document.createElement('div'); it.className = 'item' + (pid ? '' : ' sold');
    if (!pid) { P.appendChild(it); return; }
    const sb = SOBRES.find(x => x.id === pid);
    it.innerHTML = `<div class="price">$${sb.cost}</div><div class="pack ${sb.id}">${ART.icon(sb.icon)}<div class="pn">${sb.name}</div></div><div class="d">${sb.desc}</div>`;
    const b = document.createElement('button'); b.className = 'buy'; b.textContent = 'Abrir'; b.disabled = S.money < sb.cost;
    b.onclick = () => { S.money -= sb.cost; shop.p[i] = null; SND.cash(); refreshShop(); openPack(sb); };
    it.appendChild(b); P.appendChild(it);
  });
  const lv = Object.entries(S.coplas).filter(([, v]) => v).map(([k, v]) => `${COPLA[k].name} +${v}`); $('coplaLv').textContent = lv.length ? lv.join(' · ') : 'ninguna todavía';
  const r = R();
  $('nextPrev').innerHTML = `<div class="lbl">Próximo rival</div><div class="por">${ART.portrait(r.name, r.boss)}</div><b>${r.name}</b><div class="lbl">Juega a ${r.target}</div><div class="lbl" style="color:#ffb0b0">${r.manas.map(m => m.name).join(' · ')}</div>`;
}
function refreshShop() { renderShop(); renderRack(); renderSide(); }
function openPack(sb) {
  const box = $('packItems'); box.innerHTML = ''; $('packTitle').textContent = sb.name;
  const close = () => { $('packOpen').classList.remove('on'); box.innerHTML = ''; refreshShop(); };
  let choices = [];
  if (sb.kind === 'j') choices = rollJokers(sb.n).map(id => ({ kind: 'j', id }));
  else if (sb.kind === 'c') choices = shuffled(CABALAS.filter(c => !c.mode || c.mode === S.mode)).slice(0, sb.n).map(c => ({ kind: 'c', id: c.id }));
  else choices = shuffled(coplaPool()).slice(0, sb.n).map(id => ({ kind: 'k', id }));
  for (const o of choices) {
    let desc, full = null, take;
    if (o.kind === 'j') { desc = jokerDesc(COMODIN[o.id]); take = async () => placeJoker(o.id); }
    else if (o.kind === 'c') { desc = CABALA[o.id].desc; full = S.cabalas.length >= 2 ? 'Sin lugar' : null; take = () => S.cabalas.push(o.id); }
    else { desc = coplaDesc(o.id); take = b => giveCopla(o.id, b); }
    box.appendChild(shopItem(o.kind, o.id, null, desc, async b => { if (o.kind === 'j' && S.jokers.length >= S.slots) $('packOpen').classList.remove('on'); const ok = await take(b); if (ok === -1) { $('packOpen').classList.add('on'); return; } SND.win(); setTimeout(close, 350); }, full));
  }
  $('packSkip').onclick = close;
  $('packOpen').classList.add('on'); SND.card();
}
async function showShop() {
  S.rerollCost = 4; shop = { j: rollJokers(2), c: rollItems(2), p: shuffled(SOBRES.map(s => s.id)).slice(0, 2) };
  H = null; S.mana = null; S.manas = null; S.playerPts = 0; S.rivalPts = 0; renderAll(); $('table').classList.add('shopping'); renderShop();
  S.freeReroll = hasJ('barajador');
  renderShop();
  $('btnReroll').onclick = () => { if (S.freeReroll) { S.freeReroll = false; } else { const c = rerollPrice(); if (S.money < c) return; S.money -= c; S.rerollCost++; } shop.j = rollJokers(2); shop.c = rollItems(2); SND.card(); refreshShop(); };
  await once($('btnNext'));
  $('packOpen').classList.remove('on'); $('table').classList.remove('shopping'); selJoker = -1; $('sellBar').style.display = 'none';
}
// ── Mandinga: entrada y victoria ──
function drone(sec = 3) {
  if (!AC || !MG) return; const t = AC.currentTime;
  for (const [f, v] of [[55, .12], [82.4, .07], [110.5, .04]]) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = f;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .8); g.gain.linearRampToValueAtTime(0, t + sec);
    o.connect(lp); lp.connect(g); g.connect(MG); o.start(t); o.stop(t + sec + .1);
  }
}
async function mandingaIntro() {
  for (const f of ['mandinga_mesa.jpg', 'mandinga_mesa_v.jpg']) new Image().src = 'img/' + f;
  $('mgPor').innerHTML = ART.portrait('Mandinga', true);
  $('mgRule').innerHTML = manasHTML(S.manas);
  show('mandingaOv'); drone(4);
  await once($('btnMg')); hide('mandingaOv');
}
function showVictory() {
  let best = 0; try { localStorage.setItem('balatruco_best_' + S.mode, MESAS + 1); } catch (e) {}
  const fx = $('vicFx'); fx.innerHTML = '';
  const suits = ['espada', 'basto', 'oro', 'copa'];
  for (let i = 0; i < 28; i++) {
    const d = document.createElement('div'); d.className = 'vfloat';
    d.innerHTML = ART.icon(suits[i % 4]);
    d.style.left = (Math.random() * 100) + '%'; d.style.animationDelay = (Math.random() * 4) + 's'; d.style.animationDuration = (5 + Math.random() * 4) + 's';
    d.style.width = d.style.height = (26 + Math.random() * 30) + 'px'; fx.appendChild(d);
  }
  $('vicStats').innerHTML = `<span>Manos jugadas</span><b>${S.stats.hands}</b><span>Trucos ganados</span><b>${S.stats.trucos}</b><span>Envidos ganados</span><b>${S.stats.envidos}</b><span>Puntos hechos</span><b>${S.stats.puntos}</b>`;
  $('vicJokers').innerHTML = ''; S.jokers.forEach(j => $('vicJokers').appendChild(tileEl('j', j.id, j)));
  show('victoryOv');
  [392, 523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, .35, 'triangle', .12, i * .12));
  setTimeout(() => [523, 659, 784, 1046].forEach(f => tone(f, 1.4, 'sine', .06)), 900);
}
$('vicAgain').onclick = () => { hide('victoryOv'); start(S.mode); };
$('vicMenu').onclick = () => { hide('victoryOv'); show('menu'); document.body.classList.remove('uy'); };
function showOver(victory) {
  let best = 0; try { best = +localStorage.getItem('balatruco_best_' + S.mode) || 0; const reach = victory ? MESAS + 1 : S.mesa; if (reach > best) localStorage.setItem('balatruco_best_' + S.mode, reach); best = Math.max(best, reach); } catch (e) {}
  $('overTitle').textContent = victory ? '¡Le ganaste a Mandinga!' : `${R().name} te ganó el partido`;
  $('overSub').textContent = victory ? 'Te sentaste con el Diablo y le ganaste al truco.' : `Llegó a ${S.rivalTarget} antes que vos a ${PT()}.`;
  $('overSum').innerHTML = `<span>Mesa alcanzada</span><b>${Math.min(S.mesa, MESAS)} / ${MESAS}</b><span>Manos jugadas</span><b>${S.stats.hands}</b>
    <span>Trucos ganados</span><b>${S.stats.trucos}</b><span>Envidos ganados</span><b>${S.stats.envidos}</b><span>Puntos hechos</span><b>${S.stats.puntos}</b>`;
  show('overOv');
}
$('btnAgain').onclick = () => { hide('overOv'); start(S.mode); };
$('btnMenu').onclick = () => { hide('overOv'); show('menu'); document.body.classList.remove('uy'); };
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.ov').classList.remove('show'));
$('btnDeck').onclick = () => {
  if (!S) return; const G = $('deckGrid'); G.innerHTML = '';
  const order = { espada: 0, basto: 1, oro: 2, copa: 3 };
  makeDeck().map(c => (c.enh = S.enh[ckey(c)] || null, c)).sort((a, b) => order[a.p] - order[b.p] || a.n - b.n).forEach(c => G.appendChild(cardEl(c, { noPz: true })));
  show('deckOv');
};
$('btnHelp').onclick = () => {
  const uy = S && S.mode === 'uy';
  $('helpSub').innerHTML = uy ? `Con muestra: primero las <b class=d>piezas</b> (2, 4, 5, 11 y 10 del palo de la muestra; si la muestra es una pieza, el rey toma su lugar). Después, igual que el argentino.` : 'De la más alta a la más baja. Envido: dos cartas del mismo palo suman 20 + sus valores (las figuras valen 0).';
  const rows = [];
  if (uy) rows.push(['Pieza', '2 de la muestra (30)'], ['Pieza', '4 de la muestra (29)'], ['Pieza', '5 de la muestra (28)'], ['Pieza', '11 de la muestra (27)'], ['Pieza', '10 de la muestra (27)']);
  rows.push(['1º', 'As de espadas'], ['2º', 'As de bastos'], ['3º', '7 de espadas'], ['4º', '7 de oros'], ['5º', 'Todos los 3'], ['6º', 'Todos los 2'], ['7º', 'As de copas y de oros'],
    ['8º', 'Reyes (12)'], ['9º', 'Caballos (11)'], ['10º', 'Sotas (10)'], ['11º', '7 de copas y de bastos'], ['12º', 'Todos los 6'], ['13º', 'Todos los 5'], ['14º', 'Todos los 4']);
  $('helpGrid').innerHTML = rows.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('');
  show('helpOv');
};
addEventListener('keydown', e => {
  if (handMode === 'turn' && pending && /^Digit[1-4]$/.test(e.code)) { const c = H.pHand[+e.code.slice(-1) - 1]; if (c) { const r = pending; pending = null; r({ type: 'play', card: c }); } }
});

// mesa de Mandinga: centra el render y las cartas del Diablo sobre las bazas
function alignMg() {
  if (!document.body.classList.contains('mandinga')) return;
  const t = $('table'), bz = $('bazas');
  const ox = Math.round(bz.offsetLeft + bz.offsetWidth / 2 - t.clientWidth / 2);
  t.style.setProperty('--mgOx', ox + 'px');
}
addEventListener('resize', () => setTimeout(alignMg, 50));
function resetUI() {
  RUN++; pending = null; targeting = null; busy = false; inGame = false; handMode = 'locked'; H = null;
  ['mesaOv', 'winOv', 'overOv', 'startOv', 'deckOv', 'helpOv', 'cfgOv', 'mandingaOv', 'victoryOv'].forEach(hide); document.body.classList.remove('mandinga');
  $('table').classList.remove('shopping'); $('packOpen').classList.remove('on'); $('sellBar').style.display = 'none';
  setActions([]); setCuenta('', null); ['bubble', 'pBubble', 'revealLbl'].forEach(id => $(id).classList.remove('on'));
}
function start(mode) { resetUI(); audio(); hide('menu'); newRun(mode); renderAll(); runLoop().catch(e => { if (e !== ABORT) throw e; }); }
// ───────── ajustes ─────────
function renderCfg() {
  $('cfgSound').checked = PREF.sound; $('cfgVol').value = PREF.vol; $('cfgVolLbl').textContent = PREF.vol + '%';
  $('cfgNormal').classList.toggle('on', !PREF.fast); $('cfgFast').classList.toggle('on', PREF.fast);
  $('cfgRestart').style.display = S ? '' : 'none'; $('cfgMenu').style.display = S ? '' : 'none'; $('cfgConfirm').style.display = 'none';
}
$('btnCfg').onclick = e => { e.stopPropagation(); renderCfg(); show('cfgOv'); };
$('cfgSound').onchange = e => { PREF.sound = e.target.checked; savePref(); audio(); setVol(); };
$('cfgVol').oninput = e => { PREF.vol = +e.target.value; $('cfgVolLbl').textContent = PREF.vol + '%'; savePref(); audio(); setVol(); };
$('cfgNormal').onclick = () => { PREF.fast = false; SPEED = 1; savePref(); renderCfg(); };
$('cfgFast').onclick = () => { PREF.fast = true; SPEED = .55; savePref(); renderCfg(); };
$('cfgRestart').onclick = () => { $('cfgConfirm').style.display = ''; };
$('cfgNo').onclick = () => { $('cfgConfirm').style.display = 'none'; };
$('cfgYes').onclick = () => { start(S.mode); };
$('cfgMenu').onclick = () => { resetUI(); S = null; document.body.classList.remove('uy'); show('menu'); };
addEventListener('keydown', e => { if (e.code === 'Escape') { if ($('cfgOv').classList.contains('show')) hide('cfgOv'); else { renderCfg(); show('cfgOv'); } } });
$('playAR').onclick = () => start('ar');
$('playUY').onclick = () => start('uy');
[['espada', 1], ['basto', 1], ['espada', 7], ['oro', 7], ['copa', 3]].forEach(([p, n], i) => {
  const d = document.createElement('div'); d.className = 'card'; d.innerHTML = ART.card({ p, n }); d.style.transform = `rotate(${(i - 2) * 12}deg) translateY(${Math.abs(i - 2) * 8}px)`; $('menuFan').appendChild(d);
});
window.__M = { get S() { return S; }, get H() { return H; }, jump: (m, i) => { S.mesa = m; S.idx = i; genMesa(); }, victory: () => showVictory(), start, setSpeed: v => SPEED = v, renderAll: () => renderAll(), shop: () => showShop(), award };
})();
