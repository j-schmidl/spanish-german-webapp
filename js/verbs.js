/*
 * Konjugationstabellen zum Anzeigen, aus verben.js (verbData). Reine Funktionen ohne DOM: Sie laufen
 * im Browser (als window.VokabelVerbs) und unter node in den Tests (module.exports).
 *
 * Abgeleitet, nicht in verben.js gespeichert:
 *   Perfekt               Präsens von haber und das Partizip („he hablado“), bei reflexiven Verben
 *                         mit Pronomen davor („me he quedado“)
 *   verneinter Imperativ  „no“ und der Subjuntivo, für tú bis ustedes („no hables“, „no te quedes“)
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VokabelVerbs = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ORDER = ['pres', 'perf', 'indef', 'imperf', 'fut', 'cond', 'subj', 'imp', 'neg'];
  const NAMES = {
    pres: 'Präsens',
    perf: 'Perfekt',
    indef: 'Indefinido',
    imperf: 'Imperfekt',
    fut: 'Futur',
    cond: 'Konditional',
    subj: 'Subjuntivo',
    imp: 'Imperativ',
    neg: 'Verneinter Imperativ',
  };
  const NAMES_ES = { perf: 'Pretérito perfecto', neg: 'Imperativo negativo' };
  const REFLEXIVE = ['me', 'te', 'se', 'nos', 'os', 'se'];
  // Im Imperativ heißen die dritten Personen nur usted und ustedes.
  const IMPERATIVE_PERSONS = [null, 'tú', 'usted', 'nosotros', 'vosotros', 'ustedes'];

  function verbOf(data, lang, id) {
    const d = data && data[lang];
    const verb = d && d.verbs && Object.prototype.hasOwnProperty.call(d.verbs, id) ? d.verbs[id] : null;
    return verb && verb.t ? verb : null;
  }

  function has(data, lang, id) {
    return !!verbOf(data, lang, id);
  }

  // Die Tabelle eines Verbs, oder null, wenn es keine gibt:
  //   { inf, ger, part, irrGer, irrPart, refl,
  //     tenses: [{ key, name, nameEs, forms: [{ person, text, irr } | null] }] }
  // forms hat sechs Plätze (yo bis ellos); null, wo es keine Form gibt (Imperativ yo).
  function table(data, lang, id) {
    const verb = verbOf(data, lang, id);
    if (!verb) return null;
    const d = data[lang];
    const irr = verb.irr || {};
    const forms = {};
    for (const key of ORDER) if (Array.isArray(verb.t[key])) forms[key] = verb.t[key];
    const haber = d.aux && d.aux.haber && d.aux.haber.t && d.aux.haber.t.pres;
    if (Array.isArray(haber) && verb.part) {
      forms.perf = haber.map((form, i) => `${verb.refl ? REFLEXIVE[i] + ' ' : ''}${form} ${verb.part}`);
    }
    if (forms.subj) forms.neg = forms.subj.map((form, i) => (i === 0 || !form ? null : `no ${form}`));
    const irregular = {
      perf: irr.part ? [0, 1, 2, 3, 4, 5] : [],
      neg: (irr.subj || []).filter((i) => i > 0),
    };
    const tenses = ORDER.filter((key) => forms[key]).map((key) => {
      const marked = irregular[key] || (Array.isArray(irr[key]) ? irr[key] : []);
      const persons = key === 'imp' || key === 'neg' ? IMPERATIVE_PERSONS : d.persons;
      return {
        key,
        name: NAMES[key],
        nameEs: NAMES_ES[key] || (d.tenseNames && d.tenseNames[key]) || '',
        forms: forms[key].map((text, i) => (text ? { person: persons[i], text, irr: marked.includes(i) } : null)),
      };
    });
    return {
      inf: verb.inf,
      ger: verb.ger || '',
      part: verb.part || '',
      irrGer: irr.ger === true,
      irrPart: irr.part === true,
      refl: verb.refl === true,
      tenses,
    };
  }

  return { has, table, NAMES };
});
