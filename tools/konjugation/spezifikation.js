'use strict';
// Abweichungen vom regelmäßigen Muster, je Infinitiv. Was hier fehlt, wird regelmäßig gebildet.
// Schlüssel ist der Infinitiv ohne -se; reflexive Verben tragen refl: true.
// Beschreibung der Felder: siehe regeln.js.

const SPEC = {
  // --- ganz unregelmäßig ---
  ser: {
    full: {
      pres: ['soy', 'eres', 'es', 'somos', 'sois', 'son'],
      indef: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
      imperf: ['era', 'eras', 'era', 'éramos', 'erais', 'eran'],
      subj: ['sea', 'seas', 'sea', 'seamos', 'seáis', 'sean'],
    },
    ger: 'siendo', part: 'sido', fullImp: ['sé', 'sea', 'seamos', 'sed', 'sean'],
  },
  ir: {
    full: {
      pres: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'],
      indef: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
      imperf: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'],
      subj: ['vaya', 'vayas', 'vaya', 'vayamos', 'vayáis', 'vayan'],
    },
    ger: 'yendo', part: 'ido', fullImp: ['ve', 'vaya', 'vamos', 'id', 'vayan'],
  },
  estar: {
    over: {
      pres: { 0: 'estoy', 1: 'estás', 2: 'está', 5: 'están' },
      subj: { 0: 'esté', 1: 'estés', 2: 'esté', 5: 'estén' },
    },
    pret: 'estuv',
  },
  haber: {
    over: { pres: { 0: 'he', 1: 'has', 2: 'ha', 3: 'hemos', 5: 'han' } },
    pret: 'hub', fut: 'habr', yo: 'hay', noimp: true,
  },
  dar: {
    over: { pres: { 0: 'doy', 4: 'dais' }, subj: { 0: 'dé', 2: 'dé', 4: 'deis' } },
    full: { indef: ['di', 'diste', 'dio', 'dimos', 'disteis', 'dieron'] },
  },
  ver: {
    over: { pres: { 0: 'veo', 4: 'veis' } },
    full: {
      indef: ['vi', 'viste', 'vio', 'vimos', 'visteis', 'vieron'],
      imperf: ['veía', 'veías', 'veía', 'veíamos', 'veíais', 'veían'],
    },
    yo: 've', part: 'visto',
  },
  reír: {
    full: {
      pres: ['río', 'ríes', 'ríe', 'reímos', 'reís', 'ríen'],
      indef: ['reí', 'reíste', 'rio', 'reímos', 'reísteis', 'rieron'],
      imperf: ['reía', 'reías', 'reía', 'reíamos', 'reíais', 'reían'],
      fut: ['reiré', 'reirás', 'reirá', 'reiremos', 'reiréis', 'reirán'],
      cond: ['reiría', 'reirías', 'reiría', 'reiríamos', 'reiríais', 'reirían'],
      subj: ['ría', 'rías', 'ría', 'riamos', 'riais', 'rían'],
    },
    ger: 'riendo', part: 'reído', fullImp: ['ríe', 'ría', 'riamos', 'reíd', 'rían'],
  },

  // --- Stammwechsel plus weitere Besonderheiten ---
  tener: { ch: 'ie', yo: 'teng', pret: 'tuv', fut: 'tendr', tu: 'ten' },
  venir: { ch: 'ie-i', yo: 'veng', pret: 'vin', fut: 'vendr', tu: 'ven' },
  hacer: { yo: 'hag', pret: 'hic', fut: 'har', part: 'hecho', tu: 'haz', over: { indef: { 2: 'hizo' } } },
  decir: { ch: 'i', yo: 'dig', pret: 'dij', fut: 'dir', part: 'dicho', tu: 'di' },
  saber: { over: { pres: { 0: 'sé' } }, yo: 'sep', pret: 'sup', fut: 'sabr' },
  poder: { ch: 'ue', pret: 'pud', fut: 'podr', ger: 'pudiendo' },
  querer: { ch: 'ie', pret: 'quis', fut: 'querr' },
  salir: { yo: 'salg', fut: 'saldr', tu: 'sal' },
  poner: { yo: 'pong', pret: 'pus', fut: 'pondr', part: 'puesto', tu: 'pon' }, // nur Testverb
  caer: { yo: 'caig', eer: true },
  oler: { ch: 'hue' },
  conducir: { yo: 'conduzc', pret: 'conduj' },
  conocer: { yo: 'conozc' },
  nacer: { yo: 'nazc' },
  crecer: { yo: 'crezc' },
  leer: { eer: true },
  creer: { eer: true },
  construir: { uir: true },
  destruir: { uir: true },
  escribir: { part: 'escrito' },
  abrir: { part: 'abierto' },
  volver: { ch: 'ue', part: 'vuelto' },
  morir: { ch: 'ue-u', part: 'muerto' },
  dormir: { ch: 'ue-u' },
  sentir: { ch: 'ie-i' },
  pedir: { ch: 'i' }, // nur Testverb
  seguir: { ch: 'i', yo: 'sig' },
  elegir: { ch: 'i', yo: 'elij' },

  // --- Stammwechsel ---
  pensar: { ch: 'ie' },
  entender: { ch: 'ie' },
  perder: { ch: 'ie' },
  cerrar: { ch: 'ie' },
  empezar: { ch: 'ie', orth: 'z' },
  encontrar: { ch: 'ue' },
  contar: { ch: 'ue' },
  recordar: { ch: 'ue' },
  mostrar: { ch: 'ue' },
  volar: { ch: 'ue' },
  mover: { ch: 'ue' },
  jugar: { ch: 'jugar', orth: 'g' },

  // --- Rechtschreibwechsel und Akzente ---
  buscar: { orth: 'c' }, // nur Testverb
  tocar: { orth: 'c' },
  explicar: { orth: 'c' },
  secar: { orth: 'c' },
  llegar: { orth: 'g' },
  pagar: { orth: 'g' },
  enviar: { ch: 'acc' },
  continuar: { ch: 'acc' },

  // --- reflexiv ---
  sentar: { ch: 'ie', refl: true, fullImp: ['siéntate', 'siéntese', 'sentémonos', 'sentaos', 'siéntense'], naiveImp: ['séntate', 'séntese', 'sentémonos', 'sentaos', 'séntense'] },
  quedar: { refl: true, fullImp: ['quédate', 'quédese', 'quedémonos', 'quedaos', 'quédense'] },
};

module.exports = { SPEC };
