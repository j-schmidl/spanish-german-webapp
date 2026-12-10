/*
 * Oberfläche der Vokabel-App. Lernlogik in js/model.js, Speichern in js/store.js.
 * Kein Build und kein Server nötig: index.html im Browser öffnen genügt.
 * Ohne Inline-Skripte und Inline-Styles, damit die Seite unter einer strengen CSP läuft.
 */
(function () {
  'use strict';

  const M = window.VokabelModel;
  const VOCAB = vocabularyData; // aus vocabulary.js
  const VERBS = typeof verbData !== 'undefined' ? verbData : null; // aus verben.js: Konjugationen
  const V = window.VokabelVerbs;
  const LANG_NAMES = { es: 'Spanisch', fr: 'Französisch' };
  const STATUS_LABEL = { new: 'Neu', hot: 'Hot', known: 'Gekonnt' };
  const FILTER_LABEL = { all: 'Alle', hot: 'Hot', new: 'Neu', known: 'Gekonnt', own: 'Eigene', incomplete: 'Ohne Übersetzung' };
  const VIEWS = ['lernen', 'eintragen', 'liste'];
  const CONFIG = { parentOrigin: '', loginUrl: '', translateLanguages: ['es'], ...(window.VokabelConfig || {}) };
  // Sprachen, für die die einbettende Seite Übersetzungen liefert.
  const TRANSLATE = (Array.isArray(CONFIG.translateLanguages) ? CONFIG.translateLanguages : [])
    .filter((l) => M.LANGS.includes(l));
  const EMBEDDED = window.parent !== window;
  // Eigene Vokabeln eintragen, ändern, löschen und einlesen geht nur angemeldet, also eingebettet in
  // die Seite aus parentOrigin. Allein aufgerufen, und ohne parentOrigin immer, kann man nur lernen.
  const LOCKED = !(EMBEDDED && CONFIG.parentOrigin);
  const LOCKED_TEXT = 'Eigene Vokabeln eintragen, ändern und einlesen geht nur angemeldet.';

  let storage = null;
  try { storage = window.localStorage; } catch (err) { storage = null; }
  const store = VokabelStore.createLocalStore(storage, M, VOCAB);

  let state = M.normalize(M.emptyState(), VOCAB);
  let rev = 0;
  let view = 'lernen';
  let run = null;        // laufende Lernrunde: Hot-Rotation oder Stapel
  let flipped = false;   // Rückseite sichtbar
  let undo = null;       // Stand vor der letzten Bewertung in der Runde, mit Zählerstand danach (at)
  let changes = 0;       // zählt jede Änderung am Stand. Rückgängig gilt nur, solange nichts dazukam.
  let listFilter = 'all';
  let editingId = null;  // eigene Vokabel, die gerade geändert wird
  let saveWarned = false;
  let sync = null;       // Abgleich mit der einbettenden Seite, wenn eingerichtet
  let translator = null; // Übersetzung über die einbettende Seite, wenn eingerichtet

  const $ = (id) => document.getElementById(id);
  const now = () => new Date().toISOString();
  const lang = () => state.settings.lang;
  const langName = () => LANG_NAMES[lang()];
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(className, text, data) {
    const node = el('button', className, text);
    node.type = 'button';
    for (const [key, value] of Object.entries(data || {})) node.dataset[key] = value;
    return node;
  }

  function cardMap() {
    return new Map(M.cardsFor(state, VOCAB, lang()).map((card) => [card.id, card]));
  }

  // Wird eine fehlende Seite in dieser Sprache von selbst übersetzt?
  function autoTranslates(l) {
    return !!translator && TRANSLATE.includes(l);
  }

  function hasTable(card) {
    return !!VERBS && !!card && V.has(VERBS, card.lang, card.id);
  }

  // Für alles, was eigene Vokabeln anlegt oder ändert: gesperrt ohne Anmeldung.
  function refuseLocked() {
    if (!LOCKED) return false;
    toast(LOCKED_TEXT);
    return true;
  }

  /* ---------- Speichern ---------- */

  let saving = false;
  let saveQueued = false;

  // Eigene Änderung: lokal speichern und, wenn eingerichtet, abgleichen.
  function persist() {
    changes += 1;
    saveLocal();
    if (sync) sync.changed();
    if (translator) translator.kick();
  }

  // Speichert den aktuellen Stand im Browser. Läuft schon ein Speichern, folgt genau eines danach.
  async function saveLocal() {
    if (saving) {
      saveQueued = true;
      return;
    }
    saving = true;
    try {
      do {
        saveQueued = false;
        await saveOnce();
      } while (saveQueued);
    } finally {
      saving = false;
    }
  }

  async function saveOnce() {
    try {
      rev = (await store.save(state, rev)).rev;
    } catch (err) {
      if (!err.conflict) {
        warnSave();
        return;
      }
      // Ein anderer Tab hat inzwischen gespeichert: zusammenführen statt überschreiben.
      try {
        const other = await store.load();
        state = M.merge(state, other.state, VOCAB);
        changes += 1;
        rev = (await store.save(state, other.rev)).rev;
        render();
      } catch (err2) {
        warnSave();
      }
    }
  }

  function warnSave() {
    if (saveWarned) return;
    saveWarned = true;
    toast('Speichern hat nicht geklappt. Lade zur Sicherheit unter „Liste“ eine Sicherung herunter.');
  }

  // Holt einen früheren Stand zurück, mit frischen Zeitstempeln für alles Geänderte.
  function restoreState(before) {
    state = M.normalize(M.restore(state, before, now()), VOCAB);
  }

  const UNDO_STALE = 'Rückgängig geht nicht mehr: Inzwischen hat sich etwas geändert.';

  // Rückgängig für seltene Aktionen (Löschen, viele auf einmal): ganzer Stand vorher.
  // Kam danach eine andere Änderung dazu, auch aus einem anderen Tab oder vom Abgleich,
  // würde der alte Stand sie überschreiben. Dann gibt es kein Rückgängig mehr.
  function withUndo(message, action) {
    const before = clone(state);
    action();
    persist();
    render();
    const at = changes;
    toast(message, {
      label: 'Rückgängig',
      run: () => {
        if (at !== changes) {
          toast(UNDO_STALE);
          return;
        }
        restoreState(before);
        persist();
        render();
      },
    });
  }

  /* ---------- Meldungen ---------- */

  let toastTimer = null;

  function toast(text, action) {
    const box = $('toast');
    box.replaceChildren(el('span', null, text));
    if (action) {
      const btn = button('toast-action', action.label);
      btn.addEventListener('click', () => {
        hideToast();
        action.run();
      });
      box.append(btn);
    }
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, action ? 6000 : 3500);
  }

  function hideToast() {
    clearTimeout(toastTimer);
    $('toast').hidden = true;
  }

  /* ---------- Gerüst ---------- */

  function viewFromHash() {
    const name = location.hash.replace('#', '');
    return VIEWS.includes(name) ? name : 'lernen';
  }

  function render() {
    for (const b of document.querySelectorAll('[data-lang]')) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang()));
    }
    for (const a of document.querySelectorAll('[data-view]')) {
      if (a.dataset.view === view) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    for (const name of VIEWS) $('view-' + name).hidden = name !== view;
    document.title = `${langName()} · Vokabeln`;
    if (view === 'lernen') renderLernen();
    else if (view === 'eintragen') renderEintragen();
    else renderListe();
  }

  /* ---------- Lernen ---------- */

  function renderLernen() {
    $('lernen-start').hidden = !!run;
    $('lernen-karte').hidden = !run || run.done;
    $('lernen-fertig').hidden = !run || !run.done;
    if (!run) renderStart();
    else if (run.done) renderDone();
    else renderCard();
  }

  function renderStart() {
    const c = M.counts(state, VOCAB, lang());
    $('stats').textContent = `${c.hot} in der Hot-Rotation · ${c.new} neu · ${c.known} gekonnt`;
    $('hot-hint').textContent = `Die Hot-Rotation füllt sich bis ${state.settings.hotSize} Karten selbst auf: `
      + 'erst deine eigenen Vokabeln, die neuesten zuerst, dann der Grundwortschatz von oben. '
      + '„Kann ich“ nimmt eine Karte heraus, sie kommt nicht von selbst wieder.';
    $('incomplete-hint').hidden = !c.incomplete || LOCKED;
    $('incomplete-link').textContent = `${plural(c.incomplete, 'eigene Vokabel', 'eigene Vokabeln')} ohne Übersetzung ergänzen`;
    for (const radio of document.querySelectorAll('input[name="direction"]')) {
      radio.checked = radio.value === state.settings.direction;
    }
    $('dir-lang-de').textContent = `${langName()} → Deutsch`;
    $('dir-de-lang').textContent = `Deutsch → ${langName()}`;
    if (document.activeElement !== $('newest-n')) $('newest-n').value = state.settings.newestSize;
    $('range-from').max = c.total;
    $('range-to').max = c.total;
    const own = M.deck(state, VOCAB, lang(), { type: 'own' }).length;
    $('deck-known').textContent = `Gekonnte wiederholen (${c.known})`;
    $('deck-known').disabled = !c.known;
    $('deck-own').textContent = `Eigene (${own})`;
    $('deck-own').disabled = !own;
  }

  function renderCard() {
    const card = cardMap().get(run.current);
    if (!card || !M.isComplete(card)) {
      // Karte gibt es nicht mehr (gelöscht, in einem anderen Tab geändert): weiter zur nächsten.
      if (run.kind === 'deck') run.i += 1;
      else M.setStatus(state, lang(), run.current, 'new', now());
      showNext();
      return;
    }
    const toDe = state.settings.direction === 'lang_to_de';
    const front = toDe ? card.word : card.de;
    const back = toDe ? card.de : card.word;
    $('card-front').textContent = front;
    $('card-front').lang = toDe ? lang() : 'de';
    $('card-back').textContent = back;
    $('card-back').lang = toDe ? 'de' : lang();
    $('card-back').hidden = !flipped;
    const example = card.example && card.example_de ? `${card.example} – ${card.example_de}` : card.example;
    const base = card.lemma && M.matchKey(card.lemma) !== M.matchKey(card.word) ? `Grundform: ${card.lemma}` : '';
    const extra = [base, card.note, example].filter(Boolean).join(' · ');
    $('card-note').textContent = extra;
    $('card-note').hidden = !flipped || !extra;
    $('card-hint').hidden = flipped;
    // Erst nach dem Umdrehen: Die Tabelle verriete sonst die Antwort.
    $('btn-konj').hidden = !flipped || !hasTable(card);
    $('btn-konj').textContent = `Konjugation von ${card.word}`;
    $('card').setAttribute('aria-expanded', String(flipped));
    const status = M.statusOf(state, lang(), card.id);
    $('card-status').textContent = STATUS_LABEL[status] + (card.own ? ' · eigene' : '');
    $('card-status').className = 'chip chip-' + status;
    $('card-nr').textContent = 'Nr. ' + card.nr;
    $('run-title').textContent = run.title;
    $('run-progress').textContent = run.kind === 'hot'
      ? `${state.progress[lang()].hot.length} in der Rotation · ${run.known} gekonnt`
      : `${run.i + 1} / ${run.ids.length}`;
    $('btn-undo').disabled = !canUndo();
  }

  function renderDone() {
    const again = $('done-again');
    if (run.kind === 'hot') {
      $('done-text').textContent = 'Die Hot-Rotation ist leer, und es gibt keine neuen Karten mehr. '
        + 'Trag neue Vokabeln ein oder öffne einen Stapel.';
      again.hidden = true;
      $('done-repeat').hidden = true;
      $('done-hot').hidden = true;
      return;
    }
    const n = run.again.length;
    $('done-text').textContent = `${run.title}: ${plural(run.ids.length, 'Karte', 'Karten')} durch. `
      + `${run.known} gekonnt, ${n} nochmal, ${run.skipped} übersprungen.`
      + (n ? ' Die Karten mit „Nochmal“ liegen jetzt in der Hot-Rotation.' : '');
    again.hidden = !n;
    again.textContent = n === 1 ? 'Die Karte mit „Nochmal“ wiederholen' : `Die ${n} mit „Nochmal“ wiederholen`;
    $('done-repeat').hidden = false;
    $('done-hot').hidden = false;
  }

  function startHot() {
    run = { kind: 'hot', title: 'Hot-Rotation', seen: 0, known: 0, current: null, done: false };
    undo = null;
    showNext();
  }

  function startDeck(title, cards) {
    if (!cards.length) {
      toast('In diesem Stapel ist keine Karte.');
      return;
    }
    const ids = cards.map((card) => card.id);
    if ($('shuffle').checked) shuffle(ids);
    run = { kind: 'deck', title, ids, i: 0, again: [], known: 0, skipped: 0, current: null, done: false };
    undo = null;
    showNext();
  }

  function cardsFromIds(ids) {
    const map = cardMap();
    return ids.map((id) => map.get(id)).filter((card) => card && M.isComplete(card));
  }

  function showNext() {
    flipped = false;
    if (run.kind === 'hot') {
      if (M.refill(state, VOCAB, lang(), now()).length) persist();
      run.current = state.progress[lang()].hot[0] || null;
    } else {
      run.current = run.i < run.ids.length ? run.ids[run.i] : null;
    }
    run.done = !run.current;
    render();
    if (!run.done && view === 'lernen') $('card').focus({ preventScroll: true });
  }

  function answer(verdict) {
    if (!run || run.done || !run.current) return;
    hideToast();
    const l = lang();
    const id = run.current;
    const card = cardMap().get(id);
    const t = now();
    const before = { state: clone(state), run: clone(run) };
    if (verdict === 'known') {
      M.markKnown(state, l, id, t);
      run.known += 1;
    } else if (run.kind === 'hot') {
      if (verdict === 'again') M.againInRotation(state, l, id, t);
      else M.skipInRotation(state, l, id);
    } else if (verdict === 'again') {
      M.againInDeck(state, l, id, t);
      if (!run.again.includes(id)) run.again.push(id);
    } else {
      run.skipped += 1;
    }
    if (run.kind === 'hot') run.seen += 1;
    else run.i += 1;
    persist();
    showNext(); // füllt die Hot-Rotation nach; auch das nimmt Rückgängig zurück
    undo = { ...before, at: changes };
    $('btn-undo').disabled = false;
    if (verdict === 'known' && card) {
      toast(`Gekonnt: ${card.word}`, { label: 'Rückgängig', run: undoAnswer });
    }
  }

  function canUndo() {
    return !!undo && undo.at === changes;
  }

  function undoAnswer() {
    if (!undo) return;
    if (!canUndo()) {
      undo = null;
      render();
      toast(UNDO_STALE);
      return;
    }
    restoreState(undo.state);
    run = undo.run;
    undo = null;
    flipped = false;
    persist();
    render();
    if (view === 'lernen' && run && !run.done) $('card').focus({ preventScroll: true });
  }

  function stopRun() {
    if (!run) return;
    const summary = run.kind === 'hot' && run.seen
      ? `${plural(run.seen, 'Karte', 'Karten')} gelernt, ${run.known} gekonnt.`
      : null;
    run = null;
    undo = null;
    flipped = false;
    hideToast();
    render();
    if (summary) toast(summary);
  }

  function flip() {
    if (!run || run.done) return;
    flipped = !flipped;
    renderCard();
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function numberFrom(input, fallback) {
    const n = parseInt(input.value, 10);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }

  function rangeSpec() {
    const total = M.cardsFor(state, VOCAB, lang()).length;
    const from = Math.min(numberFrom($('range-from'), 1), total);
    const to = Math.min(numberFrom($('range-to'), total), total);
    return { type: 'range', from: Math.min(from, to), to: Math.max(from, to) };
  }

  function openDeck(type) {
    const l = lang();
    if (type === 'newest') {
      const n = numberFrom($('newest-n'), state.settings.newestSize);
      state.settings.newestSize = n;
      persist();
      startDeck(`Neueste ${n}`, M.deck(state, VOCAB, l, { type: 'newest', n }));
    } else if (type === 'range') {
      const spec = rangeSpec();
      startDeck(`Nr. ${spec.from} bis ${spec.to}`, M.deck(state, VOCAB, l, spec));
    } else if (type === 'known') {
      startDeck('Gekonnte wiederholen', M.deck(state, VOCAB, l, { type: 'known' }));
    } else if (type === 'own') {
      startDeck('Eigene', M.deck(state, VOCAB, l, { type: 'own' }));
    }
  }

  function rangeKnown() {
    const l = lang();
    const spec = rangeSpec();
    const ids = M.deck(state, VOCAB, l, spec)
      .filter((card) => M.statusOf(state, l, card.id) !== 'known')
      .map((card) => card.id);
    if (!ids.length) {
      toast(`Nr. ${spec.from} bis ${spec.to}: schon alles gekonnt.`);
      return;
    }
    withUndo(`${plural(ids.length, 'Karte', 'Karten')} (Nr. ${spec.from} bis ${spec.to}) als gekonnt markiert.`, () => {
      M.setStatusMany(state, l, ids, 'known', now());
    });
  }

  /* ---------- Eintragen ---------- */

  function renderEintragen() {
    $('add-form').hidden = LOCKED;
    $('login-needed').hidden = !LOCKED;
    if (editingId && !M.findOwn(state, editingId)) {
      editingId = null;
      $('add-form').reset();
    }
    $('add-word-label').textContent = langName();
    $('add-word').lang = lang();
    $('add-title').textContent = editingId ? 'Vokabel ändern' : 'Vokabel eintragen';
    $('add-submit').textContent = editingId ? 'Änderung speichern' : 'Speichern';
    $('add-cancel').hidden = !editingId;
    $('add-hint').textContent = (autoTranslates(lang())
      ? 'Eine Seite reicht, die andere wird übersetzt. '
      : 'Eine Seite reicht, die andere ergänzt du später. ')
      + 'Neue Karten kommen ganz oben in die Hot-Rotation.';
    renderSimilar();
    const recent = M.cardsFor(state, VOCAB, lang()).filter((card) => card.own).reverse().slice(0, 20);
    $('recent').replaceChildren(...recent.map(row));
    $('recent').hidden = !recent.length;
    $('recent-empty').hidden = !!recent.length;
  }

  function renderSimilar() {
    const box = $('add-similar');
    const l = lang();
    const found = M.findSimilar(state, VOCAB, l, { word: $('add-word').value, de: $('add-de').value }, editingId, 3);
    box.hidden = !found.length;
    if (!found.length) {
      box.replaceChildren();
      return;
    }
    const rows = found.map((card) => {
      const status = M.isComplete(card) ? M.statusOf(state, l, card.id) : null;
      const line = el('div', 'similar-row');
      const text = el('span', null, `${card.word || '…'} – ${card.de || '…'}`);
      text.lang = l;
      line.append(text);
      if (status) line.append(el('span', 'chip chip-' + status, STATUS_LABEL[status]));
      if (status && status !== 'hot') line.append(button('btn btn-small', 'In die Hot-Rotation', { hot: card.id }));
      return line;
    });
    box.replaceChildren(el('p', 'similar-title', 'Schon vorhanden:'), ...rows);
  }

  function submitAdd(event) {
    event.preventDefault();
    if (refuseLocked()) return;
    const fields = { word: $('add-word').value, de: $('add-de').value, note: $('add-note').value };
    let message;
    try {
      if (editingId) {
        const rec = M.updateOwn(state, editingId, fields, now());
        editingId = null;
        if (rec.word && rec.de) message = 'Geändert.';
        else if (rec.translated === 'open' && autoTranslates(rec.lang)) message = 'Geändert. Die Übersetzung wird ergänzt.';
        else message = 'Geändert. Die Übersetzung fehlt noch.';
      } else {
        const rec = M.addOwn(state, lang(), fields, now());
        if (rec.word && rec.de) message = 'Gespeichert. Die Karte kommt in der Hot-Rotation als Nächstes dran.';
        else if (autoTranslates(rec.lang)) message = 'Gespeichert. Mit der Übersetzung kommt die Karte ganz oben in die Hot-Rotation.';
        else message = 'Gespeichert. Die Übersetzung fehlt noch, du kannst sie später ergänzen.';
      }
    } catch (err) {
      toast(err.message);
      return;
    }
    persist();
    $('add-form').reset();
    render();
    toast(message);
    $('add-word').focus();
  }

  function startEdit(id) {
    if (refuseLocked()) return;
    const rec = M.findOwn(state, id);
    if (!rec) return;
    editingId = id;
    $('add-word').value = rec.word;
    $('add-de').value = rec.de;
    $('add-note').value = rec.note || '';
    if (view === 'eintragen') {
      render();
      $('add-word').focus();
    } else {
      location.hash = 'eintragen';
    }
  }

  function cancelEdit() {
    editingId = null;
    $('add-form').reset();
    render();
  }

  /* ---------- Liste ---------- */

  function listCards() {
    const l = lang();
    const query = M.matchKey($('list-search').value);
    let cards = M.cardsFor(state, VOCAB, l).filter((card) => {
      if (listFilter === 'all') return true;
      if (listFilter === 'own') return card.own;
      if (listFilter === 'incomplete') return !M.isComplete(card);
      return M.isComplete(card) && M.statusOf(state, l, card.id) === listFilter;
    });
    if (query) {
      cards = cards.filter((card) => [card.word, card.de, card.note].some((text) => M.matchKey(text).includes(query)));
    }
    if (listFilter === 'hot') {
      const order = new Map(state.progress[l].hot.map((id, i) => [id, i]));
      return cards.sort((a, b) => order.get(a.id) - order.get(b.id));
    }
    return cards.reverse(); // die neuesten oben
  }

  function renderListe() {
    const c = M.counts(state, VOCAB, lang());
    const count = { all: c.total, hot: c.hot, new: c.new, known: c.known, own: c.own, incomplete: c.incomplete };
    for (const b of document.querySelectorAll('[data-filter]')) {
      b.textContent = `${FILTER_LABEL[b.dataset.filter]} ${count[b.dataset.filter]}`;
      b.setAttribute('aria-pressed', String(b.dataset.filter === listFilter));
    }
    const cards = listCards();
    $('list-count').textContent = plural(cards.length, 'Karte', 'Karten');
    $('bulk-status').disabled = !cards.some(M.isComplete);
    const fragment = document.createDocumentFragment();
    for (const card of cards) fragment.append(row(card));
    $('list').replaceChildren(fragment);
    $('list').hidden = !cards.length;
    const size = String(state.settings.hotSize);
    const select = $('hot-size');
    if (![...select.options].some((o) => o.value === size)) select.append(new Option(size, size));
    select.value = size;
  }

  // Zeile für Liste und „Zuletzt eingetragen“.
  function row(card) {
    const l = lang();
    const li = el('li', 'row');
    const text = el('div', 'row-text');
    const word = el('span', 'row-word', card.word || '–');
    word.lang = l;
    const de = el('span', 'row-de', card.de || '–');
    de.lang = 'de';
    text.append(word, de);
    if (card.note) text.append(el('span', 'row-note', card.note));
    const side = el('div', 'row-side');
    side.append(el('span', 'row-nr', 'Nr. ' + card.nr));
    if (hasTable(card)) side.append(button('btn btn-small', 'Konjugation', { konj: card.id }));
    if (M.isComplete(card)) {
      const select = el('select', 'row-status');
      select.setAttribute('aria-label', `Status von ${card.word}`);
      for (const status of ['new', 'hot', 'known']) select.append(new Option(STATUS_LABEL[status], status));
      select.value = M.statusOf(state, l, card.id);
      select.dataset.id = card.id;
      side.append(select);
    } else {
      let label = 'Übersetzung fehlt';
      if (card.translated === 'failed') label = 'Nicht übersetzbar';
      else if (card.own && card.translated === 'open' && autoTranslates(card.lang)) label = 'Übersetzung folgt';
      side.append(el('span', 'chip chip-open', label));
    }
    if (card.own && !LOCKED) {
      side.append(
        button('btn btn-small', M.isComplete(card) ? 'Ändern' : 'Ergänzen', { edit: card.id }),
        button('btn btn-small btn-quiet', 'Löschen', { remove: card.id }),
      );
    }
    li.append(text, side);
    return li;
  }

  function changeStatus(id, status) {
    M.setStatus(state, lang(), id, status, now(), { front: status === 'hot' });
    persist();
    render();
    toast({
      hot: 'Liegt jetzt ganz oben in der Hot-Rotation.',
      known: 'Gekonnt: raus aus der Hot-Rotation.',
      new: 'Zurück auf neu.',
    }[status]);
  }

  function removeCard(id) {
    if (refuseLocked()) return;
    const rec = M.findOwn(state, id);
    if (!rec) return;
    const label = rec.word || rec.de;
    if (editingId === id) {
      editingId = null;
      $('add-form').reset();
    }
    withUndo(`Gelöscht: ${label}`, () => M.deleteOwn(state, id, now()));
  }

  function bulkStatus(status) {
    const l = lang();
    const ids = listCards()
      .filter((card) => M.isComplete(card) && M.statusOf(state, l, card.id) !== status)
      .map((card) => card.id);
    if (!ids.length) {
      toast('Da gibt es nichts zu ändern.');
      return;
    }
    withUndo(`${plural(ids.length, 'Karte', 'Karten')} auf „${STATUS_LABEL[status]}“ gesetzt.`, () => {
      M.setStatusMany(state, l, ids, status, now());
    });
  }

  function exportBackup() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' }));
    const link = el('a');
    link.href = url;
    link.download = `vokabeln-sicherung-${now().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  // Stand als Text, alles markiert: zum Kopieren auf Geräten, auf denen Herunterladen nicht geht.
  // Ohne Zwischenablage-Schnittstelle, kopieren muss man selbst.
  function showBackupText() {
    const box = $('backup-text');
    box.value = JSON.stringify(state);
    box.focus();
    box.setSelectionRange(0, box.value.length);
  }

  function readBackupText() {
    const text = $('backup-text').value.trim();
    if (!text) {
      if (!refuseLocked()) toast('Füg zuerst eine Sicherung in das Feld ein.');
      return;
    }
    if (importBackupText(text, 'Der Text')) $('backup-text').value = '';
  }

  async function importBackup(file) {
    if (refuseLocked()) return;
    let text;
    try {
      text = await file.text();
    } catch (err) {
      toast('Die Datei ließ sich nicht lesen.');
      return;
    }
    importBackupText(text, 'Die Datei');
  }

  // Liest eine Sicherung ein und führt sie mit dem Stand zusammen. true: eingelesen.
  function importBackupText(text, source) {
    if (refuseLocked()) return false;
    let data;
    try {
      data = JSON.parse(text);
    } catch (err) {
      toast(`${source} ist keine Sicherung dieser App.`);
      return false;
    }
    try {
      state = M.merge(state, data, VOCAB);
    } catch (err) {
      toast(err.message);
      return false;
    }
    run = null;
    undo = null;
    editingId = null;
    persist();
    render();
    const own = state.own.filter((o) => !o.deleted).length;
    toast(`Sicherung eingelesen. Jetzt ${plural(own, 'eigene Vokabel', 'eigene Vokabeln')}.`);
    return true;
  }

  /* ---------- Konjugation ---------- */

  let konjOpener = null; // Element, das die Tabelle geöffnet hat: bekommt danach den Fokus zurück

  function openKonj(id, opener) {
    const t = VERBS && id ? V.table(VERBS, lang(), id) : null;
    if (!t) return;
    const card = cardMap().get(id);
    konjOpener = opener || null;
    $('konj-title').textContent = t.inf;
    $('konj-title').lang = lang();
    const sub = $('konj-sub');
    sub.replaceChildren();
    if (card && card.de) sub.append(el('span', null, card.de), ' · ');
    const ger = el('span', t.irrGer ? 'irr' : null, `Gerundio ${t.ger}`);
    const part = el('span', t.irrPart ? 'irr' : null, `Participio ${t.part}`);
    ger.lang = lang();
    part.lang = lang();
    sub.append(ger, ' · ', part);
    const blocks = t.tenses.map((tense) => {
      const box = el('section', 'konj-tense');
      const head = el('h3', null, tense.name);
      if (tense.nameEs) {
        const es = el('span', 'konj-es', tense.nameEs);
        es.lang = lang();
        head.append(' ', es);
      }
      const rows = el('table', 'konj-table');
      for (const form of tense.forms) {
        if (!form) continue;
        const tr = el('tr');
        const th = el('th', null, form.person);
        th.scope = 'row';
        th.lang = lang();
        const td = el('td');
        const text = button('konj-form' + (form.irr ? ' irr' : ''), form.text);
        text.lang = lang();
        td.append(text);
        tr.append(th, td);
        rows.append(tr);
      }
      box.append(head, rows);
      return box;
    });
    $('konj-body').replaceChildren(...blocks);
    $('konj').hidden = false;
    $('konj').scrollTop = 0;
    $('konj-close').focus();
  }

  function closeKonj() {
    $('konj').hidden = true;
    if (konjOpener && document.contains(konjOpener)) konjOpener.focus({ preventScroll: true });
    konjOpener = null;
  }

  /* ---------- Ereignisse ---------- */

  function bind() {
    for (const b of document.querySelectorAll('[data-lang]')) {
      b.addEventListener('click', () => {
        if (b.dataset.lang === lang()) return;
        state.settings.lang = b.dataset.lang;
        run = null;
        undo = null;
        editingId = null;
        $('add-form').reset();
        persist();
        render();
      });
    }
    window.addEventListener('hashchange', () => {
      view = viewFromHash();
      render();
      if (view === 'eintragen') $('add-word').focus();
    });
    for (const radio of document.querySelectorAll('input[name="direction"]')) {
      radio.addEventListener('change', () => {
        state.settings.direction = radio.value;
        persist();
        render();
      });
    }

    $('start-hot').addEventListener('click', startHot);
    for (const b of document.querySelectorAll('[data-deck]')) b.addEventListener('click', () => openDeck(b.dataset.deck));
    $('range-known').addEventListener('click', rangeKnown);
    $('incomplete-link').addEventListener('click', () => { listFilter = 'incomplete'; });
    $('card').addEventListener('click', flip);
    $('btn-again').addEventListener('click', () => answer('again'));
    $('btn-known').addEventListener('click', () => answer('known'));
    $('btn-skip').addEventListener('click', () => answer('skip'));
    $('btn-undo').addEventListener('click', undoAnswer);
    $('btn-stop').addEventListener('click', stopRun);
    $('btn-konj').addEventListener('click', () => openKonj(run && run.current, $('btn-konj')));
    $('konj-close').addEventListener('click', closeKonj);
    $('konj-cover').addEventListener('change', () => {
      $('konj').classList.toggle('konj-covered', $('konj-cover').checked);
      for (const form of document.querySelectorAll('.konj-form.shown')) form.classList.remove('shown');
    });
    $('konj-body').addEventListener('click', (event) => {
      const form = event.target.closest('.konj-form');
      if (form) form.classList.toggle('shown');
    });
    $('done-again').addEventListener('click', () => startDeck(`${run.title} · Nochmal`, cardsFromIds(run.again)));
    $('done-repeat').addEventListener('click', () => startDeck(run.title, cardsFromIds(run.ids)));
    $('done-hot').addEventListener('click', startHot);
    $('done-back').addEventListener('click', stopRun);

    $('add-form').addEventListener('submit', submitAdd);
    $('add-cancel').addEventListener('click', cancelEdit);
    $('add-word').addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        $('add-de').focus();
      }
    });
    $('add-word').addEventListener('input', renderSimilar);
    $('add-de').addEventListener('input', renderSimilar);

    $('list-search').addEventListener('input', renderListe);
    for (const b of document.querySelectorAll('[data-filter]')) {
      b.addEventListener('click', () => {
        listFilter = b.dataset.filter;
        renderListe();
      });
    }
    $('bulk-status').addEventListener('change', (event) => {
      const status = event.target.value;
      event.target.value = '';
      if (status) bulkStatus(status);
    });
    $('hot-size').addEventListener('change', (event) => {
      state.settings.hotSize = parseInt(event.target.value, 10);
      persist();
      render();
      toast(`Die Hot-Rotation füllt sich jetzt bis ${state.settings.hotSize} Karten auf.`);
    });
    $('export').addEventListener('click', exportBackup);
    $('backup-show').addEventListener('click', showBackupText);
    $('backup-read').addEventListener('click', readBackupText);
    $('import').addEventListener('change', (event) => {
      const file = event.target.files && event.target.files[0];
      event.target.value = '';
      if (file) importBackup(file);
    });

    // Knöpfe in Zeilen, die neu gezeichnet werden: an einer Stelle abfangen.
    document.addEventListener('click', (event) => {
      const target = event.target.closest('[data-edit], [data-remove], [data-hot], [data-konj]');
      if (!target) return;
      if (target.dataset.konj) openKonj(target.dataset.konj, target);
      else if (target.dataset.edit) startEdit(target.dataset.edit);
      else if (target.dataset.remove) removeCard(target.dataset.remove);
      else {
        M.setStatus(state, lang(), target.dataset.hot, 'hot', now(), { front: true });
        persist();
        $('add-form').reset();
        render();
        toast('Liegt jetzt ganz oben in der Hot-Rotation.');
      }
    });
    document.addEventListener('change', (event) => {
      const select = event.target.closest('select.row-status');
      if (select) changeStatus(select.dataset.id, select.value);
    });

    document.addEventListener('keydown', (event) => {
      if (!$('konj').hidden) {
        if (event.key === 'Escape') closeKonj();
        return;
      }
      if (view !== 'lernen' || !run || run.done) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target.closest('input, select, textarea')) return;
      const onButton = !!event.target.closest('button');
      switch (event.key) {
        case ' ':
        case 'Enter':
          if (onButton) return; // der Knopf löst selbst aus
          event.preventDefault();
          flip();
          break;
        case 'ArrowLeft':
        case '1':
          event.preventDefault();
          answer('again');
          break;
        case 'ArrowRight':
        case '2':
          event.preventDefault();
          answer('known');
          break;
        case 'ArrowDown':
        case 's':
          event.preventDefault();
          answer('skip');
          break;
        case 'z':
        case 'Backspace':
          event.preventDefault();
          undoAnswer();
          break;
        case 'Escape':
          stopRun();
          break;
        default:
      }
    });

    // Ein anderer Tab hat gespeichert: dessen Stand übernehmen, ohne eigene Änderungen zu verlieren.
    window.addEventListener('storage', async (event) => {
      if (event.key !== store.key || !event.newValue) return;
      const other = await store.load();
      state = M.merge(state, other.state, VOCAB);
      changes += 1;
      rev = other.rev;
      render();
    });
  }

  /* ---------- Einbettung und Abgleich ---------- */

  // Ohne Anmeldung: Eintragen und Einlesen sind gesperrt. Gibt es eine Anmeldung, weist der Link dorthin.
  function applyLock() {
    const loginUrl = CONFIG.loginUrl || CONFIG.parentOrigin;
    if (loginUrl) $('login-link').href = loginUrl;
    $('login-row').hidden = !loginUrl;
    $('import-label').hidden = true;
    $('import').disabled = true;
    $('backup-read').hidden = true;
    $('backup-text').readOnly = true;
    $('backup-text-hint').textContent = 'Für Geräte, auf denen Herunterladen nicht geht. „Stand als Text zeigen“ '
      + 'markiert alles, kopieren musst du selbst.';
    $('backup-hint').textContent = 'Der Lernstand liegt nur in diesem Browser. Herunterladen geht jederzeit; '
      + 'eine Sicherung einlesen geht nur angemeldet.';
  }

  /* ---------- Übersetzung ---------- */

  function startTranslator() {
    if (!TRANSLATE.length) return;
    translator = VokabelTranslate.createTranslator({
      parent: window.parent,
      parentOrigin: CONFIG.parentOrigin,
      model: M,
      languages: TRANSLATE,
      getState: () => state,
      apply: (id, result, t) => tookTranslation(M.applyTranslation(state, id, result, t, now())),
      fail: (id, t) => tookTranslation(M.failTranslation(state, id, t, now())),
      storage,
      onStatus: renderTranslateStatus,
    });
    window.addEventListener('message', (event) => translator.receive(event));
  }

  // Übersetzung übernommen oder als nicht übersetzbar vermerkt: speichern, abgleichen, neu zeichnen.
  function tookTranslation(changed) {
    if (!changed) return false;
    persist();
    render();
    return true;
  }

  function renderTranslateStatus(info) {
    const line = $('translate-status');
    if (!info.open) {
      line.hidden = true;
      return;
    }
    const time = (ms) => new Date(ms).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    let text = `${plural(info.open, 'Vokabel wartet', 'Vokabeln warten')} auf die Übersetzung.`;
    if (info.pausedUntil) text += ` Die Übersetzung ist gerade nicht erreichbar, nächster Versuch um ${time(info.pausedUntil)}.`;
    else if (info.limit) text += ' Für heute ist genug übersetzt, morgen geht es weiter.';
    line.textContent = text;
    line.hidden = false;
  }

  function renderSyncStatus(status, detail) {
    const line = $('sync-status');
    const time = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    const text = {
      verbinde: 'Abgleich wird aufgebaut …',
      ausstehend: 'Änderungen werden abgeglichen …',
      abgeglichen: `Abgeglichen um ${time}`,
      getrennt: 'Gerade nicht abgeglichen. Deine Änderungen bleiben hier und werden nachgeholt.',
    }[status] || '';
    line.textContent = detail ? `${text} (${detail})` : text;
    line.dataset.status = status;
    line.hidden = !text;
  }

  function startSync() {
    sync = VokabelSync.createParentSync({
      parent: window.parent,
      parentOrigin: CONFIG.parentOrigin,
      model: M,
      getState: () => state,
      applyRemote: (dokument) => {
        state = M.merge(state, dokument, VOCAB);
        changes += 1;
        saveLocal();
        render();
        return state;
      },
      onStatus: (status, detail) => {
        renderSyncStatus(status, detail);
        // Erst nach dem Abgleich übersetzen: Dann kennt die App, was andere Geräte schon übersetzt haben.
        if (status === 'abgeglichen' && translator) translator.start();
      },
    });
    window.addEventListener('message', (event) => sync.receive(event));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      sync.refresh();
      if (translator) translator.kick();
    });
    $('backup-hint').textContent = 'Eigene Vokabeln und Lernstand werden über deine Anmeldung abgeglichen. '
      + 'Eine Sicherung als Datei geht zusätzlich; beim Einlesen gewinnt je Karte der neuere Stand.';
    sync.start();
  }

  async function init() {
    if (LOCKED) applyLock();
    bind();
    const loaded = await store.load();
    state = loaded.state;
    rev = loaded.rev;
    view = viewFromHash();
    render();
    if (loaded.warning) toast(loaded.warning);
    if (view === 'eintragen') $('add-word').focus();
    if (EMBEDDED && CONFIG.parentOrigin) {
      startTranslator();
      startSync();
    }
  }

  init();
})();
