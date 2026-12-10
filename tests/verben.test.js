'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { conjugate } = require('../tools/konjugation/regeln.js');
const { SPEC } = require('../tools/konjugation/spezifikation.js');
const { build, render } = require('../tools/konjugation/erzeugen.js');

const ROOT = path.join(__dirname, '..');
const load = (file, name) => new Function(`${fs.readFileSync(path.join(ROOT, file), 'utf8')}\nreturn ${name};`)();
const VOCAB = load('vocabulary.js', 'vocabularyData');
const DATA = load('verben.js', 'verbData');
const ES = DATA.es;
const TENSES = ['pres', 'indef', 'imperf', 'fut', 'cond', 'subj', 'imp'];

const byInf = (inf) => Object.values(ES.verbs).find((v) => v.inf === inf);
const forms = (inf, tense) => byInf(inf).t[tense];

test('Aufbau: Version, Personen, Zeiten', () => {
  assert.equal(DATA.version, 1);
  assert.equal(ES.persons.length, 6);
  assert.deepEqual(ES.tenses, TENSES);
  assert.ok(Object.keys(ES.verbs).length >= 90);
});

test('jede ID existiert in vocabulary.js, ist dort ein einzelner Infinitiv und stimmt mit inf überein', () => {
  for (const [id, v] of Object.entries(ES.verbs)) {
    const entry = VOCAB.find((e) => e.id === id);
    assert.ok(entry, `${id} fehlt in vocabulary.js`);
    assert.equal(entry.es, v.inf, `${id}: inf ≠ es`);
    assert.match(entry.es, /(ar|er|ir|ír)(se)?$/, `${id} ist kein Infinitiv`);
  }
});

test('alle Verben der Gruppe „Common verbs“ mit einem einzelnen Infinitiv sind vorhanden', () => {
  const src = fs.readFileSync(path.join(ROOT, 'vocabulary.js'), 'utf8').split('\n');
  const a = src.findIndex((l) => l.includes('// --- Common verbs ---'));
  const b = src.findIndex((l) => l.includes('// --- Family ---'));
  const ids = src.slice(a, b).map((l) => /id: "(g\d+)"/.exec(l)).filter(Boolean).map((m) => m[1]);
  assert.ok(ids.length > 90);
  for (const id of ids) {
    const es = VOCAB.find((e) => e.id === id).es;
    if (/^[a-záéíóúñ]*(ar|er|ir|ír)(se)?$/.test(es)) assert.ok(ES.verbs[id], `${id} ${es} fehlt`);
    else assert.equal(ES.verbs[id], undefined, `${id} ${es} ist kein Infinitiv und darf nicht drin sein`);
  }
});

test('Formenzahl: 6 je Zeit, Imperativ mit 6 Plätzen und null bei yo, keine leeren Formen', () => {
  const all = [...Object.entries(ES.verbs), ['haber', ES.aux.haber]];
  for (const [id, v] of all) {
    for (const key of ['inf', 'ger', 'part']) assert.ok(v[key] && v[key].trim() === v[key], `${id}.${key}`);
    for (const tense of TENSES) {
      if (id === 'haber' && tense === 'imp') { assert.equal(v.t.imp, undefined); continue; }
      const f = v.t[tense];
      assert.equal(f.length, 6, `${id}.${tense}`);
      f.forEach((x, i) => {
        if (tense === 'imp' && i === 0) assert.equal(x, null, `${id}.imp[0]`);
        else assert.ok(typeof x === 'string' && x.trim() && x.trim() === x, `${id}.${tense}[${i}] leer`);
      });
    }
  }
});

test('irr: nur gültige Zeiten und Indizes, Imperativ nie an Platz 0', () => {
  for (const [id, v] of Object.entries(ES.verbs)) {
    for (const [k, val] of Object.entries(v.irr)) {
      if (k === 'ger' || k === 'part') { assert.equal(val, true); continue; }
      assert.ok(TENSES.includes(k), `${id}: ${k}`);
      assert.ok(val.length && val.every((i) => Number.isInteger(i) && i >= 0 && i < 6), `${id}.${k}`);
      if (k === 'imp') assert.ok(!val.includes(0));
    }
  }
  assert.deepEqual(byInf('hablar').irr, {}, 'hablar ist ganz regelmäßig');
});

