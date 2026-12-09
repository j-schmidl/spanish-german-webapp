'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/model.js');
const { createLocalStore } = require('../js/store.js');

const VOCAB = new Function(`${fs.readFileSync(path.join(__dirname, '..', 'vocabulary.js'), 'utf8')}\nreturn vocabularyData;`)();
const T = (second) => new Date(Date.UTC(2026, 11, 9, 12, 0, second)).toISOString();
const baseId = (de) => VOCAB.find((v) => v.de === de).id;

function fresh(hotSize = 5) {
  const state = M.normalize(M.emptyState(), VOCAB);
  state.settings.hotSize = hotSize;
  return state;
}

const hot = (state, lang = 'es') => state.progress[lang].hot;

test('Grundwortschatz: jede Karte hat eine feste, eindeutige ID', () => {
  const ids = VOCAB.map((v) => v.id);
  assert.ok(ids.every((id) => /^g\d+$/.test(id)), 'jede ID hat die Form g<Zahl>');
  assert.equal(new Set(ids).size, ids.length, 'keine ID doppelt');
  assert.ok(VOCAB.every((v) => v.de && v.es && v.fr), 'jeder Eintrag hat alle drei Sprachen');
});

test('Hot-Rotation füllt sich aus dem Grundwortschatz von oben auf', () => {
  const s = fresh(5);
  assert.equal(M.nextHot(s, VOCAB, 'es', T(0)), 'g1');
  assert.deepEqual(hot(s), ['g1', 'g2', 'g3', 'g4', 'g5']);
  assert.equal(M.statusOf(s, 'es', 'g1'), 'hot');
  assert.equal(M.statusOf(s, 'es', 'g6'), 'new');
  assert.equal(M.statusOf(s, 'fr', 'g1'), 'new', 'jede Sprache hat ihren eigenen Lernstand');
});

test('„Kann ich“ nimmt die Karte heraus, sie kommt nie von selbst wieder', () => {
  const s = fresh(5);
  M.nextHot(s, VOCAB, 'es', T(0));
  M.markKnown(s, 'es', 'g1', T(1));
  assert.equal(M.statusOf(s, 'es', 'g1'), 'known');
  assert.equal(M.nextHot(s, VOCAB, 'es', T(2)), 'g2');
  assert.deepEqual(hot(s), ['g2', 'g3', 'g4', 'g5', 'g6'], 'die nächste neue Karte rückt nach');
  for (let i = 0; i < 200; i += 1) {
    const id = M.nextHot(s, VOCAB, 'es', T(3));
    assert.notEqual(id, 'g1');
    if (i % 3 === 0) M.againInRotation(s, 'es', id, T(4));
    else M.skipInRotation(s, 'es', id);
  }
  assert.ok(!hot(s).includes('g1'));
});

test('„Nochmal“ bringt die Karte nach drei anderen wieder, „Überspringen“ ans Ende', () => {
  const s = fresh(5);
  M.nextHot(s, VOCAB, 'es', T(0));
  M.againInRotation(s, 'es', 'g1', T(1));
  assert.deepEqual(hot(s), ['g2', 'g3', 'g4', 'g1', 'g5']);
  assert.equal(s.progress.es.cards.g1.x, 1);
  M.skipInRotation(s, 'es', 'g2');
  assert.deepEqual(hot(s), ['g3', 'g4', 'g1', 'g5', 'g2']);
  assert.equal(M.statusOf(s, 'es', 'g2'), 'hot', 'Überspringen ändert den Status nicht');
});

test('Eigene Vokabel kommt ganz oben in die Hot-Rotation, auch wenn sie voll ist', () => {
  const s = fresh(5);
  M.nextHot(s, VOCAB, 'es', T(0));
  const rec = M.addOwn(s, 'es', { word: ' la  madrugada ', de: 'die Morgendämmerung' }, T(1));
  assert.equal(rec.word, 'la madrugada', 'Leerzeichen werden bereinigt');
  assert.equal(rec.translated, 'manual');
  assert.equal(hot(s)[0], rec.id);
  assert.equal(hot(s).length, 6);
  assert.deepEqual(M.refill(s, VOCAB, 'es', T(2)), [], 'über der Größe rückt nichts nach');
  M.markKnown(s, 'es', 'g1', T(3));
  M.markKnown(s, 'es', 'g2', T(4));
  assert.deepEqual(M.refill(s, VOCAB, 'es', T(5)), ['g6'], 'erst unter der Größe wieder');
});

