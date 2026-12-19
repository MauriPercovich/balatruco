/* Contenido del roguelike: comodines, mañas de los rivales, cábalas, coplas */
'use strict';
// v3: vos jugás a cada vez más (como las ciegas de Balatro) y el rival siempre a lo mismo
const PLAYER_TARGET_MESA = [0, 15, 15, 16, 17, 18, 19, 20, 22]; // nunca menos que el rival
const PLAYER_TARGET = 15; // compat
const MESAS = 8;
// el rival juega a cada vez menos; vos nunca a menos que él
const RIVAL_T = { ar: [0, 15, 14, 13, 12, 11, 10, 9, 8], uy: [0, 15, 14, 13, 12, 11, 10, 9, 8] };
const RIVAL_TARGET = (mode, mesa) => RIVAL_T[mode === 'uy' ? 'uy' : 'ar'][mesa];
// escalones de dificultad: 0 = mesas 1-3, 1 = mesas 4-6, 2 = mesas 7-8
const tierOf = mesa => mesa <= 3 ? 0 : mesa <= 6 ? 1 : 2;
const LEGEND_MESA = 5;
const TIPO_RIVAL = [
  { key: 'chico', label: 'Rival chico', pay: 3 },
  { key: 'grande', label: 'Rival grande', pay: 4 },
  { key: 'jefe', label: 'Jefe de mesa', pay: 5 },
];
const EV_NOMBRE = { mano: 'Mano', truco: 'Truco', retruco: 'Retruco', vale4: 'Vale Cuatro', vale6: 'Vale Seis', vale8: 'Vale Ocho', envido: 'Envido', real: 'Real Envido', falta: 'Falta Envido', flor: 'Flor', noquiero: 'No quiero', mazo: 'Al mazo' };
const HAND_EVS = ['mano', 'truco', 'retruco', 'vale4', 'vale6', 'vale8'];
const TRUCO_EVS = ['truco', 'retruco', 'vale4', 'vale6', 'vale8'], ENV_EVS = ['envido', 'real', 'falta'];