test('Stichproben: ganz unregelmäßige Verben', () => {
  assert.deepEqual(forms('ser', 'pres'), ['soy', 'eres', 'es', 'somos', 'sois', 'son']);
  assert.deepEqual(forms('ser', 'imperf'), ['era', 'eras', 'era', 'éramos', 'erais', 'eran']);
  assert.deepEqual(forms('ser', 'imp'), [null, 'sé', 'sea', 'seamos', 'sed', 'sean']);
  assert.deepEqual(forms('ir', 'pres'), ['voy', 'vas', 'va', 'vamos', 'vais', 'van']);
  assert.deepEqual(forms('ir', 'subj'), ['vaya', 'vayas', 'vaya', 'vayamos', 'vayáis', 'vayan']);
  assert.deepEqual(forms('ir', 'imp'), [null, 've', 'vaya', 'vamos', 'id', 'vayan']);
  assert.equal(byInf('ir').ger, 'yendo');
  assert.deepEqual(ES.aux.haber.t.pres, ['he', 'has', 'ha', 'hemos', 'habéis', 'han']);
  assert.deepEqual(ES.aux.haber.t.indef, ['hube', 'hubiste', 'hubo', 'hubimos', 'hubisteis', 'hubieron']);
  assert.deepEqual(ES.aux.haber.t.subj, ['haya', 'hayas', 'haya', 'hayamos', 'hayáis', 'hayan']);
  assert.equal(ES.aux.haber.part, 'habido');
});