test('Eigene Vokabel ohne Übersetzung wartet und kommt nach dem Ergänzen ganz nach oben', () => {
  const s = fresh(3);
  M.nextHot(s, VOCAB, 'es', T(0));
  const rec = M.addOwn(s, 'es', { word: 'madrugar' }, T(1));
  assert.equal(rec.translated, 'open');
  assert.ok(!hot(s).includes(rec.id));
  assert.equal(M.counts(s, VOCAB, 'es').incomplete, 1);
  assert.ok(!M.deck(s, VOCAB, 'es', { type: 'own' }).length, 'unvollständige Karten liegen in keinem Stapel');
  M.updateOwn(s, rec.id, { de: 'früh aufstehen' }, T(2));
  assert.equal(hot(s)[0], rec.id);
  assert.equal(rec.translated, 'manual');
  M.updateOwn(s, rec.id, { de: '' }, T(3));
  assert.ok(!hot(s).includes(rec.id), 'wird sie wieder unvollständig, verlässt sie die Rotation');
  assert.throws(() => M.updateOwn(s, rec.id, { word: '' }, T(4)), /mindestens eine Seite/);
  assert.throws(() => M.addOwn(s, 'es', { word: '  ' }, T(5)), /mindestens eine Seite/);
});

test('Nachschub: eigene neue Karten vor dem Grundwortschatz, die neuesten zuerst', () => {
  const s = fresh(4);
  const a = M.addOwn(s, 'es', { word: 'uno', de: 'eins' }, T(1));
  const b = M.addOwn(s, 'es', { word: 'dos', de: 'zwei' }, T(2));
  M.setStatusMany(s, 'es', [a.id, b.id], 'new', T(3));
  assert.deepEqual(hot(s), []);
  M.refill(s, VOCAB, 'es', T(4));
  assert.deepEqual(hot(s), [b.id, a.id, 'g1', 'g2']);
});

test('Stapel „Neueste“: eigene zuerst, dann der Grundwortschatz von unten', () => {
  const s = fresh();
  const a = M.addOwn(s, 'es', { word: 'uno', de: 'eins' }, T(1));
  const b = M.addOwn(s, 'es', { word: 'dos', de: 'zwei' }, T(2));
  M.addOwn(s, 'es', { word: 'tres' }, T(3)); // unvollständig, fehlt im Stapel
  M.addOwn(s, 'fr', { word: 'quatre', de: 'vier' }, T(4)); // andere Sprache
  const ids = M.deck(s, VOCAB, 'es', { type: 'newest', n: 3 }).map((c) => c.id);
  assert.deepEqual(ids, [b.id, a.id, VOCAB[VOCAB.length - 1].id]);
  assert.equal(M.deck(s, VOCAB, 'es', { type: 'newest', n: 50 }).length, 50);
});

test('Stapel „Bereich“: Positionen ab 1, Ende eingeschlossen, auch verdreht', () => {
  const s = fresh();
  assert.deepEqual(M.deck(s, VOCAB, 'es', { type: 'range', from: 1, to: 3 }).map((c) => c.word), ['yo', 'tú', 'él']);
  assert.deepEqual(M.deck(s, VOCAB, 'es', { type: 'range', from: 3, to: 1 }).map((c) => c.id), ['g1', 'g2', 'g3']);
  assert.equal(M.deck(s, VOCAB, 'es', { type: 'range', from: 590, to: 9999 }).length, VOCAB.length - 589);
});

test('„Nochmal“ im Stapel legt die Karte in die Hot-Rotation, auch eine gekonnte', () => {
  const s = fresh(2);
  M.nextHot(s, VOCAB, 'es', T(0));
  M.markKnown(s, 'es', 'g10', T(1));
  M.againInDeck(s, 'es', 'g10', T(2));
  assert.equal(M.statusOf(s, 'es', 'g10'), 'hot');
  assert.deepEqual(hot(s), ['g1', 'g2', 'g10'], 'ans Ende, über die Größe hinaus');
  M.againInDeck(s, 'es', 'g1', T(3));
  assert.deepEqual(hot(s), ['g1', 'g2', 'g10'], 'schon drin: Platz bleibt');
});

test('Stapel „Gekonnte“: die am längsten gekonnten zuerst', () => {
  const s = fresh();
  M.markKnown(s, 'es', 'g7', T(5));
  M.markKnown(s, 'es', 'g3', T(9));
  M.markKnown(s, 'es', 'g5', T(1));
  assert.deepEqual(M.deck(s, VOCAB, 'es', { type: 'known' }).map((c) => c.id), ['g5', 'g7', 'g3']);
});