// ── Comodines ──
// passive: rompe una regla (se consulta en el motor). fn(ev, inst, S) → efectos sobre TUS puntos:
//   {p:+n} suma puntos · {x:n} multiplica · {$:n} plata · {rival:+n} le suma al rival
const COMODINES = [
  // rompen reglas
  { id: 'cuatrobravo', name: 'Cuatro Bravo', rar: 2, cost: 8, icon: 'four4', passive: true, desc: 'Tus <b>4</b> le ganan a los anchos.' },
  { id: 'reyes', name: 'Corte de Reyes', rar: 2, cost: 7, icon: 'crown', passive: true, desc: 'Tus <b>figuras</b> (10, 11 y 12) le ganan a los 3.' },
  { id: 'sietebravo', name: 'Siete Bravo', rar: 1, cost: 4, icon: 'seven', passive: true, desc: 'Tus 7 de copas y de bastos valen como el <b>7 de oros</b>.' },
  { id: 'pardas', name: 'Pardas a Favor', rar: 2, cost: 6, icon: 'eq', passive: true, desc: 'Las <b>pardas</b> las ganás vos.' },
  { id: 'envidoeterno', name: 'Envido Eterno', rar: 2, cost: 4, icon: 'eye', passive: true, desc: 'Podés tocar <b>envido en cualquier baza</b>, antes de tirar tu carta.', descAR: 'Podés cantar <b>envido en cualquier baza</b>, antes de tirar tu carta.' },
  { id: 'retrucador', name: 'Retrucador', rar: 1, cost: 5, icon: 'bubble', passive: true, desc: 'Podés gritar <b>retruco de entrada</b> (vale 3).', descAR: 'Podés cantar <b>retruco de entrada</b> (vale 3).' },
  { id: 'mangalarga', name: 'Manga Larga', rar: 3, auraUY: true, cost: 11, icon: 'sleeve', passive: true, desc: 'Recibís <b>4 cartas</b> y jugás 3. Tu envido cuenta las 4.' },
  { id: 'doblemuestra', name: 'Doble Muestra', rar: 3, cost: 10, icon: 'muestra', passive: true, mode: 'uy', desc: 'Sale una <b>segunda muestra</b>: tus cartas son pieza en cualquiera de los dos palos.' },
  { id: 'imitador', name: 'El Imitador', rar: 3, cost: 7, icon: 'mask', passive: true, desc: '<b>Copia</b> al comodín que tenga a su derecha.' },
  { id: 'manga', name: 'As en la Manga', rar: 2, cost: 4, icon: 'evil', passive: true, desc: 'Al empezar cada mano ves <b>una carta del rival</b>.' },
  { id: 'miron', name: 'El Mirón', rar: 1, cost: 3, icon: 'eye', passive: true, desc: 'Sabés si el rival tiene <b>buen envido</b> (27 o más).', descUY: 'Sabés si el rival tiene <b>buen envido</b> (31 o más).' },
  // más puntos
  { id: 'griton', name: 'El Gritón', rar: 1, cost: 5, icon: 'fire', desc: '<b class=g>+1</b> a cada truco querido que ganás.', fn: ev => TRUCO_EVS.includes(ev.type) ? [{ p: 1 }] : [] },
  { id: 'valeseis', name: 'Vale Seis', rar: 2, cost: 5, icon: 'six', desc: 'El <b>vale cuatro</b> que ganás vale 6, y el <b>retruco</b> que ganás vale 4.', fn: ev => ev.type === 'vale4' ? [{ p: 2 }] : ev.type === 'retruco' ? [{ p: 1 }] : [] },
  { id: 'faltero', name: 'El Faltero', rar: 2, cost: 6, icon: 'fire', desc: 'La <b>falta envido</b> que ganás vale el doble y te da <b class=d>+$2</b>.', fn: ev => ev.type === 'falta' ? [{ x: 2 }, { $: 2 }] : [] },
  { id: 'tantero', name: 'El Tantero', rar: 1, cost: 5, icon: 'n33', desc: '<b class=g>+1</b> a cada envido que ganás, también cuando te dicen "no quiero".', fn: ev => ENV_EVS.includes(ev.type) || (ev.type === 'noquiero' && ev.rejected === 'envido') ? [{ p: 1 }] : [] },
  { id: 'florista', name: 'El Florista', rar: 1, cost: 5, icon: 'flower', mode: 'uy', desc: '<b class=g>+2</b> a cada flor que ganás.', fn: ev => ev.type === 'flor' ? [{ p: 2 }] : [] },
  { id: 'callado', name: 'El Callado', rar: 1, cost: 4, icon: 'zip', desc: '<b class=g>+1</b> si ganás la mano sin que nadie cante truco.', descUY: '<b class=g>+1</b> si ganás la mano sin que nadie grite truco.', fn: ev => ev.type === 'mano' ? [{ p: 1 }] : [] },
  { id: 'achique', name: 'Achique', rar: 1, cost: 4, icon: 'up', desc: '<b class=g>+1</b> cada vez que el rival te dice "no quiero".', fn: ev => ev.type === 'noquiero' ? [{ p: 1 }] : [] },
  { id: 'remontada', name: 'Remontada', rar: 2, cost: 7, icon: 'arrow', desc: 'Tus puntos valen <b>el doble</b> si al rival le faltan 3 o menos para ganar.', fn: ev => ev.rivalNear ? [{ x: 2 }] : [] },
  // crecen o se arriesgan
  { id: 'manocaliente', name: 'Mano Caliente', rar: 2, cost: 6, icon: 'hand', scale: true, desc: '<b class=g>+1</b> por cada mano seguida que ganás. Se corta si perdés una. <i>(Ahora: +{v})</i>', fn: (ev, i) => ev.handWon && i.v > 0 ? [{ p: i.v }] : [] },
  { id: 'timbero', name: 'El Timbero', rar: 2, cost: 6, icon: 'coin', desc: 'Tus trucos queridos ganados valen <b>el doble</b>. Si perdés uno querido, el rival suma <b class=m>+1</b>.', fn: ev => TRUCO_EVS.includes(ev.type) ? [{ x: 2 }] : [] },
  { id: 'fiado', name: 'Fiado', rar: 2, cost: 5, icon: 'jar', desc: '<b class=g>+2</b> en cada mano que ganás (también si te dicen "no quiero" al truco), pero el rival arranca cada partido con <b class=m>3 puntos</b>.', fn: ev => ev.handWon ? [{ p: 2 }] : [] },
  { id: 'sinred', name: 'Sin Red', rar: 2, cost: 6, icon: 'foot', desc: '<b class=g>+1</b> en todo lo que ganás, pero no podés irte al mazo ni decir "no quiero" al truco.', fn: () => [{ p: 1 }] },
  { id: 'apostador', name: 'El Apostador', rar: 1, cost: 4, icon: 'coin', desc: '<b class=d>+$1</b> por cada punto que hacés, <b class=m>−$1</b> por cada punto del rival.', fn: ev => [{ $: ev.total }] },
  { id: 'chanta', name: 'El Chanta', rar: 1, cost: 5, icon: 'mask', desc: '<b class=g>+1</b> y <b class=d>+$3</b> cada vez que te dicen "no quiero" a un truco que cantaste sin tener ninguna mata.', descUY: '<b class=g>+1</b> y <b class=d>+$3</b> cada vez que te dicen "no quiero" a un truco que gritaste sin tener ninguna pieza ni mata.', fn: ev => ev.type === 'noquiero' && ev.rejected === 'truco' && !ev.hand.some(c => isMata(c, ev.muestra)) ? [{ p: 1 }, { $: 3 }] : [] },
  { id: 'avaro', name: 'El Avaro', rar: 1, cost: 3, icon: 'oro', desc: '<b class=d>+$1</b> por cada <b>oro</b> que gane una baza, y <b class=g>+1</b> si ganás la mano con dos oros o más.', fn: ev => { const o = ev.cards.filter(c => c.p === 'oro'); return [...o.map(c => ({ $: 1, card: c })), ...(ev.handWon && o.length >= 2 ? [{ p: 1 }] : [])]; } },
  { id: 'primera', name: 'Ganador de Primera', rar: 1, cost: 4, icon: 'one', desc: '<b class=d>+$2</b> cada vez que ganás la primera baza.', on: { primeraGanada: () => ({ $: 2 }) } },
  // baratos
  { id: 'matecocido', name: 'Mate Cocido', rar: 1, cost: 3, icon: 'mate', desc: '<b class=d>+$2</b> extra cada vez que ganás un partido.' },
  { id: 'paciente', name: 'El Paciente', rar: 1, cost: 3, icon: 'hourglass', desc: '<b class=g>+1</b> si ganás la mano llevándote la tercera baza.', fn: ev => ev.handWon && ev.res3 === 'p' ? [{ p: 1 }] : [] },
  { id: 'demano', name: 'De Mano', rar: 1, cost: 3, icon: 'hand', desc: '<b class=g>+1</b> si ganás la mano siendo mano.', fn: ev => ev.handWon && ev.isMano ? [{ p: 1 }] : [] },
  { id: 'depie', name: 'De Pie', rar: 1, cost: 3, icon: 'foot', desc: '<b class=g>+1</b> si ganás la mano siendo pie.', fn: ev => ev.handWon && !ev.isMano ? [{ p: 1 }] : [] },
  { id: 'envidochico', name: 'Envido Chico', rar: 1, cost: 3, icon: 'eye', desc: '<b class=g>+2</b> si ganás un envido con 25 o menos, y <b class=g>+1</b> cuando te dicen "no quiero" a un envido.', descUY: '<b class=g>+2</b> si ganás un envido con 29 o menos, y <b class=g>+1</b> cuando te dicen "no quiero" a un envido.', fn: ev => ENV_EVS.includes(ev.type) && ev.tanto <= (ev.muestra ? 29 : 25) ? [{ p: 2 }] : ev.type === 'noquiero' && ev.rejected === 'envido' ? [{ p: 1 }] : [] },
  { id: 'sotero', name: 'El Sotero', rar: 1, cost: 3, icon: 'n10', desc: '<b class=g>+1</b> y <b class=d>+$1</b> por cada <b>sota</b> que gana una baza.', fn: ev => ev.cards.filter(c => c.n === 10).flatMap(c => [{ p: 1, card: c }, { $: 1 }]) },
  { id: 'barajador', name: 'Barajador', rar: 1, cost: 3, icon: 'paw', passive: true, desc: 'El primer <b>cambio</b> de cada tienda es gratis y los demás cuestan <b>$1 menos</b>.' },
  { id: 'contapardas', name: 'Contapardas', rar: 1, cost: 3, icon: 'eq', desc: '<b class=g>+1</b> y <b class=d>+$1</b> por cada parda de la mano que ganás.', fn: ev => ev.handWon && ev.pardas ? [{ p: ev.pardas }, { $: ev.pardas }] : [] },
  // nuevos (v3): te piden jugar distinto
  { id: 'novato', name: 'Payador Novato', rar: 2, cost: 7, icon: 'guitar', scale: true, desc: 'Cada canto querido que ganás le suma +1 (máximo +4). Suma eso en cada canto que ganás. <i>(Ahora: +{v})</i>', fn: (ev, i) => i.v > 0 && (TRUCO_EVS.includes(ev.type) || ENV_EVS.includes(ev.type) || ev.type === 'flor') ? [{ p: Math.min(4, i.v) }] : [] },
  { id: 'remate', name: 'El Remate', rar: 1, cost: 4, icon: 'arrow', desc: '<b class=g>+2</b> a lo que ganás cuando te faltan 4 o menos para ganar el partido.', fn: (ev, i, S) => PLAYER_TARGET_MESA[S.mesa] - S.playerPts <= 4 ? [{ p: 2 }] : [] },
  { id: 'cantor', name: 'El Cantor', rar: 1, cost: 4, icon: 'n33', desc: '<b class=g>+2</b> a cada envido querido que ganás. Si lo perdés, el rival suma 1 menos.', fn: ev => ENV_EVS.includes(ev.type) ? [{ p: 2 }] : [] },
  { id: 'guapo', name: 'El Guapo', rar: 1, cost: 4, icon: 'fire', desc: '<b class=g>+3</b> a cada truco que te canta el rival, vos querés y ganás.', descUY: '<b class=g>+3</b> a cada truco que te grita el rival, vos querés y ganás.', fn: ev => TRUCO_EVS.includes(ev.type) && !ev.calledByMe ? [{ p: 3 }] : [] },
  { id: 'poker', name: 'Cara de Póker', rar: 2, cost: 6, icon: 'mask', passive: true, desc: 'Cuando cantás truco, <b>1 de cada 3</b> veces el rival se achica aunque tenga cartas.', descUY: 'Cuando gritás truco, <b>1 de cada 3</b> veces el rival se achica aunque tenga cartas.' },
  { id: 'mataflor', name: 'Mata Flor', rar: 1, cost: 4, icon: 'flower', passive: true, mode: 'uy', desc: 'Si tenés al menos una <b>pieza</b>, la flor del rival vale <b>1</b>.' },
  { id: 'mentiroso', name: 'Mentiroso de Ley', rar: 2, cost: 6, icon: 'mask', desc: '<b class=g>+4</b> y <b class=d>+$2</b> al truco querido que ganás si lo cantaste sin ninguna mata.', descUY: '<b class=g>+4</b> y <b class=d>+$2</b> al truco querido que ganás si lo gritaste sin ninguna mata ni pieza.', fn: ev => TRUCO_EVS.includes(ev.type) && ev.calledByMe && !ev.hand.some(c => isMata(c, ev.muestra)) ? [{ p: 4 }, { $: 2 }] : [] },
  { id: 'barrida', name: 'La Barrida', rar: 2, cost: 6, icon: 'fire', desc: 'Si ganás <b>las tres bazas</b>, la mano vale el triple.', fn: ev => ev.cat === 'hand' && ev.res && ev.res.length === 3 && ev.res.every(x => x === 'p') ? [{ x: 3 }] : [] },
  { id: 'pulperia', name: 'Fiado en la Pulpería', rar: 1, cost: 3, icon: 'coin', desc: '<b class=d>+$1</b> cada vez que el rival se va al mazo o te dice "no quiero".', fn: ev => ev.cat === 'mazo' || ev.type === 'noquiero' ? [{ $: 1 }] : [] },
  { id: 'ciegas', name: 'Truco a Ciegas', rar: 2, cost: 6, icon: 'eye', desc: 'Cuando sos mano, podés cantar truco <b>antes de ver tus cartas</b>. Si lo ganás querido, <b class=g>+3</b>; si te dicen "no quiero", <b class=g>+1</b>.', descUY: 'Cuando sos mano, podés gritar truco <b>antes de ver tus cartas</b>. Si lo ganás querido, <b class=g>+3</b>; si te dicen "no quiero", <b class=g>+1</b>.', fn: ev => !ev.ciegas ? [] : TRUCO_EVS.includes(ev.type) ? [{ p: 3 }] : ev.type === 'noquiero' && ev.rejected === 'truco' ? [{ p: 1 }] : [] },
  { id: 'mazocorto', name: 'Mazo Corto', rar: 2, cost: 5, icon: 'four4', passive: true, desc: 'Se juega <b>sin los 4 ni los 5</b>: las cartas del medio valen más.' },
  { id: 'sena', name: 'La Seña', rar: 1, cost: 4, icon: 'eye', passive: true, desc: 'Si ganás la <b>primera</b>, ves la mejor carta que le queda al rival.' },
  { id: 'cambiazo', name: 'El Cambiazo', rar: 2, cost: 5, icon: 'paw', passive: true, desc: 'Una vez por partido, después de la primera baza, cambiás tu carta <b>más baja</b> por la de arriba del mazo.' },
  { id: 'coleccionista', name: 'Coleccionista de Matas', rar: 2, cost: 8, icon: 'espada', scale: true, desc: 'Cada vez que una <b>mata</b> tuya gana una baza le suma +1 (máximo +4). Suma eso en cada mano que ganás. <i>(Ahora: +{v})</i>', fn: (ev, i) => ev.handWon && i.v > 0 ? [{ p: Math.min(4, i.v) }] : [] },
  // legendarios: aparecen desde la mesa 5
  { id: 'pacto', name: 'Pacto con Mandinga', rar: 4, cost: 10, icon: 'devil', desc: 'Las <b>pardas son tuyas</b> siempre, arrancás cada partido con <b class=g>3 puntos</b> y <b class=g>+1</b> a cada mano que ganás.', fn: ev => ev.handWon ? [{ p: 1 }] : [] },
  { id: 'trucoinfinito', name: 'Truco Infinito', rar: 4, cost: 10, icon: 'infinity', desc: 'El <b>truco querido</b> que ganás vale el <b>doble</b>, y <b class=g>+2</b> cuando te dicen "no quiero" a tu truco. Podés revirar aunque el último "quiero" haya sido tuyo, y subir a <b>Vale Seis</b> y <b>Vale Ocho</b>.', fn: ev => TRUCO_EVS.includes(ev.type) ? [{ x: 2 }] : ev.type === 'noquiero' && ev.rejected === 'truco' && ev.calledByMe ? [{ p: 2 }] : [] },
  { id: 'ojodiablo', name: 'Ojo del Diablo', rar: 4, cost: 10, icon: 'evil', desc: 'Ves <b>siempre</b> todas las cartas del rival, y <b class=g>+1</b> a cada mano que ganás.', fn: ev => ev.handWon ? [{ p: 1 }] : [] },
  { id: 'payador', name: 'El Payador Eterno', rar: 4, cost: 12, icon: 'guitar', scale: true, desc: 'Cada canto querido que ganás (truco, envido o flor) le suma +1 (máximo +5). Suma eso en <b>todo punto</b> que hacés. <i>(Ahora: +{v})</i>', fn: (ev, i) => i.v > 0 ? [{ p: Math.min(5, i.v) }] : [] },
  { id: 'cartabrava', name: 'Carta Brava', rar: 4, cost: 11, icon: 'espada', desc: 'El <b>as de espadas</b> te toca a vos en todas las manos, y <b class=g>+2</b> cada vez que gana una baza.', fn: ev => ev.cards.filter(c => c.n === 1 && c.p === 'espada').map(c => ({ p: 2, card: c })) },
];
const COMODIN = Object.fromEntries(COMODINES.map(c => [c.id, c]));
const RAREZA = { 1: 'Común', 2: 'Poco común', 3: 'Raro', 4: 'Legendario' };

