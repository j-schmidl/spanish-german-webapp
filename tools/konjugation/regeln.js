'use strict';
// Konjugationsregeln für das Spanische: regelmäßige Muster, Stammwechsel,
// Rechtschreibwechsel und Einzelkorrekturen. Keine Abhängigkeiten.
//
// Eine Spezifikation (spec) beschreibt nur, was von der Regel abweicht:
//   ch      Stammwechsel: 'ie' | 'ue' | 'hue' | 'jugar' | 'i' | 'ie-i' | 'ue-u' | 'acc'
//   orth    Rechtschreibwechsel vor e: 'c' (c→qu), 'g' (g→gu), 'z' (z→c)
//   yo      Stamm der 1. Person Präsens und des gesamten Presente de subjuntivo (tengo → teng-)
//   uir     true: -uir-Verben (construyo, construyó, construyendo)
//   eer     true: Stamm auf Vokal + -er/-ír (leyó, leyendo, leído)
//   pret    starker Stamm des Indefinido (tuv-), Endungen e iste o imos isteis ieron
//   fut     Stamm für Futuro und Condicional (tendr-)
//   ger, part, tu   Einzelformen
//   over    einzelne Formen ersetzen: { pres: { 0: 'soy' } }
//   full    ganze Zeiten ersetzen: { indef: [ ...6 Formen ] }
//   refl    true: reflexives Verb (Pronomen in den finiten Formen)
//   noimp   true: kein Imperativ (haber)
//   fullImp 5 Formen (tú, usted, nosotros, vosotros, ustedes); der Imperativ hat 6 Plätze, Platz 0 (yo) ist null

const PERSONS = ['yo', 'tú', 'él/ella/usted', 'nosotros', 'vosotros', 'ellos/ellas/ustedes'];
const TENSES = ['pres', 'indef', 'imperf', 'fut', 'cond', 'subj', 'imp'];
const TENSE_NAMES = {
  pres: 'Presente',
  indef: 'Pretérito indefinido',
  imperf: 'Imperfecto',
  fut: 'Futuro',
  cond: 'Condicional',
  subj: 'Presente de subjuntivo',
  imp: 'Imperativo afirmativo',
};
const REFL_PRONOUNS = ['me', 'te', 'se', 'nos', 'os', 'se'];

const ENDINGS = {
  pres: { ar: ['o', 'as', 'a', 'amos', 'áis', 'an'], er: ['o', 'es', 'e', 'emos', 'éis', 'en'], ir: ['o', 'es', 'e', 'imos', 'ís', 'en'] },
  indef: { ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'], er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'], ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'] },
  imperf: { ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'], er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'], ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'] },
  fut: ['é', 'ás', 'á', 'emos', 'éis', 'án'],
  cond: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  subj: { ar: ['e', 'es', 'e', 'emos', 'éis', 'en'], er: ['a', 'as', 'a', 'amos', 'áis', 'an'], ir: ['a', 'as', 'a', 'amos', 'áis', 'an'] },
  strong: ['e', 'iste', 'o', 'imos', 'isteis', 'ieron'],
  strongJ: ['e', 'iste', 'o', 'imos', 'isteis', 'eron'],
  eer: ['í', 'íste', 'yó', 'ímos', 'ísteis', 'yeron'],
  uir: ['í', 'iste', 'yó', 'imos', 'isteis', 'yeron'],
};

const ACCENT = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };

function replaceLast(str, from, to) {
  const i = str.lastIndexOf(from);
  if (i < 0) throw new Error(`Stammwechsel: "${from}" nicht in "${str}"`);
  return str.slice(0, i) + to + str.slice(i + from.length);
}

function accentLastVowel(str) {
  for (let i = str.length - 1; i >= 0; i--) {
    if (ACCENT[str[i]]) return str.slice(0, i) + ACCENT[str[i]] + str.slice(i + 1);
  }
  throw new Error(`kein Vokal in "${str}"`);
}

// Rechtschreibwechsel vor einer Endung, die mit e/é beginnt.
function fixOrth(stem, orth, ending) {
  if (!orth || !/^[eé]/.test(ending)) return stem;
  if (orth === 'c' && stem.endsWith('c')) return stem.slice(0, -1) + 'qu';
  if (orth === 'g' && stem.endsWith('g')) return stem.slice(0, -1) + 'gu';
  if (orth === 'z' && stem.endsWith('z')) return stem.slice(0, -1) + 'c';
  return stem;
}

function infinitiveType(inf) {
  const t = inf.slice(-2);
  if (t === 'ar') return 'ar';
  if (t === 'er') return 'er';
  if (t === 'ir' || t === 'ír') return 'ir';
  throw new Error(`kein Infinitiv: ${inf}`);
}

