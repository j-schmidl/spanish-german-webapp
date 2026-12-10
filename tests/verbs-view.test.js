'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const V = require('../js/verbs.js');

const DATA = new Function(`${fs.readFileSync(path.join(__dirname, '..', 'verben.js'), 'utf8')}\nreturn verbData;`)();
const texts = (tense) => tense.forms.map((f) => (f ? f.text : null));
const tenseOf = (t, key) => t.tenses.find((x) => x.key === key);

test('Konjugation: Reihenfolge der Zeiten, Perfekt und verneinter Imperativ abgeleitet', () => {
  const t = V.table(DATA, 'es', 'g12');
  assert.equal(t.inf, 'ser');
  assert.deepEqual(t.tenses.map((x) => x.key), ['pres', 'perf', 'indef', 'imperf', 'fut', 'cond', 'subj', 'imp', 'neg']);
  assert.deepEqual(texts(tenseOf(t, 'perf')), ['he sido', 'has sido', 'ha sido', 'hemos sido', 'habéis sido', 'han sido']);
  assert.deepEqual(texts(tenseOf(t, 'neg')), [null, 'no seas', 'no sea', 'no seamos', 'no seáis', 'no sean']);
  assert.equal(tenseOf(t, 'perf').nameEs, 'Pretérito perfecto');
  assert.equal(tenseOf(t, 'pres').nameEs, 'Presente');
  assert.equal(tenseOf(t, 'pres').name, 'Präsens');
});

test('Konjugation: Imperativ ohne yo, dritte Personen heißen usted und ustedes', () => {
  const imp = tenseOf(V.table(DATA, 'es', 'g12'), 'imp');
  assert.equal(imp.forms[0], null);
  assert.deepEqual(imp.forms.slice(1).map((f) => f.person), ['tú', 'usted', 'nosotros', 'vosotros', 'ustedes']);
  const pres = tenseOf(V.table(DATA, 'es', 'g12'), 'pres');
  assert.equal(pres.forms[2].person, 'él/ella/usted');
});

test('Konjugation: Abweichungen markiert, auch abgeleitete', () => {
  const ser = V.table(DATA, 'es', 'g12');
  assert.ok(tenseOf(ser, 'pres').forms.every((f) => f.irr));
  assert.ok(tenseOf(ser, 'neg').forms.slice(1).every((f) => f.irr), 'verneinter Imperativ folgt dem Subjuntivo');
  assert.ok(tenseOf(ser, 'fut').forms.every((f) => !f.irr));
  const volver = V.table(DATA, 'es', 'g106');
  assert.equal(volver.irrPart, true);
  assert.ok(tenseOf(volver, 'perf').forms.every((f) => f.irr), 'unregelmäßiges Partizip: ganzes Perfekt');
  assert.deepEqual(tenseOf(volver, 'pres').forms.map((f) => f.irr), [true, true, true, false, false, true]);
});

test('Konjugation: reflexive Verben mit Pronomen auch im Perfekt und verneinten Imperativ', () => {
  const t = V.table(DATA, 'es', 'g105');
  assert.equal(t.refl, true);
  assert.deepEqual(texts(tenseOf(t, 'perf')), ['me he quedado', 'te has quedado', 'se ha quedado', 'nos hemos quedado', 'os habéis quedado', 'se han quedado']);
  assert.deepEqual(texts(tenseOf(t, 'neg')), [null, 'no te quedes', 'no se quede', 'no nos quedemos', 'no os quedéis', 'no se queden']);
});

test('Konjugation: keine Tabelle für Unbekanntes, andere Sprachen und geerbte Schlüssel', () => {
  assert.equal(V.table(DATA, 'es', 'g1'), null);
  assert.equal(V.table(DATA, 'fr', 'g12'), null);
  assert.equal(V.table(DATA, 'es', 'u123'), null);
  assert.equal(V.has(DATA, 'es', '__proto__'), false);
  assert.equal(V.has(DATA, 'es', 'toString'), false);
  assert.equal(V.has(null, 'es', 'g12'), false);
  assert.equal(V.has(DATA, 'es', 'g12'), true);
});

test('Konjugation: jede Tabelle hat volle Zeiten', () => {
  for (const id of Object.keys(DATA.es.verbs)) {
    const t = V.table(DATA, 'es', id);
    assert.ok(t, id);
    for (const tense of t.tenses) {
      assert.equal(tense.forms.length, 6, `${id} ${tense.key}`);
      const empty = tense.forms.filter((f) => !f).length;
      assert.equal(empty, tense.key === 'imp' || tense.key === 'neg' ? 1 : 0, `${id} ${tense.key}`);
    }
  }
});