// ── Mañas de los rivales: todos tienen una. Los jefes, más pesadas ──
const MANAS = [
  { id: 'pardero', name: 'Pardero', desc: 'Las pardas las gana él.' },
  { id: 'tantero', name: 'Tantero', desc: 'Su envido vale 2 más.' },
  { id: 'ventaja', name: 'Ventajero', desc: 'Arranca el partido con 2 puntos.' },
  { id: 'cobrador', name: 'Cobrador', desc: 'Cuando le decís "no quiero", suma 1 más.' },
  { id: 'griton', name: 'Gritón', desc: 'Su truco querido vale 1 más.', descUY: 'Su truco querido vale 1 más.' },
  { id: 'tacano', name: 'Tacaño', desc: 'Si le ganás, te paga $2 menos.' },
  { id: 'florero', name: 'Florero', mode: 'uy', desc: 'Su flor vale 5.' },
];
const JEFES = [
  { id: 'tahur', name: 'El Tahúr', desc: 'Recibe 4 cartas y se queda con las 3 mejores. Siempre es mano.' },
  { id: 'abuela', name: 'La Abuela', desc: 'Arranca con 2 puntos. En su mesa el envido vale el doble, y ella lo quiere con 27 o más.', descUY: 'Arranca con 2 puntos. En su mesa el envido vale el doble, y ella lo quiere con 31 o más.' },
  { id: 'mudo', name: 'El Mudo', desc: 'No podés cantar truco, y él canta retruco de entrada.', descUY: 'No podés gritar truco, y él grita retruco de entrada.' },
  { id: 'bruja', name: 'La Bruja', desc: 'Apaga tus <b>dos</b> comodines más caros.' },
  { id: 'cuentero', name: 'El Cuentero', desc: 'Miente el doble, y si le decís "no quiero" a su truco suma 1 más.', descUY: 'Miente el doble, y si le decís "no quiero" a su truco suma 1 más.' },
  { id: 'patron', name: 'El Patrón', desc: 'Arranca el partido con 4 puntos.' },
  { id: 'comisario', name: 'El Comisario', desc: 'No podés irte al mazo, y cada "no quiero" tuyo le da 1 punto más.' },
  { id: 'cura', name: 'El Cura', mode: 'uy', desc: 'En su mesa no hay flor (las piezas valen igual), y el envido que te gana vale el doble.' },
];
const MANDINGA = { id: 'mandinga', name: 'Mandinga', desc: 'Recibe 5 cartas y se queda con las 3 mejores, gana las pardas y arranca con 3 puntos.' };
const MANA_DESDE = { cobrador: 2 }; // Cobrador sólo desde la mesa 4 (escalón 1)
// boliches: algunas mesas tienen una regla propia que vale para los dos
const BOLICHES = [
  { id: 'envido2', name: 'Noche de envido', desc: 'El envido querido vale el doble.' },
  { id: 'truco1', name: 'Truco bravo', desc: 'El truco querido vale 1 más.' },
  { id: 'faroles', name: 'Noche de faroles', desc: 'Cada "no quiero" vale 1 más.' },
  { id: 'flor5', mode: 'uy', name: 'Peña florida', desc: 'La flor vale 5.' },
];
const RIVALES = ['El Tano', 'Doña Rosa', 'El Ruso', 'Chiche', 'El Colorado', 'Pocho', 'La Turca', 'El Flaco', 'Tito', 'Cacho', 'La Negra', 'El Vasco', 'Coco', 'Mirta', 'El Gallego', 'Beto', 'Pirucha', 'El Pelado'];

