/*
 * Speicher der Vokabel-App. Heute im Browser (localStorage), später auch auf einem Server:
 * Beide haben dieselbe asynchrone Schnittstelle.
 *
 *   load()            -> Promise<{ state, rev, warning? }>
 *   save(state, rev)  -> Promise<{ rev }>, rev ist der Stand, auf dem die Änderung beruht.
 *                        Hat inzwischen jemand anderes gespeichert (zweiter Tab, anderes Gerät),
 *                        lehnt save mit error.conflict = true ab. Dann neu laden, zusammenführen
 *                        (VokabelModel.merge) und mit der neuen rev noch einmal speichern.
 *
 * Die App teilt sich die Herkunft womöglich mit anderen Seiten. Sie liest und schreibt deshalb nur
 * Schlüssel, die mit „vokabeln-“ beginnen, und einmal ihren früheren Schlüssel „vokabeln.v1“.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VokabelStore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const KEY = 'vokabeln-v1';
  const OLD_KEY = 'vokabeln.v1'; // früherer Schlüssel: wird übernommen, solange der neue fehlt
  const NO_STORAGE = 'Dieser Browser erlaubt der Seite kein Speichern. Lernstand und eigene Vokabeln gehen beim Schließen verloren.';

  function conflict() {
    const err = new Error('Der Stand wurde inzwischen woanders gespeichert.');
    err.conflict = true;
    return err;
  }

  function createLocalStore(storage, model, vocab) {
    const fresh = () => model.normalize(model.emptyState(), vocab);

    function readRaw() {
      return storage.getItem(KEY);
    }

    // Stand unter dem früheren Schlüssel einmal übernehmen, dann den alten entfernen.
    function adoptOld() {
      const old = storage.getItem(OLD_KEY);
      if (!old) return null;
      storage.setItem(KEY, old);
      storage.removeItem(OLD_KEY);
      return old;
    }

    function revOf(raw) {
      if (!raw) return 0;
      try {
        const rev = JSON.parse(raw).rev;
        return Number.isInteger(rev) ? rev : 0;
      } catch (err) {
        return 0;
      }
    }

    async function load() {
      if (!storage) return { state: fresh(), rev: 0, warning: NO_STORAGE };
      let raw;
      try {
        raw = readRaw() || adoptOld();
      } catch (err) {
        return { state: fresh(), rev: 0, warning: NO_STORAGE };
      }
      if (!raw) return { state: fresh(), rev: 0 };
      try {
        const doc = JSON.parse(raw);
        return { state: model.normalize(doc.state, vocab), rev: revOf(raw) };
      } catch (err) {
        // Nicht stillschweigend überschreiben: Rohdaten unter eigenem Schlüssel aufheben.
        const rescue = KEY + '-defekt-' + Date.now();
        try {
          storage.setItem(rescue, raw);
          storage.removeItem(KEY);
        } catch (e) { /* kein Platz: Die Rohdaten bleiben, bis wieder gespeichert wird. */ }
        return {
          state: fresh(),
          rev: 0,
          warning: 'Der gespeicherte Stand war nicht lesbar. Die App beginnt leer; die alten Daten liegen im Browser unter „' + rescue + '“.',
        };
      }
    }

    async function save(state, rev) {
      if (!storage) throw new Error(NO_STORAGE);
      const current = revOf(readRaw());
      if (current !== rev) throw conflict();
      const next = current + 1;
      storage.setItem(KEY, JSON.stringify({ rev: next, state }));
      return { rev: next };
    }

    return { kind: 'local', key: KEY, load, save };
  }

  return { KEY, createLocalStore };
});
