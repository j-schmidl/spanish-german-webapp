/*
 * Lernlogik der Vokabel-App: reine Funktionen ohne DOM. Sie laufen im Browser
 * (als window.VokabelModel) und unter node in den Tests (module.exports).
 *
 * Gespeichert wird ein JSON-Dokument:
 *   version   Format des Dokuments, heute 1
 *   settings  Sprache, Richtung, Größe der Hot-Rotation, Größe des Stapels „Neueste“
 *   own       eigene Vokabeln. Inhalt mit eigenem Zeitstempel t:
 *             { id, lang, word, de, note, added, t, translated, deleted? }
 *             translated: 'manual' (beide Seiten eingetragen), 'open' (wartet auf Übersetzung),
 *             'done' (übersetzt), 'failed' (nicht übersetzbar, bis die Vokabel geändert wird).
 *             Optional, von der Übersetzung gefüllt: pos (Wortart), article, lemma (Grundform),
 *             example, example_de. Unbekannte Felder bleiben beim Laden und Zusammenführen erhalten.
 *   progress  Lernstand je Sprache, getrennt vom Inhalt und mit eigenem Zeitstempel t:
 *             hot   Reihenfolge der Hot-Rotation, vorne = als Nächstes
 *             cards { [id]: { s: 'new' | 'hot' | 'known', t, n: gesehen, x: „Nochmal“ } }
 * Beim Zusammenführen zweier Stände gewinnt je Eintrag der neuere Zeitstempel, für Inhalt und
 * Lernstand getrennt. Gelöschte eigene Vokabeln bleiben als Grabstein (deleted, t) stehen.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VokabelModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VERSION = 1;
  const LANGS = ['es', 'fr'];
  const DIRECTIONS = ['lang_to_de', 'de_to_lang'];
  const STATUSES = ['new', 'hot', 'known'];
  const DEFAULTS = { lang: 'es', direction: 'lang_to_de', hotSize: 20, newestSize: 50 };
  const AGAIN_GAP = 3; // „Nochmal“: Die Karte kommt nach so vielen anderen wieder.

  function emptyState() {
    const progress = {};
    for (const lang of LANGS) progress[lang] = { hot: [], cards: {} };
    return { version: VERSION, settings: { ...DEFAULTS }, own: [], progress };
  }

  function newId() {
    return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function clampInt(value, min, max, fallback) {
    const n = parseInt(value, 10);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function clean(value) {
    return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  }

  function isObject(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function isComplete(card) {
    return !!(card && card.word && card.de);
  }

  /* ---------- Karten ---------- */

  // Alle Karten einer Sprache in fester Reihenfolge: erst der Grundwortschatz in der Reihenfolge der
  // Datei (oben alt, unten neu), dann die eigenen nach Eintragsdatum. nr ist die Position ab 1;
  // danach richten sich die Stapel „Bereich“ und „Neueste“.
  function cardsFor(state, vocab, lang) {
    const cards = [];
    for (const v of vocab) {
      if (!v.id || !v[lang] || !v.de) continue;
      cards.push({ id: v.id, lang, word: v[lang], de: v.de, note: '', own: false, added: null });
    }
    const own = state.own
      .filter((o) => o.lang === lang && !o.deleted)
      .sort((a, b) => (a.added < b.added ? -1 : a.added > b.added ? 1 : 0));
    for (const o of own) {
      cards.push({
        id: o.id, lang, word: o.word || '', de: o.de || '', note: o.note || '', own: true, added: o.added,
        example: o.example || '', example_de: o.example_de || '', lemma: o.lemma || '', translated: o.translated || '',
      });
    }
    cards.forEach((card, i) => { card.nr = i + 1; });
    return cards;
  }

  /* ---------- Lernstand ---------- */

  function progressOf(state, lang) {
    if (!isObject(state.progress[lang])) state.progress[lang] = { hot: [], cards: {} };
    return state.progress[lang];
  }

  function statusOf(state, lang, id) {
    const rec = progressOf(state, lang).cards[id];
    return rec ? rec.s : 'new';
  }

  function record(p, id, now) {
    if (!p.cards[id]) p.cards[id] = { s: 'new', t: now, n: 0, x: 0 };
    return p.cards[id];
  }

  // Setzt den Status und hält die Hot-Rotation passend: Sie enthält genau die Karten mit Status hot.
  // opts.front legt die Karte an die Spitze der Rotation, sonst kommt sie ans Ende.
  function setStatus(state, lang, id, status, now, opts) {
    if (!STATUSES.includes(status)) throw new Error('Unbekannter Status: ' + status);
    const p = progressOf(state, lang);
    const rec = record(p, id, now);
    rec.s = status;
    rec.t = now;
    const i = p.hot.indexOf(id);
    if (status !== 'hot') {
      if (i >= 0) p.hot.splice(i, 1);
      return;
    }
    const front = !!(opts && opts.front);
    if (i >= 0 && !front) return;
    if (i >= 0) p.hot.splice(i, 1);
    if (front) p.hot.unshift(id);
    else p.hot.push(id);
  }

  function setStatusMany(state, lang, ids, status, now) {
    for (const id of ids) setStatus(state, lang, id, status, now);
  }

  // Reihenfolge, in der neue Karten in die Hot-Rotation nachrücken:
  // erst die eigenen (die neuesten zuerst), dann der Grundwortschatz von oben.
  function inflow(cards) {
    return cards.filter((c) => c.own).reverse().concat(cards.filter((c) => !c.own));
  }

  // Füllt die Hot-Rotation bis zur eingestellten Größe mit neuen Karten auf. Liegen mehr Karten
  // drin (selbst hineingelegt), kommt nichts dazu. Gibt die IDs der nachgerückten Karten zurück.
  function refill(state, vocab, lang, now) {
    const p = progressOf(state, lang);
    const size = state.settings.hotSize;
    const added = [];
    if (p.hot.length >= size) return added;
    for (const card of inflow(cardsFor(state, vocab, lang))) {
      if (p.hot.length >= size) break;
      if (!isComplete(card) || statusOf(state, lang, card.id) !== 'new') continue;
      setStatus(state, lang, card.id, 'hot', now);
      added.push(card.id);
    }
    return added;
  }

  // Nächste Karte der Hot-Rotation, nach dem Auffüllen; null, wenn nichts mehr zu lernen ist.
  function nextHot(state, vocab, lang, now) {
    refill(state, vocab, lang, now);
    const p = progressOf(state, lang);
    return p.hot.length ? p.hot[0] : null;
  }

  // „Kann ich“: Die Karte verlässt die Hot-Rotation und kommt von selbst nicht wieder.
  function markKnown(state, lang, id, now) {
    record(progressOf(state, lang), id, now).n += 1;
    setStatus(state, lang, id, 'known', now);
  }

  // „Nochmal“ in der Hot-Rotation: Die Karte kommt nach AGAIN_GAP anderen Karten wieder.
  function againInRotation(state, lang, id, now) {
    const p = progressOf(state, lang);
    const rec = record(p, id, now);
    rec.n += 1;
    rec.x += 1;
    rec.s = 'hot';
    rec.t = now;
    const i = p.hot.indexOf(id);
    if (i >= 0) p.hot.splice(i, 1);
    p.hot.splice(Math.min(AGAIN_GAP, p.hot.length), 0, id);
  }

  // „Überspringen“ in der Hot-Rotation: ans Ende, ohne Bewertung.
  function skipInRotation(state, lang, id) {
    const p = progressOf(state, lang);
    const i = p.hot.indexOf(id);
    if (i < 0) return;
    p.hot.splice(i, 1);
    p.hot.push(id);
  }

  // „Nochmal“ in einem Stapel: Die Karte kommt in die Hot-Rotation (ans Ende, wenn sie noch nicht
  // drin ist), auch eine schon gekonnte.
  function againInDeck(state, lang, id, now) {
    const rec = record(progressOf(state, lang), id, now);
    rec.n += 1;
    rec.x += 1;
    setStatus(state, lang, id, 'hot', now);
  }

  /* ---------- Stapel ---------- */

  // Karten zum Durchgehen, nur vollständige. spec.type:
  //   newest  die n neuesten, die neueste zuerst
  //   range   Positionen from bis to (ab 1, einschließlich)
  //   known   die gekonnten, die am längsten gekonnten zuerst
  //   own     die eigenen, die neueste zuerst
  function deck(state, vocab, lang, spec) {
    const cards = cardsFor(state, vocab, lang);
    const complete = cards.filter(isComplete);
    switch (spec.type) {
      case 'newest': {
        const n = clampInt(spec.n, 1, Math.max(1, complete.length), DEFAULTS.newestSize);
        return complete.slice().reverse().slice(0, n);
      }
      case 'range': {
        const from = clampInt(spec.from, 1, cards.length, 1);
        const to = clampInt(spec.to, 1, cards.length, cards.length);
        return complete.filter((c) => c.nr >= Math.min(from, to) && c.nr <= Math.max(from, to));
      }
      case 'known': {
        const p = progressOf(state, lang);
        return complete
          .filter((c) => statusOf(state, lang, c.id) === 'known')
          .sort((a, b) => (p.cards[a.id].t < p.cards[b.id].t ? -1 : p.cards[a.id].t > p.cards[b.id].t ? 1 : 0));
      }
      case 'own':
        return complete.filter((c) => c.own).reverse();
      default:
        throw new Error('Unbekannter Stapel: ' + spec.type);
    }
  }

  function counts(state, vocab, lang) {
    const c = { total: 0, new: 0, hot: 0, known: 0, own: 0, incomplete: 0 };
    for (const card of cardsFor(state, vocab, lang)) {
      c.total += 1;
      if (card.own) c.own += 1;
      if (!isComplete(card)) c.incomplete += 1;
      else c[statusOf(state, lang, card.id)] += 1;
    }
    return c;
  }

  /* ---------- Eigene Vokabeln ---------- */

  function findOwn(state, id) {
    return state.own.find((o) => o.id === id && !o.deleted) || null;
  }

  // Neue eigene Vokabel. Eine Seite reicht. Vollständige Karten kommen ganz oben in die
  // Hot-Rotation, auch wenn sie schon voll ist; unvollständige warten auf die Übersetzung.
  function addOwn(state, lang, fields, now, id) {
    if (!LANGS.includes(lang)) throw new Error('Unbekannte Sprache: ' + lang);
    const word = clean(fields.word);
    const de = clean(fields.de);
    if (!word && !de) throw new Error('Trag mindestens eine Seite ein.');
    const rec = {
      id: id || newId(), lang, word, de, note: clean(fields.note),
      added: now, t: now, translated: word && de ? 'manual' : 'open',
    };
    state.own.push(rec);
    if (word && de) setStatus(state, lang, rec.id, 'hot', now, { front: true });
    return rec;
  }

  // Ändert eine eigene Vokabel. Wird sie dadurch vollständig, kommt sie ganz oben in die Rotation.
  function updateOwn(state, id, fields, now) {
    const rec = findOwn(state, id);
    if (!rec) throw new Error('Diese Vokabel gibt es nicht mehr.');
    const word = 'word' in fields ? clean(fields.word) : rec.word;
    const de = 'de' in fields ? clean(fields.de) : rec.de;
    if (!word && !de) throw new Error('Trag mindestens eine Seite ein.');
    const wasComplete = !!(rec.word && rec.de);
    const changed = word !== rec.word || de !== rec.de;
    rec.word = word;
    rec.de = de;
    if ('note' in fields) rec.note = clean(fields.note);
    rec.t = now;
    const complete = !!(word && de);
    if (changed) rec.translated = complete ? 'manual' : 'open';
    const status = statusOf(state, rec.lang, id);
    if (complete && !wasComplete && status === 'new') setStatus(state, rec.lang, id, 'hot', now, { front: true });
    if (!complete && status !== 'new') setStatus(state, rec.lang, id, 'new', now);
    return rec;
  }

  // Löscht eine eigene Vokabel. Ein Grabstein mit Zeitstempel bleibt, damit sie beim Zusammenführen
  // mit einem älteren Stand nicht zurückkommt. Inhalt und Lernstand sind danach weg.
  function deleteOwn(state, id, now) {
    const rec = findOwn(state, id);
    if (!rec) return;
    const p = progressOf(state, rec.lang);
    const i = p.hot.indexOf(id);
    if (i >= 0) p.hot.splice(i, 1);
    delete p.cards[id];
    for (const key of Object.keys(rec)) {
      if (!['id', 'lang', 'added'].includes(key)) delete rec[key];
    }
    rec.deleted = true;
    rec.t = now;
  }

  /* ---------- Übersetzung ---------- */

  const TRANSLATION_FIELDS = ['word', 'de', 'pos', 'article', 'lemma', 'example', 'example_de'];
  const FIELD_MAX = 500;

  // Was von einer eigenen Vokabel übersetzt werden soll: die Seite, die da ist. null, wenn sie nicht
  // auf eine Übersetzung wartet.
  function translationInput(rec) {
    if (!rec || rec.deleted || rec.translated !== 'open' || (rec.word && rec.de)) return null;
    if (rec.word) return { wort: rec.word, sprache: rec.lang, von: rec.lang };
    if (rec.de) return { wort: rec.de, sprache: rec.lang, von: 'de' };
    return null;
  }

  // Übernimmt eine Übersetzung, aber nur, solange die Vokabel darauf wartet und seit der Anfrage
  // unverändert ist (t wie damals). Gefüllt werden nur leere Felder. Ist die Karte danach vollständig,
  // kommt sie ganz oben in die Hot-Rotation; sonst gilt sie als nicht übersetzbar. true: übernommen.
  function applyTranslation(state, id, result, sentT, now) {
    const rec = findOwn(state, id);
    if (!rec || rec.translated !== 'open' || rec.t !== sentT || !isObject(result)) return false;
    for (const field of TRANSLATION_FIELDS) {
      const value = typeof result[field] === 'string' ? clean(result[field]).slice(0, FIELD_MAX) : '';
      if (value && !rec[field]) rec[field] = value;
    }
    rec.t = now;
    const complete = !!(rec.word && rec.de);
    rec.translated = complete ? 'done' : 'failed';
    if (complete && statusOf(state, rec.lang, id) === 'new') setStatus(state, rec.lang, id, 'hot', now, { front: true });
    return true;
  }

  // Die Übersetzung scheitert an der Eingabe: Die Vokabel wartet nicht mehr darauf, bis sie geändert
  // wird. Nur, solange sie seit der Anfrage unverändert ist. true: vermerkt.
  function failTranslation(state, id, sentT, now) {
    const rec = findOwn(state, id);
    if (!rec || rec.translated !== 'open' || rec.t !== sentT) return false;
    rec.translated = 'failed';
    rec.t = now;
    return true;
  }

  /* ---------- Ähnliche Einträge ---------- */

  const ARTICLE = /^(el|la|los|las|un|una|unos|unas|lo|le|les|der|die|das|den|dem|des|ein|eine|einen|einem|einer) /;

  // Vergleichsschlüssel: ohne Groß/klein, Akzente, Satzzeichen, Klammern und Artikel am Anfang.
  function matchKey(value) {
    return clean(value)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/[¿?¡!.,;:"„“]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^l'/, '')
      .replace(ARTICLE, '');
  }

  // Vorhandene Karten mit gleichem Wort oder gleicher Übersetzung, höchstens limit Stück.
  function findSimilar(state, vocab, lang, fields, excludeId, limit) {
    const kw = matchKey(fields.word);
    const kd = matchKey(fields.de);
    if (!kw && !kd) return [];
    return cardsFor(state, vocab, lang)
      .filter((c) => c.id !== excludeId && ((kw && matchKey(c.word) === kw) || (kd && matchKey(c.de) === kd)))
      .slice(0, limit || 3);
  }

  /* ---------- Laden, Prüfen, Zusammenführen ---------- */

  // Repariert einen geladenen Stand: Vorgaben ergänzen, kaputte Einträge verwerfen, die
  // Hot-Rotation mit den Status abgleichen. Verändert und liefert den Stand.
  function normalize(state, vocab) {
    const s = isObject(state) ? state : emptyState();
    s.version = VERSION;
    s.settings = { ...DEFAULTS, ...(isObject(s.settings) ? s.settings : {}) };
    if (!LANGS.includes(s.settings.lang)) s.settings.lang = DEFAULTS.lang;
    if (!DIRECTIONS.includes(s.settings.direction)) s.settings.direction = DEFAULTS.direction;
    s.settings.hotSize = clampInt(s.settings.hotSize, 1, 500, DEFAULTS.hotSize);
    s.settings.newestSize = clampInt(s.settings.newestSize, 1, 100000, DEFAULTS.newestSize);
    s.own = (Array.isArray(s.own) ? s.own : []).filter((o) => isObject(o) && typeof o.id === 'string' && LANGS.includes(o.lang));
    for (const o of s.own) {
      if (typeof o.added !== 'string') o.added = typeof o.t === 'string' ? o.t : '';
      if (typeof o.t !== 'string') o.t = o.added;
    }
    if (!isObject(s.progress)) s.progress = {};
    for (const lang of LANGS) {
      const p = isObject(s.progress[lang]) ? s.progress[lang] : {};
      s.progress[lang] = p;
      if (!Array.isArray(p.hot)) p.hot = [];
      if (!isObject(p.cards)) p.cards = {};
      const valid = new Map(cardsFor(s, vocab, lang).map((c) => [c.id, c]));
      for (const [id, rec] of Object.entries(p.cards)) {
        const card = valid.get(id);
        if (!isObject(rec) || (!card && s.own.some((o) => o.id === id))) {
          delete p.cards[id]; // kaputt oder zu einer gelöschten eigenen Vokabel
          continue;
        }
        if (!STATUSES.includes(rec.s)) rec.s = 'new';
        if (typeof rec.t !== 'string') rec.t = '';
        rec.n = clampInt(rec.n, 0, 1e9, 0);
        rec.x = clampInt(rec.x, 0, 1e9, 0);
        if (card && rec.s === 'hot' && !isComplete(card)) rec.s = 'new';
      }
      const hot = [];
      const inHot = (id) => {
        const card = valid.get(id);
        const rec = p.cards[id];
        return card && isComplete(card) && rec && rec.s === 'hot' && !hot.includes(id);
      };
      for (const id of p.hot) if (inHot(id)) hot.push(id);
      for (const id of Object.keys(p.cards)) if (inHot(id)) hot.push(id);
      p.hot = hot;
    }
    return s;
  }

  // Prüft, ob ein Objekt eine Sicherung dieser App ist. Wirft einen Fehler mit lesbarer Meldung.
  function validateBackup(data) {
    if (!isObject(data) || data.version !== VERSION || !Array.isArray(data.own) || !isObject(data.progress)) {
      throw new Error('Das ist keine Sicherung dieser App.');
    }
    for (const o of data.own) {
      if (!isObject(o) || typeof o.id !== 'string' || !LANGS.includes(o.lang)) {
        throw new Error('Die Sicherung ist beschädigt: Eine eigene Vokabel hat keine ID oder Sprache.');
      }
    }
    for (const lang of Object.keys(data.progress)) {
      const p = data.progress[lang];
      if (!isObject(p) || !Array.isArray(p.hot) || !isObject(p.cards)) {
        throw new Error('Die Sicherung ist beschädigt: Der Lernstand für „' + lang + '“ fehlt.');
      }
    }
  }

  function newer(a, b) {
    return (b.t || '') > (a.t || '') ? b : a; // bei Gleichstand gewinnt der eigene Stand (a)
  }

  // Führt einen anderen Stand (Sicherung, anderes Gerät, Server) mit dem eigenen zusammen.
  // Je eigene Vokabel und je Lernstand gewinnt der neuere Eintrag; die Einstellungen bleiben.
  // Die Reihenfolge der Hot-Rotation folgt dem eigenen Stand, Karten nur aus dem anderen kommen dahinter.
  function merge(local, incoming, vocab) {
    validateBackup(incoming);
    const out = emptyState();
    out.settings = { ...local.settings };
    const own = new Map();
    for (const o of local.own) own.set(o.id, o);
    for (const o of incoming.own) own.set(o.id, own.has(o.id) ? newer(own.get(o.id), o) : o);
    out.own = [...own.values()].map((o) => ({ ...o }));
    for (const lang of LANGS) {
      const lp = isObject(local.progress[lang]) ? local.progress[lang] : { hot: [], cards: {} };
      const ip = isObject(incoming.progress[lang]) ? incoming.progress[lang] : { hot: [], cards: {} };
      const cards = {};
      for (const [id, rec] of Object.entries(lp.cards)) cards[id] = { ...rec };
      for (const [id, rec] of Object.entries(ip.cards)) {
        if (!isObject(rec)) continue;
        cards[id] = cards[id] ? { ...newer(cards[id], rec) } : { ...rec };
      }
      out.progress[lang] = { hot: [...lp.hot, ...ip.hot], cards };
    }
    return normalize(out, vocab);
  }

  function stableJson(value) {
    if (Array.isArray(value)) return '[' + value.map(stableJson).join(',') + ']';
    if (isObject(value)) {
      return '{' + Object.keys(value).sort().map((key) => JSON.stringify(key) + ':' + stableJson(value[key])).join(',') + '}';
    }
    return JSON.stringify(value === undefined ? null : value);
  }

  // Haben zwei Stände dieselben Daten? Verglichen werden eigene Vokabeln (samt Grabsteinen) und
  // der Status je Karte. Einstellungen gelten je Gerät, die Reihenfolge der Rotation zählt nicht.
  function sameData(a, b) {
    const own = (s) => new Map((s.own || []).map((o) => [o.id, stableJson(o)]));
    const ownA = own(a);
    const ownB = own(b);
    if (ownA.size !== ownB.size) return false;
    for (const [id, json] of ownA) if (ownB.get(id) !== json) return false;
    for (const lang of LANGS) {
      const ca = (isObject(a.progress) && isObject(a.progress[lang]) && a.progress[lang].cards) || {};
      const cb = (isObject(b.progress) && isObject(b.progress[lang]) && b.progress[lang].cards) || {};
      const ids = Object.keys(ca);
      if (ids.length !== Object.keys(cb).length) return false;
      for (const id of ids) {
        if (!isObject(cb[id]) || ca[id].s !== cb[id].s || ca[id].t !== cb[id].t) return false;
      }
    }
    return true;
  }

  // Rückgängig: holt einen früheren Stand zurück. Alles, was sich seitdem geändert hat, bekommt einen
  // frischen Zeitstempel; sonst gewänne beim Zusammenführen (anderer Tab, anderes Gerät) wieder der
  // rückgängig gemachte Stand, weil er neuer ist.
  function restore(current, before, now) {
    const out = JSON.parse(JSON.stringify(before));
    const ownNow = new Map(current.own.map((o) => [o.id, o]));
    for (const o of out.own) {
      const c = ownNow.get(o.id);
      if (c && stableJson(c) !== stableJson(o)) o.t = now;
    }
    const had = new Set(out.own.map((o) => o.id));
    for (const c of current.own) {
      if (!had.has(c.id)) out.own.push({ id: c.id, lang: c.lang, added: c.added, deleted: true, t: now });
    }
    for (const lang of LANGS) {
      const cardsNow = progressOf(current, lang).cards;
      const cardsOut = progressOf(out, lang).cards;
      for (const id of new Set([...Object.keys(cardsNow), ...Object.keys(cardsOut)])) {
        const a = cardsNow[id];
        const b = cardsOut[id];
        if (b && (!a || stableJson(a) !== stableJson(b))) b.t = now;
        else if (!b && a) cardsOut[id] = { s: 'new', t: now, n: a.n, x: a.x };
      }
    }
    return out;
  }

  return {
    VERSION, LANGS, DEFAULTS, AGAIN_GAP,
    emptyState, newId, isComplete, cardsFor, statusOf, setStatus, setStatusMany,
    refill, nextHot, markKnown, againInRotation, skipInRotation, againInDeck,
    deck, counts, findOwn, addOwn, updateOwn, deleteOwn, matchKey, findSimilar,
    translationInput, applyTranslation, failTranslation,
    normalize, validateBackup, merge, sameData, restore,
  };
});