// ── Cábalas (consumibles, 2 espacios) ──
const CABALAS = [
  { id: 'herradura', name: 'Herradura', icon: 'horseshoe', target: true, desc: 'Una carta de tu mano queda <b>Dorada</b>: <b class=d>+$1</b> cada vez que gana una baza.', apply: c => { c.enh = 'dorada'; } },
  { id: 'trebol', name: 'Trébol de cuatro', icon: 'clover', target: true, desc: 'Una carta de tu mano queda <b>Marcada</b>: si gana una baza, la mano te da <b class=g>+1</b>.', apply: c => { c.enh = 'marcada'; } },
  { id: 'ojo', name: 'Ojo turco', icon: 'evil', target: true, desc: 'Una carta de tu mano queda <b>De vidrio</b>: le gana a cualquier carta, pero 1 en 3 de que se rompa el vidrio al jugarla.', apply: c => { c.enh = 'vidrio'; } },
  { id: 'sal', name: 'Sal gruesa', icon: 'salt', target: true, desc: 'Una carta de tu mano queda <b>Bendita</b>: <b>+3</b> a tu envido cuando la tenés.', apply: c => { c.enh = 'bendita'; } },
  { id: 'yerba', name: 'Mate amargo', icon: 'mate', desc: 'El rival <b>pierde 2 puntos</b>.', apply: null },
  { id: 'cinta', name: 'Cinta roja', icon: 'ribbon', desc: 'Ves todas las cartas del rival en esta mano.', apply: null },
  { id: 'vela', name: 'Vela encendida', icon: 'candle', desc: 'El rival <b>pierde 1 punto</b>.', apply: null },
  { id: 'contraflor', name: 'Contraflor', icon: 'flower', mode: 'uy', desc: 'La próxima <b>flor del rival</b> en este partido no vale nada.', apply: null },
  { id: 'doblenada', name: 'Doble o Nada', icon: 'coin', desc: 'Si ganás este partido sin que el rival pase de la mitad de su meta, cobrás <b class=d>$10</b>; si no, perdés <b class=m>$5</b>.', apply: null },
  { id: 'pata', name: 'Pata de conejo', icon: 'paw', desc: 'Cambiá tu mano por cartas nuevas (sólo antes de jugar una carta).', apply: null },
];
const CABALA = Object.fromEntries(CABALAS.map(c => [c.id, c]));
const ENH = {
  dorada: { name: 'Dorada', desc: '+$1 al ganar una baza' },
  marcada: { name: 'Marcada', desc: 'si gana una baza, la mano te da +1' },
  vidrio: { name: 'De vidrio', desc: 'le gana a cualquier carta; 1 en 3 de romperse al jugarla' },
  bendita: { name: 'Bendita', desc: '+3 a tu envido' },
};

// ── Coplas: suben para siempre lo que te da un tipo de punto ──
const COPLAS = [
  { id: 'truco', name: 'Copla del Truco', desc: '<b class=g>+1</b> a cada truco, retruco o vale cuatro querido que ganás.', match: ev => TRUCO_EVS.includes(ev.type) },
  { id: 'envido', name: 'Copla del Envido', desc: '<b class=g>+1</b> a cada envido, real envido o falta envido que ganás.', match: ev => ENV_EVS.includes(ev.type) },
  { id: 'mano', name: 'Copla de la Mano', desc: '<b class=g>+1</b> a cada mano que ganás sin truco.', match: ev => ev.type === 'mano' },
  { id: 'noquiero', name: 'Copla del No Quiero', desc: '<b class=g>+1</b> cada vez que te dicen "no quiero".', match: ev => ev.type === 'noquiero' },
  { id: 'flor', name: 'Copla de la Flor', mode: 'uy', desc: '<b class=g>+1</b> a cada flor que ganás.', match: ev => ev.type === 'flor' },
];
const COPLA = Object.fromEntries(COPLAS.map(c => [c.id, c]));