test('Status von Hand: Hot ganz nach vorn, viele auf einmal', () => {
  const s = fresh(3);
  M.nextHot(s, VOCAB, 'es', T(0));
  M.setStatus(s, 'es', 'g100', 'hot', T(1), { front: true });
  assert.deepEqual(hot(s), ['g100', 'g1', 'g2', 'g3']);
  M.setStatusMany(s, 'es', ['g1', 'g2', 'g3'], 'known', T(2));
  assert.deepEqual(hot(s), ['g100']);
  assert.deepEqual(M.counts(s, VOCAB, 'es'), { total: VOCAB.length, new: VOCAB.length - 4, hot: 1, known: 3, own: 0, incomplete: 0 });
  assert.throws(() => M.setStatus(s, 'es', 'g1', 'vielleicht', T(3)), /Unbekannter Status/);
});

test('Ähnliche Einträge: Artikel, Groß- und Kleinschreibung und Akzente zählen nicht', () => {
  const s = fresh();
  const words = (fields) => M.findSimilar(s, VOCAB, 'es', fields).map((c) => c.word);
  assert.ok(words({ word: 'La Tormenta' }).includes('tormenta'));
  assert.ok(words({ word: 'manana' }).includes('mañana'));
  assert.ok(words({ de: 'das Haus' }).length >= 1);
  assert.deepEqual(words({ word: 'xyzzy' }), []);
  assert.deepEqual(words({}), []);
});

test('Löschen: raus aus Rotation und Lernstand, ein Grabstein bleibt', () => {
  const s = fresh();
  const rec = M.addOwn(s, 'es', { word: 'uno', de: 'eins', note: 'privat' }, T(1));
  M.deleteOwn(s, rec.id, T(2));
  assert.ok(!hot(s).includes(rec.id));
  assert.equal(s.progress.es.cards[rec.id], undefined);
  assert.deepEqual(s.own, [{ id: rec.id, lang: 'es', added: T(1), deleted: true, t: T(2) }], 'Grabstein ohne Inhalt');
  assert.equal(M.cardsFor(s, VOCAB, 'es').length, VOCAB.length);
});

test('Zusammenführen: je Eintrag gewinnt der neuere Stand, Inhalt und Lernstand getrennt', () => {
  const phone = fresh();
  const mac = M.normalize(JSON.parse(JSON.stringify(phone)), VOCAB);
  const card = M.addOwn(phone, 'es', { word: 'madrugar' }, T(1));
  const copy = JSON.parse(JSON.stringify(phone));
  M.markKnown(phone, 'es', 'g4', T(2));          // Handy: Lernstand
  const onMac = M.normalize(copy, VOCAB);
  M.updateOwn(onMac, card.id, { de: 'früh aufstehen' }, T(3)); // Mac: Übersetzung
  M.markKnown(onMac, 'es', 'g5', T(4));
  M.markKnown(mac, 'es', 'g4', T(0));             // älterer Stand derselben Karte
  M.setStatus(mac, 'es', 'g4', 'new', T(1));

  const merged = M.merge(phone, onMac, VOCAB);
  assert.equal(M.findOwn(merged, card.id).de, 'früh aufstehen', 'Übersetzung vom Mac kommt an');
  assert.equal(M.statusOf(merged, 'es', 'g4'), 'known', 'Lernstand vom Handy bleibt');
  assert.equal(M.statusOf(merged, 'es', 'g5'), 'known');
  assert.equal(M.statusOf(merged, 'es', card.id), 'hot', 'ergänzte Karte liegt in der Rotation');
  assert.equal(M.statusOf(M.merge(mac, phone, VOCAB), 'es', 'g4'), 'known', 'neuerer Stand gewinnt in beide Richtungen');
});

test('Zusammenführen: Gelöschtes kommt nicht zurück, Grabsteine wandern mit', () => {
  const a = fresh();
  const rec = M.addOwn(a, 'es', { word: 'uno', de: 'eins' }, T(1));
  const b = M.normalize(JSON.parse(JSON.stringify(a)), VOCAB);
  M.deleteOwn(a, rec.id, T(2));
  const merged = M.merge(a, b, VOCAB);
  assert.equal(M.findOwn(merged, rec.id), null);
  assert.ok(!merged.progress.es.hot.includes(rec.id));
  assert.equal(merged.progress.es.cards[rec.id], undefined);
  const other = M.merge(b, a, VOCAB);
  assert.equal(M.findOwn(other, rec.id), null, 'auch wenn der Grabstein von außen kommt');
});

