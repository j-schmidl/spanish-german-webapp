'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/model.js');
const T = require('../js/translate.js');

const VOCAB = new Function(`${fs.readFileSync(path.join(__dirname, '..', 'vocabulary.js'), 'utf8')}\nreturn vocabularyData;`)();
const ORIGIN = 'https://eltern.example';
const MIN = 60000;

// Uhr und Wecker zum Vorspulen.
function fakeClock(start) {
  let nowMs = typeof start === 'number' ? start : Date.parse(start || '2026-12-10T09:00:00'); // Ortszeit
  let seq = 0;
  const due = new Map();
  return {
    now: () => nowMs,
    timers: {
      set(fn, ms) {
        seq += 1;
        due.set(seq, { at: nowMs + ms, fn });
        return seq;
      },
      clear(id) { due.delete(id); },
    },
    advance(ms) {
      const end = nowMs + ms;
      for (;;) {
        let next = null;
        for (const [id, timer] of due) if (timer.at <= end && (!next || timer.at < next[1].at)) next = [id, timer];
        if (!next) break;
        due.delete(next[0]);
        nowMs = next[1].at;
        next[1].fn();
      }
      nowMs = end;
    },
  };
}

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => { data.set(key, String(value)); },
    keys: () => [...data.keys()],
  };
}

function setup(opts = {}) {
  const clock = opts.clock || fakeClock();
  const sent = [];
  const parent = { postMessage: (message, origin) => sent.push({ message, origin }) };
  const state = opts.state || M.normalize(M.emptyState(), VOCAB);
  const storage = opts.storage || memoryStorage();
  const iso = () => new Date(clock.now()).toISOString();
  const tr = T.createTranslator({
    parent,
    parentOrigin: ORIGIN,
    model: M,
    languages: opts.languages || ['es'],
    getState: () => state,
    apply: (id, result, t) => M.applyTranslation(state, id, result, t, iso()),
    fail: (id, t) => M.failTranslation(state, id, t, iso()),
    storage,
    now: clock.now,
    timers: clock.timers,
  });
  return {
    clock, sent, parent, state, storage, tr, iso,
    add(fields, lang) {
      const rec = M.addOwn(state, lang || 'es', fields, iso());
      clock.advance(1000);
      return rec;
    },
    answer(data, from) {
      tr.receive({ origin: ORIGIN, source: parent, data, ...(from || {}) });
    },
    ids: () => sent.map((s) => s.message.id),
  };
}

// Spult in Sekunden vor, bis eine neue Anfrage kommt; gibt die Sekunden zurück.
function secondsToNextRequest(s, limitSeconds) {
  const before = s.sent.length;
  for (let i = 1; i <= limitSeconds; i += 1) {
    s.clock.advance(1000);
    if (s.sent.length > before) return i;
  }
  throw new Error(`keine Anfrage binnen ${limitSeconds} Sekunden`);
}

const RESULT = {
  word: 'el perro', de: 'der Hund', pos: 'Substantiv', article: 'el', lemma: 'perro',
  example: 'El perro duerme.', example_de: 'Der Hund schläft.',
};

test('Übersetzung: fragt die vorhandene Seite an, die neueste Vokabel zuerst, nur Sprachen der Gegenseite', () => {
  const s = setup();
  const perro = s.add({ word: 'perro' });
  const katze = s.add({ de: 'Katze' });
  s.add({ word: 'chien' }, 'fr');
  s.add({ word: 'casa', de: 'Haus' });
  s.tr.kick();
  assert.equal(s.sent.length, 0, 'vor dem Start nichts');
  s.tr.start();
  assert.equal(s.sent.length, 1, 'immer nur eine Anfrage');
  assert.deepEqual(s.sent[0], {
    message: { art: 'uebersetzen', id: katze.id, wort: 'Katze', sprache: 'es', von: 'de' },
    origin: ORIGIN,
  });
  s.answer({ art: 'uebersetzung', id: katze.id, ergebnis: { ...RESULT, word: 'el gato', de: 'Katze' } });
  s.clock.advance(T.GAP);
  assert.deepEqual(s.sent[1].message, { art: 'uebersetzen', id: perro.id, wort: 'perro', sprache: 'es', von: 'es' });
  s.answer({ art: 'uebersetzung', id: perro.id, ergebnis: RESULT });
  s.clock.advance(10 * MIN);
  assert.equal(s.sent.length, 2, 'Französisch und vollständige Karten nicht');
});

test('Übersetzung: füllt nur leere Felder und legt die Karte ganz oben in die Hot-Rotation', () => {
  const s = setup();
  M.nextHot(s.state, VOCAB, 'es', s.iso());
  const perro = s.add({ word: 'perro', note: 'gehört im Park' });
  s.tr.start();
  s.answer({ art: 'uebersetzung', id: perro.id, ergebnis: RESULT });
  const rec = M.findOwn(s.state, perro.id);
  assert.equal(rec.word, 'perro', 'Eingetragenes bleibt');
  assert.equal(rec.de, 'der Hund');
  assert.equal(rec.note, 'gehört im Park');
  assert.equal(rec.example, 'El perro duerme.');
  assert.equal(rec.example_de, 'Der Hund schläft.');
  assert.equal(rec.article, 'el');
  assert.equal(rec.translated, 'done');
  assert.equal(rec.t, s.iso());
  assert.equal(s.state.progress.es.hot[0], perro.id);
});

