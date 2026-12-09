'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/model.js');
const { createParentSync, DEBOUNCE, ANSWER_TIMEOUT } = require('../js/sync.js');

const VOCAB = new Function(`${fs.readFileSync(path.join(__dirname, '..', 'vocabulary.js'), 'utf8')}\nreturn vocabularyData;`)();
const T = (second) => new Date(Date.UTC(2026, 11, 9, 12, 0, second)).toISOString();
const ORIGIN = 'https://eltern.example';
const copy = (value) => JSON.parse(JSON.stringify(value));

// Elternseite und App ohne Browser: Nachrichten landen in sent, Zeitgeber laufen erst mit
// flush(bisMs): alle, die nach höchstens bisMs Millisekunden fällig wären.
function setup(local) {
  const sent = [];
  const statuses = [];
  const queue = new Map();
  let nextId = 0;
  const parent = { postMessage: (message, origin) => sent.push({ message: copy(message), origin }) };
  const app = { state: local || M.normalize(M.emptyState(), VOCAB) };
  const sync = createParentSync({
    parent,
    parentOrigin: ORIGIN,
    model: M,
    getState: () => app.state,
    applyRemote: (dokument) => {
      app.state = M.merge(app.state, dokument, VOCAB);
      return app.state;
    },
    onStatus: (status, detail) => statuses.push(detail ? `${status}: ${detail}` : status),
    timers: {
      set: (fn, ms) => { nextId += 1; queue.set(nextId, { fn, ms }); return nextId; },
      clear: (id) => queue.delete(id),
    },
  });
  const flush = (upTo = Infinity) => {
    const due = [...queue].filter(([, timer]) => timer.ms <= upTo);
    for (const [id] of due) queue.delete(id);
    for (const [, timer] of due) timer.fn();
  };
  const from = (data, origin = ORIGIN, source = parent) => sync.receive({ origin, source, data });
  const last = () => sent[sent.length - 1].message;
  return { sync, sent, statuses, flush, from, last, app, parent };
}

test('Start: fragt den Stand an, nur bei der eingestellten Herkunft', () => {
  const { sync, sent, statuses } = setup();
  sync.start();
  assert.deepEqual(sent, [{ message: { art: 'laden' }, origin: ORIGIN }]);
  assert.deepEqual(statuses, ['verbinde']);
});

test('Keine Antwort: App bleibt benutzbar, Status getrennt, später neuer Versuch', () => {
  const { sync, sent, statuses, flush } = setup();
  sync.start();
  sync.changed();
  flush(); // Zeit für eine Antwort abgelaufen
  assert.equal(statuses[statuses.length - 1], 'getrennt');
  flush(); // nach der Wartezeit
  assert.equal(sent.length, 2);
  assert.deepEqual(sent[1].message, { art: 'laden' });
});

test('Erster Abgleich: beide Stände werden zusammengeführt und hochgeladen', () => {
  const local = M.normalize(M.emptyState(), VOCAB);
  M.addOwn(local, 'es', { word: 'la nevera', de: 'der Kühlschrank' }, T(1), 'ulokal');
  const remote = M.normalize(M.emptyState(), VOCAB);
  M.addOwn(remote, 'es', { word: 'el atasco', de: 'der Stau' }, T(2), 'uhandy');
  const { sync, from, last, statuses, app } = setup(local);
  sync.start();
  from({ art: 'dokument', dokument: copy(remote), version: 'v7' });
  assert.deepEqual(app.state.own.map((o) => o.id).sort(), ['uhandy', 'ulokal']);
  assert.equal(last().art, 'speichern');
  assert.equal(last().version, 'v7');
  assert.deepEqual(last().dokument.own.map((o) => o.id).sort(), ['uhandy', 'ulokal']);
  assert.equal(statuses[statuses.length - 1], 'ausstehend');
  from({ art: 'gespeichert', version: 'v8' });
  assert.equal(statuses[statuses.length - 1], 'abgeglichen');
});

test('Gleicher Stand drüben: nichts hochladen', () => {
  const local = M.normalize(M.emptyState(), VOCAB);
  M.addOwn(local, 'es', { word: 'uno', de: 'eins' }, T(1), 'u1');
  const { sync, from, sent, statuses } = setup(local);
  sync.start();
  from({ art: 'dokument', dokument: copy(local), version: 3 });
  assert.equal(sent.length, 1, 'nur die Anfrage');
  assert.equal(statuses[statuses.length - 1], 'abgeglichen');
});

test('Noch kein Stand drüben: der lokale wird hochgeladen', () => {
  const { sync, from, last } = setup();
  sync.start();
  from({ art: 'dokument', dokument: null, version: null });
  assert.equal(last().art, 'speichern');
  assert.equal(last().version, null);
});

test('Änderungen werden gesammelt und mit der letzten Version gespeichert', () => {
  const { sync, from, last, sent, flush, app } = setup();
  sync.start();
  from({ art: 'dokument', dokument: copy(app.state), version: 1 });
  M.markKnown(app.state, 'es', 'g1', T(1));
  sync.changed();
  M.markKnown(app.state, 'es', 'g2', T(2));
  sync.changed();
  assert.equal(sent.length, 1, 'erst nach der kurzen Pause');
  flush(DEBOUNCE);
  assert.equal(last().art, 'speichern');
  assert.equal(last().version, 1);
  assert.equal(last().dokument.progress.es.cards.g2.s, 'known');
  M.markKnown(app.state, 'es', 'g3', T(3));
  sync.changed();
  flush(DEBOUNCE);
  assert.equal(sent.length, 2, 'während eine Speicherung läuft, keine zweite');
  from({ art: 'gespeichert', version: 2 });
  assert.equal(last().art, 'speichern', 'die Änderung dazwischen folgt sofort');
  assert.equal(last().version, 2);
  assert.equal(last().dokument.progress.es.cards.g3.s, 'known');
});

