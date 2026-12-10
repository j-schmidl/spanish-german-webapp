/*
 * Übersetzung eigener Vokabeln über die einbettende Seite, per postMessage wie der Abgleich.
 * Fehlt einer eigenen Vokabel eine Seite, fragt die App die Elternseite nach einer Übersetzung.
 * Ins Dokument schreibt nur die App, die Elternseite reicht Anfrage und Antwort nur weiter.
 *
 * Nachrichten (Feld art), nur mit der eingestellten Herkunft und nur mit window.parent:
 *   App -> Eltern  { art: 'uebersetzen', id, wort, sprache, von }
 *                  wort: die vorhandene Seite, 1 bis 60 Codepunkte, ohne Steuer- und Formatzeichen
 *                  (Cc, Cf), ohne Zeilentrenner und ohne @, auch nicht nach NFKC (U+FF20, U+FE6B).
 *                  Solche Eingaben weist die Gegenseite ab; die App schickt sie gar nicht erst,
 *                  die Vokabel gilt gleich als nicht übersetzbar.
 *                  sprache: Sprache der Karte; von: Sprache von wort, also sprache oder 'de'
 *   Eltern -> App  { art: 'uebersetzung', id, ergebnis }
 *                  ergebnis: word, de, pos, article, lemma, example, example_de
 *   Eltern -> App  { art: 'uebersetzung', id, fehler, wiederholen }
 *                  wiederholen false: Es liegt an der Eingabe. Die Vokabel gilt als nicht
 *                  übersetzbar, bis sie geändert wird. Sonst später erneut versuchen.
 *
 * Grenzen, damit die Gegenseite nicht überlastet wird:
 *   - immer nur eine Anfrage, mindestens 3 Sekunden Abstand, die neuesten Vokabeln zuerst;
 *   - höchstens 100 Anfragen je Gerät und Tag und höchstens 5 je Vokabel und Tag;
 *   - antwortet die Elternseite nicht binnen 35 Sekunden oder soll es später erneut versucht
 *     werden, pausiert die ganze Warteschlange: 1, 5, 15, dann 60 Minuten, bis wieder eine
 *     Anfrage klappt.
 * Zähler und Pause liegen im Browser unter „vokabeln-uebersetzen“ und überstehen ein Neuladen.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VokabelTranslate = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const KEY = 'vokabeln-uebersetzen';
  const GAP = 3000;              // Mindestabstand zwischen zwei Anfragen
  const ANSWER_TIMEOUT = 35000;  // so lange auf eine Antwort warten; die Elternseite wartet selbst 30
  const MAX_PER_DAY = 100;       // Anfragen je Gerät und Tag
  const MAX_TRIES = 5;           // Anfragen je Vokabel und Tag
  const PAUSES = [60000, 300000, 900000, 3600000]; // 1, 5, 15, dann 60 Minuten
  const WORD_MAX = 60;           // Codepunkte
  // Steuer- und Formatzeichen sowie Zeilentrenner; \n und \r gehören zu Cc.
  const FORBIDDEN = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u;

  function validWord(word) {
    if (typeof word !== 'string') return false;
    const length = [...word].length;
    return length >= 1 && length <= WORD_MAX && !FORBIDDEN.test(word)
      && !word.normalize('NFKC').includes('@'); // NFKC macht aus U+FF20 und U+FE6B ein @
  }

  // opts: parent (Fenster der Elternseite), parentOrigin, model (VokabelModel),
  //   languages: Sprachen, die die Gegenseite übersetzt, getState() -> Stand,
  //   apply(id, ergebnis, t) und fail(id, t): übernehmen oder vermerken, true wenn geschehen,
  //   storage (localStorage oder null), onStatus({ open, busy, pausedUntil, limit }),
  //   für Tests: now() -> Millisekunden, timers { set(fn, ms), clear(id) }
  function createTranslator(opts) {
    const { parent, parentOrigin, model, languages, getState, apply, fail, storage, onStatus } = opts;
    const now = opts.now || (() => Date.now());
    const timers = opts.timers || {
      set: (fn, ms) => setTimeout(fn, ms),
      clear: (id) => clearTimeout(id),
    };
    let started = false;
    let pending = null;      // offene Anfrage: { id, t }
    let answerTimer = null;
    let wakeTimer = null;
    let lastSent = -Infinity;
    // Vokabeln, die so nicht geschickt werden können, je Stand (id@t): Nach einer Änderung zählt der
    // neue Stand wieder.
    const invalid = new Set();

    function day(ms) {
      const d = new Date(ms);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function untilTomorrow(ms) {
      const d = new Date(ms);
      return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 1).getTime() - ms;
    }

    // Zähler und Pause, bei jedem Schritt frisch gelesen: Ein zweiter Tab zählt mit.
    function readBook() {
      let data = null;
      try {
        data = storage ? JSON.parse(storage.getItem(KEY)) : null;
      } catch (err) {
        data = null;
      }
      const ok = !!data && typeof data === 'object';
      const num = (value) => (ok && Number.isFinite(value) ? value : 0);
      const book = {
        day: ok && typeof data.day === 'string' ? data.day : '',
        count: num(data && data.count),
        tries: ok && data.tries && typeof data.tries === 'object' ? data.tries : {},
        pauseUntil: num(data && data.pauseUntil),
        pauseStep: num(data && data.pauseStep),
      };
      if (book.day !== day(now())) {
        book.day = day(now());
        book.count = 0;
        book.tries = {};
      }
      return book;
    }

    function writeBook(book) {
      try {
        if (storage) storage.setItem(KEY, JSON.stringify(book));
      } catch (err) {
        // Dann gelten Zähler und Pause nur bis zum Neuladen.
      }
    }

    // Alle Vokabeln, die auf eine Übersetzung warten, die neueste zuerst.
    function waiting() {
      return getState().own
        .filter((rec) => languages.includes(rec.lang) && model.translationInput(rec) && !invalid.has(`${rec.id}@${rec.t}`))
        .sort((a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : 0));
    }

    function report(book, open) {
      if (!onStatus) return;
      const t = now();
      onStatus({
        open,
        busy: !!pending,
        pausedUntil: book.pauseUntil > t ? book.pauseUntil : 0,
        limit: book.count >= MAX_PER_DAY,
      });
    }

    function wake(ms) {
      timers.clear(wakeTimer);
      wakeTimer = timers.set(kick, Math.max(0, ms));
    }

    function pause(book) {
      book.pauseUntil = now() + PAUSES[Math.min(book.pauseStep, PAUSES.length - 1)];
      book.pauseStep += 1;
    }

    // Schickt die nächste Anfrage, wenn eine fällig ist, sonst stellt es den Wecker.
    function kick() {
      if (!started || pending) return;
      timers.clear(wakeTimer);
      const book = readBook();
      const all = waiting();
      const open = all.filter((rec) => (book.tries[rec.id] || 0) < MAX_TRIES);
      const t = now();
      report(book, all.length);
      if (!all.length) return;
      if (!open.length) return wake(untilTomorrow(t)); // für heute genug versucht
      if (book.pauseUntil > t) return wake(book.pauseUntil - t);
      if (book.count >= MAX_PER_DAY) return wake(untilTomorrow(t));
      if (t - lastSent < GAP) return wake(GAP - (t - lastSent));
      const rec = open[0];
      const input = model.translationInput(rec);
      if (!validWord(input.wort)) {
        invalid.add(`${rec.id}@${rec.t}`);
        fail(rec.id, rec.t);
        return wake(0);
      }
      pending = { id: rec.id, t: rec.t };
      lastSent = t;
      book.count += 1;
      book.tries[rec.id] = (book.tries[rec.id] || 0) + 1;
      writeBook(book);
      parent.postMessage({ art: 'uebersetzen', id: rec.id, wort: input.wort, sprache: input.sprache, von: input.von }, parentOrigin);
      answerTimer = timers.set(() => {
        pending = null;
        const late = readBook();
        pause(late);
        writeBook(late);
        kick();
      }, ANSWER_TIMEOUT);
      report(book, all.length);
    }

    function receive(event) {
      if (event.origin !== parentOrigin || event.source !== parent) return;
      const message = event.data;
      if (!message || typeof message !== 'object' || message.art !== 'uebersetzung') return;
      if (!pending || message.id !== pending.id) return; // zu spät oder nicht angefragt
      const was = pending;
      pending = null;
      timers.clear(answerTimer);
      const book = readBook();
      const result = message.ergebnis && typeof message.ergebnis === 'object' ? message.ergebnis : null;
      if (result || message.wiederholen === false) {
        book.pauseUntil = 0;
        book.pauseStep = 0;
      } else {
        pause(book);
      }
      writeBook(book);
      if (result) apply(was.id, result, was.t);
      else if (message.wiederholen === false) fail(was.id, was.t);
      kick();
    }

    return {
      // Erst nach dem ersten Abgleich starten: Dann kennt die App, was andere Geräte schon übersetzt haben.
      start() {
        started = true;
        kick();
      },
      kick,
      receive,
    };
  }

  return { createTranslator, KEY, GAP, ANSWER_TIMEOUT, MAX_PER_DAY, MAX_TRIES, PAUSES, WORD_MAX };
});