test('Stichproben: tener, hacer, poder, decir, querer, venir, salir, saber, dar, ver', () => {
  assert.deepEqual(forms('tener', 'pres'), ['tengo', 'tienes', 'tiene', 'tenemos', 'tenéis', 'tienen']);
  assert.deepEqual(forms('tener', 'indef'), ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvisteis', 'tuvieron']);
  assert.equal(forms('tener', 'fut')[0], 'tendré');
  assert.equal(forms('tener', 'imp')[1], 'ten');
  assert.deepEqual(forms('hacer', 'indef'), ['hice', 'hiciste', 'hizo', 'hicimos', 'hicisteis', 'hicieron']);
  assert.equal(byInf('hacer').part, 'hecho');
  assert.equal(forms('hacer', 'imp')[1], 'haz');
  assert.equal(forms('hacer', 'fut')[3], 'haremos');
  assert.deepEqual(forms('poder', 'pres'), ['puedo', 'puedes', 'puede', 'podemos', 'podéis', 'pueden']);
  assert.deepEqual(forms('poder', 'subj'), ['pueda', 'puedas', 'pueda', 'podamos', 'podáis', 'puedan']);
  assert.equal(byInf('poder').ger, 'pudiendo');
  assert.equal(forms('poder', 'indef')[2], 'pudo');
  assert.deepEqual(forms('decir', 'pres'), ['digo', 'dices', 'dice', 'decimos', 'decís', 'dicen']);
  assert.deepEqual(forms('decir', 'indef'), ['dije', 'dijiste', 'dijo', 'dijimos', 'dijisteis', 'dijeron']);
  assert.equal(byInf('decir').part, 'dicho');
  assert.equal(byInf('decir').ger, 'diciendo');
  assert.equal(forms('decir', 'imp')[1], 'di');
  assert.equal(forms('querer', 'pres')[1], 'quieres');
  assert.equal(forms('querer', 'indef')[0], 'quise');
  assert.equal(forms('querer', 'cond')[0], 'querría');
  assert.deepEqual(forms('venir', 'pres'), ['vengo', 'vienes', 'viene', 'venimos', 'venís', 'vienen']);
  assert.equal(forms('venir', 'indef')[0], 'vine');
  assert.equal(byInf('venir').ger, 'viniendo');
  assert.equal(forms('venir', 'imp')[1], 'ven');
  assert.equal(forms('salir', 'pres')[0], 'salgo');
  assert.equal(forms('salir', 'fut')[0], 'saldré');
  assert.equal(forms('salir', 'imp')[1], 'sal');
  assert.equal(forms('saber', 'pres')[0], 'sé');
  assert.deepEqual(forms('saber', 'subj'), ['sepa', 'sepas', 'sepa', 'sepamos', 'sepáis', 'sepan']);
  assert.equal(forms('saber', 'indef')[0], 'supe');
  assert.deepEqual(forms('dar', 'pres'), ['doy', 'das', 'da', 'damos', 'dais', 'dan']);
  assert.deepEqual(forms('dar', 'subj'), ['dé', 'des', 'dé', 'demos', 'deis', 'den']);
  assert.deepEqual(forms('dar', 'indef'), ['di', 'diste', 'dio', 'dimos', 'disteis', 'dieron']);
  assert.deepEqual(forms('ver', 'pres'), ['veo', 'ves', 've', 'vemos', 'veis', 'ven']);
  assert.deepEqual(forms('ver', 'imperf'), ['veía', 'veías', 'veía', 'veíamos', 'veíais', 'veían']);
  assert.equal(byInf('ver').part, 'visto');
});

test('Stichproben: Stamm- und Rechtschreibwechsel, y-Verben', () => {
  assert.deepEqual(forms('dormir', 'pres'), ['duermo', 'duermes', 'duerme', 'dormimos', 'dormís', 'duermen']);
  assert.deepEqual(forms('dormir', 'indef'), ['dormí', 'dormiste', 'durmió', 'dormimos', 'dormisteis', 'durmieron']);
  assert.deepEqual(forms('dormir', 'subj'), ['duerma', 'duermas', 'duerma', 'durmamos', 'durmáis', 'duerman']);
  assert.equal(byInf('dormir').ger, 'durmiendo');
  assert.deepEqual(forms('jugar', 'pres'), ['juego', 'juegas', 'juega', 'jugamos', 'jugáis', 'juegan']);
  assert.equal(forms('jugar', 'indef')[0], 'jugué');
  assert.deepEqual(forms('jugar', 'subj'), ['juegue', 'juegues', 'juegue', 'juguemos', 'juguéis', 'jueguen']);
  assert.equal(forms('empezar', 'indef')[0], 'empecé');
  assert.deepEqual(forms('empezar', 'subj'), ['empiece', 'empieces', 'empiece', 'empecemos', 'empecéis', 'empiecen']);
  assert.equal(forms('llegar', 'indef')[0], 'llegué');
  assert.deepEqual(forms('llegar', 'subj'), ['llegue', 'llegues', 'llegue', 'lleguemos', 'lleguéis', 'lleguen']);
  assert.deepEqual(forms('leer', 'indef'), ['leí', 'leíste', 'leyó', 'leímos', 'leísteis', 'leyeron']);
  assert.equal(byInf('leer').ger, 'leyendo');
  assert.equal(byInf('leer').part, 'leído');
  assert.equal(forms('conocer', 'pres')[0], 'conozco');
  assert.deepEqual(forms('conocer', 'subj'), ['conozca', 'conozcas', 'conozca', 'conozcamos', 'conozcáis', 'conozcan']);
});

test('Stichproben: Verben, die im Wortschatz (noch) fehlen, über den Erzeuger geprüft', () => {
  const pedir = conjugate('pedir', SPEC.pedir).t;
  assert.deepEqual(pedir.pres, ['pido', 'pides', 'pide', 'pedimos', 'pedís', 'piden']);
  assert.deepEqual(pedir.indef, ['pedí', 'pediste', 'pidió', 'pedimos', 'pedisteis', 'pidieron']);
  assert.deepEqual(pedir.subj, ['pida', 'pidas', 'pida', 'pidamos', 'pidáis', 'pidan']);
  const buscar = conjugate('buscar', SPEC.buscar).t;
  assert.equal(buscar.indef[0], 'busqué');
  assert.deepEqual(buscar.subj, ['busque', 'busques', 'busque', 'busquemos', 'busquéis', 'busquen']);
  const poner = conjugate('poner', SPEC.poner);
  assert.deepEqual(poner.t.pres, ['pongo', 'pones', 'pone', 'ponemos', 'ponéis', 'ponen']);
  assert.equal(poner.t.indef[0], 'puse');
  assert.equal(poner.t.fut[0], 'pondré');
  assert.equal(poner.part, 'puesto');
  assert.equal(poner.t.imp[1], 'pon');
});

test('reflexives Verb: Pronomen in den Formen, Imperativ mit angehängtem Pronomen', () => {
  const v = byInf('quedarse');
  assert.equal(v.refl, true);
  assert.deepEqual(v.t.pres, ['me quedo', 'te quedas', 'se queda', 'nos quedamos', 'os quedáis', 'se quedan']);
  assert.deepEqual(v.t.imp, [null, 'quédate', 'quédese', 'quedémonos', 'quedaos', 'quédense']);
  assert.equal(v.ger, 'quedándose');
  assert.equal(Object.values(ES.verbs).filter((x) => x.refl).length, 2);
  assert.deepEqual(Object.values(ES.verbs).filter((x) => x.refl).map((x) => x.inf), ['sentarse', 'quedarse']);
});

test('reflexives Verb mit Stammwechsel: sentarse', () => {
  const v = byInf('sentarse');
  assert.equal(v.refl, true);
  assert.equal(v.ger, 'sentándose');
  assert.equal(v.part, 'sentado');
  assert.deepEqual(v.t.pres, ['me siento', 'te sientas', 'se sienta', 'nos sentamos', 'os sentáis', 'se sientan']);
  assert.deepEqual(v.t.indef, ['me senté', 'te sentaste', 'se sentó', 'nos sentamos', 'os sentasteis', 'se sentaron']);
  assert.deepEqual(v.t.subj, ['me siente', 'te sientes', 'se siente', 'nos sentemos', 'os sentéis', 'se sienten']);
  assert.deepEqual(v.t.imp, [null, 'siéntate', 'siéntese', 'sentémonos', 'sentaos', 'siéntense']);
  assert.deepEqual(v.irr.pres, [0, 1, 2, 5], 'Stammwechsel bleibt markiert');
  assert.deepEqual(v.irr.subj, [0, 1, 2, 5]);
  assert.deepEqual(v.irr.imp, [1, 2, 5]);
  assert.equal(v.irr.indef, undefined);
  assert.equal(VOCAB.find((e) => e.id === 'g67').es, 'sentarse');
});

test('Abweichungen sind richtig gekennzeichnet', () => {
  assert.deepEqual(byInf('tener').irr.pres, [0, 1, 2, 5]);
  assert.deepEqual(byInf('dormir').irr.pres, [0, 1, 2, 5]);
  assert.deepEqual(byInf('dormir').irr.indef, [2, 5]);
  assert.equal(byInf('hacer').irr.part, true);
  assert.equal(byInf('ir').irr.ger, true);
  assert.deepEqual(byInf('jugar').irr.indef, [0]);
  assert.deepEqual(byInf('comer').irr, {});
  // Participio mit Akzent (Akzentverschiebung) zählt als Abweichung, regelmäßige nicht
  for (const inf of ['leer', 'creer', 'caer', 'reír']) assert.equal(byInf(inf).irr.part, true, `${inf}: part`);
  for (const inf of ['hablar', 'comer', 'vivir', 'construir', 'seguir', 'oler']) assert.equal(byInf(inf).irr.part, undefined, `${inf}: part`);
});

test('der Erzeuger ergibt genau die eingecheckte verben.js', () => {
  const { data } = build(ROOT);
  const expected = render(data);
  assert.equal(fs.readFileSync(path.join(ROOT, 'verben.js'), 'utf8'), expected, 'verben.js veraltet: node tools/konjugation/erzeugen.js ausführen');
});

test('verben.js ist ein reines Datenskript (kein Netz, kein eval, keine Module)', () => {
  const src = fs.readFileSync(path.join(ROOT, 'verben.js'), 'utf8');
  assert.ok(!/\b(eval|fetch|import|require|module\.exports|XMLHttpRequest)\b|Function\(/.test(src));
  assert.match(src, /^(\/\/.*\n)+const verbData = \{/);
});