test('Konflikt: fremden Stand übernehmen und erneut speichern', () => {
  const { sync, from, last, flush, app } = setup();
  sync.start();
  from({ art: 'dokument', dokument: copy(app.state), version: 1 });
  M.markKnown(app.state, 'es', 'g1', T(5));
  sync.changed();
  flush(DEBOUNCE);
  const other = M.normalize(M.emptyState(), VOCAB);
  M.addOwn(other, 'es', { word: 'el atasco', de: 'der Stau' }, T(6), 'uhandy');
  from({ art: 'konflikt', dokument: copy(other), version: 4 });
  assert.equal(last().art, 'speichern');
  assert.equal(last().version, 4);
  assert.equal(last().dokument.progress.es.cards.g1.s, 'known', 'eigene Änderung bleibt');
  assert.ok(last().dokument.own.some((o) => o.id === 'uhandy'), 'fremde kommt dazu');
});

test('Nachrichten fremder Herkunft oder aus anderen Fenstern zählen nicht', () => {
  const { sync, from, sent, app } = setup();
  sync.start();
  const evil = M.normalize(M.emptyState(), VOCAB);
  M.addOwn(evil, 'es', { word: 'malo', de: 'böse' }, T(1), 'uboese');
  from({ art: 'dokument', dokument: copy(evil), version: 1 }, 'https://fremd.example');
  from({ art: 'dokument', dokument: copy(evil), version: 1 }, ORIGIN, { postMessage() {} });
  from('kein Objekt');
  from({ art: 42 });
  assert.equal(app.state.own.length, 0);
  assert.equal(sent.length, 1);
});

test('Unlesbares Dokument drüben (etwa neueres Format): nie überschreiben, später neu laden', () => {
  const { sync, from, statuses, app, flush, sent } = setup();
  M.addOwn(app.state, 'es', { word: 'uno', de: 'eins' }, T(1), 'u1');
  sync.start();
  from({ art: 'dokument', dokument: { version: 2, ganz: 'anders' }, version: 1 });
  assert.equal(statuses[statuses.length - 1], 'getrennt: Antwort nicht lesbar');
  assert.equal(app.state.own.length, 1, 'eigener Stand bleibt');
  sync.changed();
  flush();
  assert.ok(sent.every((s) => s.message.art === 'laden'), 'kein Speichern über das fremde Dokument');
  assert.equal(sent.length, 2, 'nach der Wartezeit wird neu geladen');
});

test('Fehler der Elternseite beim Speichern (etwa abgemeldet): später erneut speichern', () => {
  const { sync, from, statuses, app, flush, last } = setup();
  sync.start();
  from({ art: 'dokument', dokument: copy(app.state), version: 1 });
  M.markKnown(app.state, 'es', 'g1', T(1));
  sync.changed();
  flush(DEBOUNCE);
  from({ art: 'fehler', grund: 'abgemeldet' });
  assert.equal(statuses[statuses.length - 1], 'getrennt: abgemeldet');
  flush();
  assert.equal(last().art, 'speichern');
  assert.equal(last().dokument.progress.es.cards.g1.s, 'known');
});

test('Zeitlimit beim Speichern: Status getrennt, kein Datenverlust, später erneut', () => {
  const { sync, from, statuses, app, flush, last, sent } = setup();
  sync.start();
  from({ art: 'dokument', dokument: copy(app.state), version: 1 });
  M.markKnown(app.state, 'es', 'g1', T(1));
  sync.changed();
  flush(DEBOUNCE);
  const before = sent.length;
  flush(ANSWER_TIMEOUT);
  assert.equal(statuses[statuses.length - 1], 'getrennt');
  flush();
  assert.equal(sent.length, before + 1);
  assert.equal(last().art, 'speichern');
});

test('sameData: Reihenfolge und Einstellungen zählen nicht, Inhalt und Status schon', () => {
  const a = M.normalize(M.emptyState(), VOCAB);
  M.addOwn(a, 'es', { word: 'uno', de: 'eins' }, T(1), 'u1');
  M.markKnown(a, 'es', 'g1', T(2));
  const b = copy(a);
  b.settings.lang = 'fr';
  b.progress.es.hot.reverse();
  b.own[0] = Object.fromEntries(Object.entries(b.own[0]).reverse());
  assert.ok(M.sameData(a, b));
  b.progress.es.cards.g1.t = T(3);
  assert.ok(!M.sameData(a, b));
  const c = copy(a);
  c.own[0].de = 'Eins';
  assert.ok(!M.sameData(a, c));
});

test('Rückgängig mit frischem Zeitstempel: gewinnt danach auch beim Zusammenführen', () => {
  const before = M.normalize(M.emptyState(), VOCAB);
  M.nextHot(before, VOCAB, 'es', T(0));
  M.addOwn(before, 'es', { word: 'uno', de: 'eins' }, T(1), 'u1');
  const snapshot = copy(before);
  const now = copy(before);
  M.markKnown(now, 'es', 'g1', T(5));
  M.deleteOwn(now, 'u1', T(6));
  const otherTab = copy(now); // hat den rückgängig gemachten Stand schon
  const undone = M.normalize(M.restore(now, snapshot, T(9)), VOCAB);
  assert.equal(M.statusOf(undone, 'es', 'g1'), 'hot');
  assert.equal(M.findOwn(undone, 'u1').word, 'uno');
  const merged = M.merge(M.normalize(otherTab, VOCAB), undone, VOCAB);
  assert.equal(M.statusOf(merged, 'es', 'g1'), 'hot', 'Rückgängig setzt sich durch');
  assert.equal(M.findOwn(merged, 'u1').word, 'uno');
});
