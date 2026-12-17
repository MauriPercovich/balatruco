/* Contenido del roguelike: comodines, mañas de los rivales, cábalas, coplas */
'use strict';
// v3: vos jugás a cada vez más (como las ciegas de Balatro) y el rival siempre a lo mismo
const PLAYER_TARGET_MESA = [0, 9, 11, 13, 15, 17, 19, 21, 24];
const PLAYER_TARGET = 15; // compat
const MESAS = 8;
// el rival juega siempre a 15 (17 en el uruguayo: la flor le da más varianza)
const RIVAL_TARGET = mode => mode === 'uy' ? 17 : 15;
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
  { id: 'envidoeterno', name: 'Envido Eterno', rar: 2, cost: 6, icon: 'eye', passive: true, desc: 'Podés tocar <b>envido en cualquier baza</b>, antes de tirar tu carta.', descAR: 'Podés cantar <b>envido en cualquier baza</b>, antes de tirar tu carta.' },
  { id: 'retrucador', name: 'Retrucador', rar: 1, cost: 5, icon: 'bubble', passive: true, desc: 'Podés gritar <b>retruco de entrada</b> (vale 3).', descAR: 'Podés cantar <b>retruco de entrada</b> (vale 3).' },
  { id: 'mangalarga', name: 'Manga Larga', rar: 3, cost: 11, icon: 'sleeve', passive: true, desc: 'Recibís <b>4 cartas</b> y jugás 3. Tu envido cuenta las 4.' },
  { id: 'doblemuestra', name: 'Doble Muestra', rar: 3, cost: 10, icon: 'muestra', passive: true, mode: 'uy', desc: 'Sale una <b>segunda muestra</b>: tus cartas son pieza en cualquiera de los dos palos.' },
  { id: 'imitador', name: 'El Imitador', rar: 3, cost: 7, icon: 'mask', passive: true, desc: '<b>Copia</b> al comodín que tenga a su derecha.' },
  { id: 'manga', name: 'As en la Manga', rar: 2, cost: 4, icon: 'evil', passive: true, desc: 'Al empezar cada mano ves <b>una carta del rival</b>.' },
  { id: 'miron', name: 'El Mirón', rar: 1, cost: 3, icon: 'eye', passive: true, desc: 'Sabés si el rival tiene <b>buen envido</b> (27 o más).', descUY: 'Sabés si el rival tiene <b>buen envido</b> (31 o más).' },
  // más puntos
  { id: 'griton', name: 'El Gritón', rar: 1, cost: 5, icon: 'fire', desc: '<b class=g>+1</b> a cada truco querido que ganás.', fn: ev => TRUCO_EVS.includes(ev.type) ? [{ p: 1 }] : [] },
  { id: 'valeseis', name: 'Vale Seis', rar: 2, cost: 6, icon: 'six', desc: 'El <b>vale cuatro</b> que ganás vale 6.', fn: ev => ev.type === 'vale4' ? [{ p: 2 }] : [] },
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
  { id: 'chanta', name: 'El Chanta', rar: 1, cost: 5, icon: 'mask', desc: '<b class=d>+$3</b> cada vez que te dicen "no quiero" a un truco que cantaste sin tener ninguna mata.', descUY: '<b class=d>+$3</b> cada vez que te dicen "no quiero" a un truco que gritaste sin tener ninguna pieza ni mata.', fn: ev => ev.type === 'noquiero' && ev.rejected === 'truco' && !ev.hand.some(c => isMata(c, ev.muestra)) ? [{ $: 3 }] : [] },
  { id: 'avaro', name: 'El Avaro', rar: 1, cost: 4, icon: 'oro', desc: '<b class=d>+$1</b> por cada <b>oro</b> que gane una baza.', fn: ev => ev.cards.filter(c => c.p === 'oro').map(c => ({ $: 1, card: c })) },
  { id: 'primera', name: 'Ganador de Primera', rar: 1, cost: 4, icon: 'one', desc: '<b class=d>+$2</b> cada vez que ganás la primera baza.', on: { primeraGanada: () => ({ $: 2 }) } },
  // baratos
  { id: 'matecocido', name: 'Mate Cocido', rar: 1, cost: 3, icon: 'mate', desc: '<b class=d>+$1</b> extra cada vez que ganás un partido.' },
  { id: 'paciente', name: 'El Paciente', rar: 1, cost: 3, icon: 'hourglass', desc: '<b class=g>+1</b> si ganás la mano llevándote la tercera baza.', fn: ev => ev.handWon && ev.res3 === 'p' ? [{ p: 1 }] : [] },
  { id: 'demano', name: 'De Mano', rar: 1, cost: 3, icon: 'hand', desc: '<b class=g>+1</b> si ganás la mano siendo mano.', fn: ev => ev.handWon && ev.isMano ? [{ p: 1 }] : [] },
  { id: 'depie', name: 'De Pie', rar: 1, cost: 3, icon: 'foot', desc: '<b class=g>+1</b> si ganás la mano siendo pie.', fn: ev => ev.handWon && !ev.isMano ? [{ p: 1 }] : [] },
  { id: 'envidochico', name: 'Envido Chico', rar: 1, cost: 3, icon: 'eye', desc: '<b class=g>+1</b> si ganás un envido con 25 o menos.', descUY: '<b class=g>+1</b> si ganás un envido con 29 o menos.', fn: ev => ENV_EVS.includes(ev.type) && ev.tanto <= (ev.muestra ? 29 : 25) ? [{ p: 1 }] : [] },
  { id: 'sotero', name: 'El Sotero', rar: 1, cost: 2, icon: 'n10', desc: '<b class=g>+1</b> si una <b>sota</b> gana una baza.', fn: ev => ev.cards.some(c => c.n === 10) ? [{ p: 1 }] : [] },
  { id: 'barajador', name: 'Barajador', rar: 1, cost: 3, icon: 'paw', passive: true, desc: 'El primer <b>cambio</b> de cada tienda es gratis.' },
  { id: 'contapardas', name: 'Contapardas', rar: 1, cost: 2, icon: 'eq', desc: '<b class=d>+$1</b> por cada parda de la mano que ganás.', fn: ev => ev.handWon && ev.pardas ? [{ $: ev.pardas }] : [] },
  // nuevos (v3): te piden jugar distinto
  { id: 'novato', name: 'Payador Novato', rar: 2, cost: 7, icon: 'guitar', scale: true, desc: 'Cada canto querido que ganás le suma +1 (máximo +4). Suma eso en cada canto que ganás. <i>(Ahora: +{v})</i>', fn: (ev, i) => i.v > 0 && (TRUCO_EVS.includes(ev.type) || ENV_EVS.includes(ev.type) || ev.type === 'flor') ? [{ p: Math.min(4, i.v) }] : [] },
  { id: 'remate', name: 'El Remate', rar: 1, cost: 4, icon: 'arrow', desc: '<b class=g>+2</b> a lo que ganás cuando te faltan 4 o menos para ganar el partido.', fn: (ev, i, S) => PLAYER_TARGET_MESA[S.mesa] - S.playerPts <= 4 ? [{ p: 2 }] : [] },
  { id: 'cantor', name: 'El Cantor', rar: 1, cost: 4, icon: 'n33', desc: '<b class=g>+2</b> a cada envido querido que ganás. Si lo perdés, el rival suma 1 menos.', fn: ev => ENV_EVS.includes(ev.type) ? [{ p: 2 }] : [] },
  { id: 'guapo', name: 'El Guapo', rar: 1, cost: 4, icon: 'fire', desc: '<b class=g>+3</b> a cada truco que te canta el rival, vos querés y ganás.', descUY: '<b class=g>+3</b> a cada truco que te grita el rival, vos querés y ganás.', fn: ev => TRUCO_EVS.includes(ev.type) && !ev.calledByMe ? [{ p: 3 }] : [] },
  { id: 'poker', name: 'Cara de Póker', rar: 2, cost: 6, icon: 'mask', passive: true, desc: 'Cuando cantás truco, <b>1 de cada 3</b> veces el rival se achica aunque tenga cartas.', descUY: 'Cuando gritás truco, <b>1 de cada 3</b> veces el rival se achica aunque tenga cartas.' },
  { id: 'mataflor', name: 'Mata Flor', rar: 1, cost: 4, icon: 'flower', passive: true, mode: 'uy', desc: 'Si tenés al menos una <b>pieza</b>, la flor del rival vale <b>1</b>.' },
  // legendarios: aparecen desde la mesa 5
  { id: 'pacto', name: 'Pacto con Mandinga', rar: 4, cost: 13, icon: 'devil', passive: true, desc: 'Las <b>pardas son tuyas</b> siempre (aunque el rival tenga su maña) y arrancás cada partido con <b class=g>3 puntos</b>.' },
  { id: 'trucoinfinito', name: 'Truco Infinito', rar: 4, cost: 12, icon: 'infinity', passive: true, desc: 'Podés revirar el truco <b>aunque el último "quiero" haya sido tuyo</b>, y después del vale cuatro subir a <b>Vale Seis</b> (6) y <b>Vale Ocho</b> (8).' },
  { id: 'ojodiablo', name: 'Ojo del Diablo', rar: 4, cost: 12, icon: 'evil', passive: true, desc: 'Ves <b>siempre</b> todas las cartas del rival.' },
  { id: 'payador', name: 'El Payador Eterno', rar: 4, cost: 14, icon: 'guitar', scale: true, desc: 'Cada canto querido que ganás (truco, envido o flor) le suma +1 para siempre. Suma eso en <b>cada canto</b> que ganás. <i>(Ahora: +{v})</i>', fn: (ev, i) => i.v > 0 && (TRUCO_EVS.includes(ev.type) || ENV_EVS.includes(ev.type) || ev.type === 'flor') ? [{ p: i.v }] : [] },
  { id: 'cartabrava', name: 'Carta Brava', rar: 4, cost: 14, icon: 'espada', passive: true, desc: 'El <b>as de espadas</b> te toca a vos en todas las manos.' },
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
  { id: 'abuela', name: 'La Abuela', desc: 'En su mesa el envido vale el doble, y ella lo quiere con 27 o más.', descUY: 'En su mesa el envido vale el doble, y ella lo quiere con 31 o más.' },
  { id: 'mudo', name: 'El Mudo', desc: 'No podés cantar truco, y él canta retruco de entrada.', descUY: 'No podés gritar truco, y él grita retruco de entrada.' },
  { id: 'bruja', name: 'La Bruja', desc: 'Apaga tu comodín más caro.' },
  { id: 'cuentero', name: 'El Cuentero', desc: 'Miente el doble, y si le decís "no quiero" a su truco suma 1 más.', descUY: 'Miente el doble, y si le decís "no quiero" a su truco suma 1 más.' },
  { id: 'patron', name: 'El Patrón', desc: 'Arranca el partido con 4 puntos.' },
  { id: 'comisario', name: 'El Comisario', desc: 'No podés irte al mazo, y cada "no quiero" tuyo le da 1 punto más.' },
  { id: 'cura', name: 'El Cura', mode: 'uy', desc: 'En su mesa no hay flor (las piezas valen igual).' },
];
const MANDINGA = { id: 'mandinga', name: 'Mandinga', desc: 'Recibe 5 cartas y se queda con las 3 mejores. Además, las pardas las gana él.' };
const MANA_DESDE = { cobrador: 2 }; // Cobrador sólo desde la mesa 4 (escalón 1)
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