// Stammvarianten: sp = betonter Stamm (Personen 1, 2, 3, 6), vs = Stamm für 3. Personen
// des Indefinido, Subjuntivo nosotros/vosotros und Gerundio bei -ir-Verben.
function stems(S, ch) {
  switch (ch) {
    case undefined: return { sp: S, vs: S };
    case 'ie': return { sp: replaceLast(S, 'e', 'ie'), vs: S };
    case 'ue': return { sp: replaceLast(S, 'o', 'ue'), vs: S };
    case 'hue': return { sp: replaceLast(S, 'o', 'hue'), vs: S };
    case 'jugar': return { sp: replaceLast(S, 'u', 'ue'), vs: S };
    case 'i': { const s = replaceLast(S, 'e', 'i'); return { sp: s, vs: s }; }
    case 'ie-i': return { sp: replaceLast(S, 'e', 'ie'), vs: replaceLast(S, 'e', 'i') };
    case 'ue-u': return { sp: replaceLast(S, 'o', 'ue'), vs: replaceLast(S, 'o', 'u') };
    case 'acc': return { sp: accentLastVowel(S), vs: S };
    default: throw new Error(`unbekannter Stammwechsel ${ch}`);
  }
}

const add = (stems6, endings) => stems6.map((s, i) => s + endings[i]);

function conjugateBase(inf, spec = {}) {
  const type = infinitiveType(inf);
  const S = inf.slice(0, -2);
  const { sp, vs } = stems(S, spec.ch);
  const orth = spec.orth;
  const t = {};

  // Presente
  let presStems;
  if (spec.uir) presStems = [S + 'y', S + 'y', S + 'y', S, S, S + 'y'];
  else presStems = [spec.yo !== undefined ? spec.yo : sp, sp, sp, S, S, sp];
  t.pres = add(presStems, ENDINGS.pres[type]);

  // Indefinido
  if (spec.pret) {
    t.indef = add(Array(6).fill(spec.pret), spec.pret.endsWith('j') ? ENDINGS.strongJ : ENDINGS.strong);
  } else if (spec.eer) {
    t.indef = add(Array(6).fill(S), ENDINGS.eer);
  } else if (spec.uir) {
    t.indef = add(Array(6).fill(S), ENDINGS.uir);
  } else {
    const e = ENDINGS.indef[type];
    t.indef = [fixOrth(S, orth, e[0]), S, vs, S, S, vs].map((s, i) => s + e[i]);
  }

  // Imperfecto, Futuro, Condicional
  t.imperf = add(Array(6).fill(S), ENDINGS.imperf[type]);
  const futStem = spec.fut || inf;
  t.fut = add(Array(6).fill(futStem), ENDINGS.fut);
  t.cond = add(Array(6).fill(futStem), ENDINGS.cond);

  // Presente de subjuntivo
  const se = ENDINGS.subj[type];
  let subjStems;
  if (spec.uir) subjStems = Array(6).fill(S + 'y');
  else if (spec.yo !== undefined) subjStems = Array(6).fill(spec.yo);
  else subjStems = [sp, sp, sp, vs, vs, sp];
  t.subj = subjStems.map((s, i) => fixOrth(s, orth, se[i]) + se[i]);

  // Gerundio und Participio
  const strongVowel = /[aeo]$/.test(S);
  const ger = spec.ger || (type === 'ar' ? S + 'ando' : (spec.eer || spec.uir ? S + 'yendo' : vs + 'iendo'));
  const part = spec.part || (type === 'ar' ? S + 'ado' : S + (strongVowel ? 'ído' : 'ido'));

  // Einzelkorrekturen
  if (spec.full) for (const [k, v] of Object.entries(spec.full)) t[k] = v.slice();
  if (spec.over) for (const [k, m] of Object.entries(spec.over)) for (const [i, f] of Object.entries(m)) t[k][Number(i)] = f;

  // Imperativ
  if (!spec.noimp) {
    const tu = spec.tu || t.pres[2];
    const vos = inf.replace(/r$/, 'd');
    // Platz 0 (yo) bleibt leer, damit die Indizes für alle Zeiten gleich gelten.
    t.imp = [null, tu, t.subj[2], t.subj[3], vos, t.subj[5]];
    if (spec.fullImp) t.imp = [null, ...spec.fullImp];
  }
  return { inf, ger, part, t };
}

// Reflexive Verben: Pronomen vor die finiten Formen, Infinitiv/Gerundio mit angehängtem Pronomen.
function withReflexive(res, spec) {
  const t = {};
  for (const k of Object.keys(res.t)) {
    t[k] = k === 'imp' ? res.t[k] : res.t[k].map((f, i) => `${REFL_PRONOUNS[i]} ${f}`);
  }
  const g = res.ger;
  return { inf: res.inf + 'se', ger: g.replace(/([ae])ndo$/, (m, v) => ACCENT[v] + 'ndo') + 'se', part: res.part, t };
}

function conjugate(inf, spec = {}) {
  let res = conjugateBase(inf, spec);
  if (spec.refl) res = withReflexive(res, spec);
  return res;
}

module.exports = { PERSONS, TENSES, TENSE_NAMES, conjugate, conjugateBase };