test('Übersetzung: ein Ergebnis zu einer inzwischen geänderten Vokabel wird verworfen und neu angefragt', () => {
  const s = setup();
  const perro = s.add({ word: 'perro' });
  s.tr.start();
  M.updateOwn(s.state, perro.id, { note: 'neu' }, s.iso());
  s.answer({ art: 'uebersetzung', id: perro.id, ergebnis: RESULT });
  assert.equal(M.findOwn(s.state, perro.id).de, '');
  assert.equal(M.findOwn(s.state, perro.id).translated, 'open');
  s.clock.advance(T.GAP);
  assert.deepEqual(s.ids(), [perro.id, perro.id]);
});

test('Übersetzung: ein Ergebnis ohne zweite Seite gilt als nicht übersetzbar', () => {
  const s = setup();
  const perro = s.add({ word: 'perro' });
  s.tr.start();
  s.answer({ art: 'uebersetzung', id: perro.id, ergebnis: { ...RESULT, de: ' ' } });
  assert.equal(M.findOwn(s.state, perro.id).translated, 'failed');
  assert.equal(M.statusOf(s.state, 'es', perro.id), 'new');
});

test('Übersetzung: wiederholen false gilt, bis die Vokabel geändert wird', () => {
  const s = setup();
  const x = s.add({ word: 'xyzzy' });
  s.tr.start();
  s.answer({ art: 'uebersetzung', id: x.id, fehler: 'nicht übersetzbar', wiederholen: false });
  assert.equal(M.findOwn(s.state, x.id).translated, 'failed');
  s.clock.advance(120 * MIN);
  s.tr.kick();
  assert.equal(s.sent.length, 1);
  M.updateOwn(s.state, x.id, { word: 'perro' }, s.iso());
  assert.equal(M.findOwn(s.state, x.id).translated, 'open');
  s.tr.kick();
  assert.equal(s.sent.length, 2);
  assert.equal(s.sent[1].message.wort, 'perro');
});

test('Übersetzung: ohne Antwort oder mit wiederholen true pausiert alles 1, 5, 15, dann 60 Minuten', () => {
  const s = setup();
  for (const word of ['uno', 'dos', 'tres']) s.add({ word });
  s.tr.start();
  const lastId = () => s.sent[s.sent.length - 1].message.id;
  const pauses = [];
  for (let i = 0; i < 5; i += 1) {
    if (i % 2) s.clock.advance(T.ANSWER_TIMEOUT); // keine Antwort
    else s.answer({ art: 'uebersetzung', id: lastId(), fehler: 'Gegenseite schläft', wiederholen: true });
    pauses.push(secondsToNextRequest(s, 2 * 3600));
  }
  assert.deepEqual(pauses, [60, 300, 900, 3600, 3600]);
  s.answer({ art: 'uebersetzung', id: lastId(), ergebnis: RESULT });
  const before = s.sent.length;
  s.clock.advance(T.GAP);
  assert.equal(s.sent.length, before + 1, 'nach einem Erfolg geht es gleich weiter');
  s.clock.advance(T.ANSWER_TIMEOUT);
  assert.equal(secondsToNextRequest(s, 2 * 3600), 60, 'und die Pause beginnt wieder bei einer Minute');
});

test('Übersetzung: immer nur eine Anfrage, mindestens 3 Sekunden Abstand', () => {
  const s = setup();
  for (const word of ['uno', 'dos', 'tres']) s.add({ word });
  s.tr.start();
  s.tr.kick();
  assert.equal(s.sent.length, 1);
  s.answer({ art: 'uebersetzung', id: s.sent[0].message.id, ergebnis: { ...RESULT, word: '', de: 'eins' } });
  s.clock.advance(T.GAP - 1);
  assert.equal(s.sent.length, 1);
  s.clock.advance(1);
  assert.equal(s.sent.length, 2);
});

test('Übersetzung: höchstens 5 Versuche je Vokabel und Tag, am nächsten Tag wieder', () => {
  const s = setup();
  const perro = s.add({ word: 'perro' });
  s.tr.start();
  for (let i = 0; i < 8; i += 1) {
    s.answer({ art: 'uebersetzung', id: perro.id, fehler: 'Zeitüberschreitung', wiederholen: true });
    s.clock.advance(61 * MIN);
  }
  assert.equal(s.sent.length, T.MAX_TRIES);
  s.clock.advance(Date.parse('2026-12-11T00:00:30') - s.clock.now());
  assert.equal(s.sent.length, T.MAX_TRIES + 1, 'kurz nach Mitternacht');
});