test('Zusammenführen lehnt fremde Dateien ab und lässt unbekannte Felder stehen', () => {
  const s = fresh();
  assert.throws(() => M.merge(s, { foo: 1 }, VOCAB), /keine Sicherung/);
  assert.throws(() => M.merge(s, { version: 2, own: [], progress: {} }, VOCAB), /keine Sicherung/);
  assert.throws(() => M.merge(s, { version: 1, own: [{ id: 1 }], progress: {} }, VOCAB), /beschädigt/);
  const incoming = fresh();
  const rec = M.addOwn(incoming, 'es', { word: 'hablar', de: 'sprechen' }, T(1));
  rec.pos = 'Verb';
  rec.lemma = 'hablar';
  const merged = M.merge(s, JSON.parse(JSON.stringify(incoming)), VOCAB);
  assert.equal(M.findOwn(merged, rec.id).pos, 'Verb');
  assert.equal(M.findOwn(merged, rec.id).lemma, 'hablar');
});

test('normalize repariert kaputte Stände', () => {
  const s = M.normalize({
    settings: { lang: 'xx', hotSize: 'viel', direction: 'quer' },
    own: [null, { id: 'u1', lang: 'es', word: 'a', de: 'b', added: T(1) }, { id: 'u2', lang: 'zz' }],
    progress: { es: { hot: ['g1', 'g1', 'gibtsnicht', 'g2', 'u1'], cards: { g1: { s: 'hot' }, g2: { s: 'known' }, g3: { s: 'hot' }, u1: { s: 'hot' }, g9: null } } },
  }, VOCAB);
  assert.deepEqual(s.settings, M.DEFAULTS);
  assert.deepEqual(s.own.map((o) => o.id), ['u1']);
  assert.deepEqual(s.progress.es.hot, ['g1', 'u1', 'g3'], 'nur Karten mit Status hot, jede einmal');
  assert.equal(s.progress.es.cards.g9, undefined);
  assert.deepEqual(s.progress.fr, { hot: [], cards: {} });
});

test('Speicher: lädt, speichert mit Version und erkennt fremde Änderungen', async () => {
  const data = new Map();
  const storage = { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) };
  const tab1 = createLocalStore(storage, M, VOCAB);
  const tab2 = createLocalStore(storage, M, VOCAB);
  const first = await tab1.load();
  assert.equal(first.rev, 0);
  M.addOwn(first.state, 'es', { word: 'uno', de: 'eins' }, T(1));
  const { rev } = await tab1.save(first.state, first.rev);
  assert.equal(rev, 1);
  const second = await tab2.load();
  assert.equal(second.state.own.length, 1);
  await tab2.save(second.state, second.rev);
  await assert.rejects(tab1.save(first.state, rev), (err) => err.conflict === true, 'veraltete Version wird abgelehnt');
});

test('Speicher: Unlesbares wird nicht überschrieben, sondern aufgehoben', async () => {
  const data = new Map([['vokabeln-v1', '{kaputt']]);
  const storage = { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) };
  const loaded = await createLocalStore(storage, M, VOCAB).load();
  assert.match(loaded.warning, /nicht lesbar/);
  const rescued = [...data.keys()].find((k) => k.startsWith('vokabeln-v1-defekt-'));
  assert.equal(data.get(rescued), '{kaputt');
  assert.ok(!data.has('vokabeln-v1'));
});

test('Speicher: nur eigene Schlüssel; der frühere Schlüssel wird einmal übernommen', async () => {
  const before = fresh();
  M.addOwn(before, 'es', { word: 'uno', de: 'eins' }, T(1));
  const data = new Map([['vokabeln.v1', JSON.stringify({ rev: 3, state: before })], ['andere-app', 'nicht anfassen']]);
  const touched = new Set();
  const storage = {
    getItem: (k) => { touched.add(k); return data.has(k) ? data.get(k) : null; },
    setItem: (k, v) => { touched.add(k); data.set(k, String(v)); },
    removeItem: (k) => { touched.add(k); data.delete(k); },
  };
  const store = createLocalStore(storage, M, VOCAB);
  const loaded = await store.load();
  assert.equal(loaded.rev, 3);
  assert.deepEqual(loaded.state.own.map((o) => o.word), ['uno']);
  assert.ok(data.has('vokabeln-v1') && !data.has('vokabeln.v1'), 'Stand ist umgezogen');
  await store.save(loaded.state, loaded.rev);
  assert.equal(JSON.parse(data.get('vokabeln-v1')).rev, 4);
  assert.equal(data.get('andere-app'), 'nicht anfassen');
  assert.deepEqual([...touched].filter((k) => !k.startsWith('vokabeln-') && k !== 'vokabeln.v1'), [], 'keine fremden Schlüssel');
});

test('Speicher ohne localStorage: App läuft, warnt aber', async () => {
  const loaded = await createLocalStore(null, M, VOCAB).load();
  assert.match(loaded.warning, /kein Speichern/);
  assert.equal(loaded.state.settings.lang, 'es');
});
