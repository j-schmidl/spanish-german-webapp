/*
 * Abgleich mit einer einbettenden Seite per postMessage. Die App arbeitet immer mit ihrer lokalen
 * Kopie. Ist sie eingebettet und antwortet die Elternseite, gleicht sie im Hintergrund ab; ohne
 * Antwort bleibt sie benutzbar und holt den Abgleich später nach. Die App sieht dabei nie ein
 * Token: Anmeldung und Speicher sind Sache der Elternseite.
 *
 * Nachrichten (Feld art), nur mit der eingestellten Herkunft und nur mit window.parent:
 *   App -> Eltern  { art: 'laden' }                           Stand anfordern
 *   Eltern -> App  { art: 'dokument', dokument, version }     dokument null: es gibt noch keinen.
 *                                                             Darf auch unaufgefordert kommen.
 *   App -> Eltern  { art: 'speichern', dokument, version }    version: Stand, auf dem die Änderung beruht
 *   Eltern -> App  { art: 'gespeichert', version }
 *   Eltern -> App  { art: 'konflikt', dokument, version }     zusammenführen, erneut speichern
 *   Eltern -> App  { art: 'fehler', grund }                   etwa abgemeldet; später erneut versuchen
 * Andere Nachrichten werden ignoriert.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VokabelSync = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ANSWER_TIMEOUT = 15000; // so lange auf eine Antwort warten
  const RETRY_AFTER = 30000;    // danach erneut versuchen, solange etwas offen ist
  const DEBOUNCE = 800;         // Änderungen kurz sammeln, dann speichern

  // opts: parent (Fenster der Elternseite), parentOrigin, model (VokabelModel),
  //   getState() -> lokaler Stand, applyRemote(dokument) -> zusammengeführter Stand (speichert lokal),
  //   onStatus(status, detail): verbinde | ausstehend | abgeglichen | getrennt,
  //   timers (für Tests): { set(fn, ms), clear(id) }
  function createParentSync(opts) {
    const { parent, parentOrigin, model, getState, applyRemote, onStatus } = opts;
    const timers = opts.timers || {
      set: (fn, ms) => setTimeout(fn, ms),
      clear: (id) => clearTimeout(id),
    };
    let version = null;    // Stand der Elternseite, auf dem die nächste Änderung beruht
    let connected = false; // schon ein Dokument erhalten
    let localRev = 0;      // Zähler eigener Änderungen
    let syncedRev = 0;     // bis hierher ist abgeglichen
    let pending = null;    // offene Anfrage: { art, rev }
    let answerTimer = null;
    let pushTimer = null;
    let retryTimer = null;

    function status(name, detail) {
      if (onStatus) onStatus(name, detail ? String(detail).slice(0, 120) : '');
    }

    function send(message) {
      parent.postMessage(message, parentOrigin);
    }

    function expect(art, rev) {
      pending = { art, rev };
      timers.clear(answerTimer);
      answerTimer = timers.set(() => {
        pending = null;
        status('getrennt');
        retryLater();
      }, ANSWER_TIMEOUT);
    }

    function answered() {
      const was = pending;
      pending = null;
      timers.clear(answerTimer);
      timers.clear(retryTimer);
      return was;
    }

    function retryLater() {
      timers.clear(retryTimer);
      retryTimer = timers.set(() => {
        if (!connected) load();
        else if (localRev !== syncedRev) push();
      }, RETRY_AFTER);
    }

    function load() {
      if (pending) return;
      send({ art: 'laden' });
      expect('laden');
      if (!connected) status('verbinde');
    }

    function push() {
      timers.clear(pushTimer);
      if (pending || !connected || localRev === syncedRev) return;
      send({ art: 'speichern', dokument: getState(), version });
      expect('speichern', localRev);
      status('ausstehend');
    }

    function settled() {
      if (localRev === syncedRev) status('abgeglichen');
      else push();
    }

    // Fremdes Dokument übernehmen. Danach hochladen, wenn der eigene Stand mehr enthält.
    // Ist es unlesbar (etwa ein neueres Format), wird es nie überschrieben: später neu laden.
    function take(dokument, newVersion) {
      if (dokument == null) {
        version = newVersion === undefined ? null : newVersion;
        connected = true;
        localRev += 1; // noch nichts drüben: den lokalen Stand hochladen
        return settled();
      }
      let merged;
      try {
        merged = applyRemote(dokument);
      } catch (err) {
        connected = false;
        status('getrennt', 'Antwort nicht lesbar');
        retryLater();
        return undefined;
      }
      version = newVersion === undefined ? null : newVersion;
      connected = true;
      if (model.sameData(merged, dokument)) syncedRev = localRev;
      else if (localRev === syncedRev) localRev += 1;
      return settled();
    }

    function receive(event) {
      if (event.origin !== parentOrigin || event.source !== parent) return;
      const message = event.data;
      if (!message || typeof message !== 'object' || typeof message.art !== 'string') return;
      if (message.art === 'dokument') {
        if (pending && pending.art === 'laden') answered();
        take(message.dokument, message.version);
      } else if (message.art === 'gespeichert') {
        const was = answered();
        version = message.version === undefined ? null : message.version;
        if (was && was.art === 'speichern') syncedRev = was.rev;
        settled();
      } else if (message.art === 'konflikt') {
        answered();
        take(message.dokument, message.version);
      } else if (message.art === 'fehler') {
        answered();
        status('getrennt', message.grund);
        retryLater();
      }
    }

    // Eigene Änderung, schon lokal gespeichert: kurz sammeln, dann abgleichen.
    function changed() {
      localRev += 1;
      if (!connected) return;
      status('ausstehend');
      timers.clear(pushTimer);
      pushTimer = timers.set(push, DEBOUNCE);
    }

    return {
      start: load,
      refresh: load,
      changed,
      receive,
    };
  }

  return { createParentSync, ANSWER_TIMEOUT, RETRY_AFTER, DEBOUNCE };
});