test('Übersetzung: höchstens 100 Anfragen je Gerät und Tag, auch nach dem Neuladen', () => {
  const clock = fakeClock('2026-12-10T22:00:00');
  const storage = memoryStorage();
  storage.setItem(T.KEY, JSON.stringify({ day: '2026-12-10', count: T.MAX_PER_DAY, tries: {}, pauseUntil: 0, pauseStep: 0 }));
  const s = setup({ clock, storage });
  s.add({ word: 'perro' });
  s.tr.start();
  s.clock.advance(119 * MIN);
  assert.equal(s.sent.length, 0);
  s.clock.advance(2 * MIN);
  assert.equal(s.sent.length, 1, 'nach Mitternacht');
});

test('Übersetzung: die Pause übersteht ein Neuladen; gespeichert wird nur unter vokabeln-', () => {
  const storage = memoryStorage();
  const state = M.normalize(M.emptyState(), VOCAB);
  const before = setup({ storage, state });
  before.add({ word: 'perro' });
  before.tr.start();
  before.clock.advance(T.ANSWER_TIMEOUT); // keine Antwort: eine Minute Pause
  // Neu geladen: neue Uhr ab jetzt, die Wecker der alten Seite laufen nicht weiter.
  const after = setup({ storage, state, clock: fakeClock(before.clock.now()) });
  after.tr.start();
  assert.equal(after.sent.length, 0);
  assert.equal(secondsToNextRequest(after, 3600), 60);
  assert.deepEqual(storage.keys(), ['vokabeln-uebersetzen']);
});

test('Übersetzung: nimmt nur Antworten der Elternseite auf die offene Anfrage an', () => {
  const s = setup();
  const perro = s.add({ word: 'perro' });
  s.tr.start();
  const result = { art: 'uebersetzung', id: perro.id, ergebnis: RESULT };
  s.answer(result, { origin: 'https://fremd.example' });
  s.answer(result, { source: {} });
  s.answer({ ...result, id: 'anderes' });
  s.answer({ ...result, art: 'dokument' });
  assert.equal(M.findOwn(s.state, perro.id).translated, 'open');
  s.answer(result);
  assert.equal(M.findOwn(s.state, perro.id).translated, 'done');
});

test('Übersetzung: zu lange Eingabe wird nicht geschickt, sondern gilt als nicht übersetzbar', () => {
  const s = setup();
  const long = s.add({ word: 'a'.repeat(T.WORD_MAX + 1) });
  const perro = s.add({ word: 'perro' });
  s.tr.start();
  assert.deepEqual(s.ids(), [perro.id]);
  s.answer({ art: 'uebersetzung', id: perro.id, ergebnis: RESULT });
  s.clock.advance(T.GAP);
  assert.equal(M.findOwn(s.state, long.id).translated, 'failed');
  assert.deepEqual(s.ids(), [perro.id]);
});

test('Übersetzung: eine zu lange Eingabe wird nach dem Ändern wieder angefragt', () => {
  const s = setup();
  const long = s.add({ word: 'x'.repeat(T.WORD_MAX + 1) });
  s.tr.start();
  assert.equal(s.sent.length, 0);
  assert.equal(M.findOwn(s.state, long.id).translated, 'failed');
  M.updateOwn(s.state, long.id, { word: 'hola' }, s.iso());
  assert.equal(M.findOwn(s.state, long.id).translated, 'open');
  s.clock.advance(10000);
  s.tr.kick();
  assert.deepEqual(s.sent.map((x) => x.message.wort), ['hola']);
});

test('Übersetzung: was die Gegenseite abweist, wird nicht geschickt (@ auch nach NFKC, Steuer- und Formatzeichen, Zeilentrenner, über 60 Codepunkte)', () => {
  const cp = (n) => String.fromCodePoint(n);
  const s = setup();
  const sixty = 'a'.repeat(T.WORD_MAX - 1) + cp(0x1f600); // 60 Codepunkte, aber 61 UTF-16-Einheiten
  const ok = s.add({ word: sixty });
  // Wie aus einer eingelesenen Sicherung oder dem Abgleich, also ohne die Bereinigung des Eingabefelds.
  const words = [
    'perro@gato', `${cp(0xff20)}notas`, `hola${cp(0xfe6b)}`, // @, Vollbreiten-@, kleines @
    `ho${cp(0x200b)}la`, `hola${cp(0x202e)}`, `a${cp(0x85)}b`, // Cf, Cf, Cc
    `hola${cp(0x2028)}adiós`, `hola${cp(0x2029)}`, // Zeilen- und Absatztrenner
    'a'.repeat(T.WORD_MAX) + cp(0x1f600), // 61 Codepunkte
  ];
  const bad = words.map((word) => Object.assign(s.add({ word: 'x' }), { word }));
  bad.push(Object.assign(s.add({ de: 'x' }), { de: 'Haus@' }));
  s.tr.start();
  s.clock.advance(0);
  assert.deepEqual(s.sent.map((x) => x.message.wort), [sixty]);
  bad.forEach((rec, i) => assert.equal(M.findOwn(s.state, rec.id).translated, 'failed', `Fall ${i + 1}`));
  assert.equal(M.findOwn(s.state, ok.id).translated, 'open');
});
