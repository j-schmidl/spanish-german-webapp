'use strict';
// Erzeugt verben.js im Wurzelordner des Repos aus vocabulary.js und den Regeln:
//   node tools/konjugation/erzeugen.js
// Ohne Argument wird die Datei geschrieben, mit --pruefen nur verglichen (Exit-Code 1 bei Abweichung).

const fs = require('node:fs');
const path = require('node:path');
const { PERSONS, TENSES, TENSE_NAMES, conjugate, conjugateBase } = require('./regeln.js');
const { SPEC } = require('./spezifikation.js');

const ROOT = path.join(__dirname, '..', '..');
const GROUP_START = '// --- Common verbs ---';
const GROUP_END = '// --- Family ---';

function loadVocabulary(root = ROOT) {
  const src = fs.readFileSync(path.join(root, 'vocabulary.js'), 'utf8');
  return new Function(`${src}\nreturn vocabularyData;`)();
}

// Einträge der Gruppe „Common verbs“, deren es genau ein Infinitiv ist (auch mit -se).
// Mehrwortausdrücke („estar de pie“, „tener que“) kommen nicht hinein und werden gemeldet.
function selectVerbs(root = ROOT) {
  const src = fs.readFileSync(path.join(root, 'vocabulary.js'), 'utf8');
  const lines = src.split('\n');
  const a = lines.findIndex((l) => l.includes(GROUP_START));
  const b = lines.findIndex((l) => l.includes(GROUP_END));
  if (a < 0 || b < 0) throw new Error('Gruppe "Common verbs" nicht gefunden');
  const vocab = loadVocabulary(root);
  const ids = lines.slice(a, b).map((l) => /id: "(g\d+)"/.exec(l)).filter(Boolean).map((m) => m[1]);
  const verbs = [];
  const skipped = [];
  for (const id of ids) {
    const entry = vocab.find((v) => v.id === id);
    if (/^[a-záéíóúñ]*(ar|er|ir|ír)(se)?$/.test(entry.es)) verbs.push({ id, es: entry.es });
    else skipped.push({ id, es: entry.es });
  }
  return { verbs, skipped };
}

function irregularMarks(inf, spec, res) {
  // Vergleichsform: dasselbe Verb ohne jede Besonderheit (reflexive Imperative bleiben wie angegeben).
  const naive = conjugate(inf, spec.refl ? { refl: true, fullImp: spec.naiveImp || spec.fullImp } : {});
  const irr = {};
  for (const tense of TENSES) {
    if (!res.t[tense]) continue;
    const idx = [];
    res.t[tense].forEach((f, i) => { if (f !== null && f !== naive.t[tense][i]) idx.push(i); });
    if (idx.length) irr[tense] = idx;
  }
  if (res.ger !== naive.ger) irr.ger = true;
  // Participio ohne Besonderheit: immer -ado / -ido, auch nach Vokal (leído trägt also einen Akzent mehr).
  const S = inf.slice(0, -2);
  const naivePart = S + (/ar$/.test(inf) ? 'ado' : 'ido');
  if (res.part !== naivePart) irr.part = true;
  return irr;
}

function buildEntry(base) {
  const spec = SPEC[base] || {};
  const res = conjugate(base, spec);
  const entry = { inf: res.inf, ger: res.ger, part: res.part, t: res.t, irr: irregularMarks(base, spec, res) };
  if (spec.refl) entry.refl = true;
  return entry;
}

function build(root = ROOT) {
  const { verbs, skipped } = selectVerbs(root);
  const out = {};
  for (const { id, es } of verbs) {
    const refl = /se$/.test(es) && !/^(ser|ver)$/.test(es);
    const base = refl ? es.slice(0, -2) : es;
    const spec = SPEC[base];
    if (refl && !(spec && spec.refl)) throw new Error(`${es}: reflexives Verb ohne Spezifikation`);
    if (!refl && spec && spec.refl) throw new Error(`${es}: Spezifikation reflexiv, Eintrag nicht`);
    out[id] = buildEntry(base);
    if (out[id].inf !== es) throw new Error(`${id}: ${out[id].inf} ≠ ${es}`);
  }
  const data = {
    version: 1,
    es: {
      persons: PERSONS,
      tenses: TENSES,
      tenseNames: TENSE_NAMES,
      verbs: out,
      aux: { haber: buildEntry('haber') },
    },
  };
  return { data, skipped };
}

// Kompakte, stabile Ausgabe: Objekte einzeln pro Zeile, Listen in einer Zeile.
function ser(value, indent) {
  const pad = '  '.repeat(indent);
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => ser(v, indent)).join(', ')}]`;
  const keys = Object.keys(value);
  if (!keys.length) return '{}';
  const inline = keys.every((k) => typeof value[k] !== 'object' || value[k] === null || Array.isArray(value[k]));
  if (inline && indent >= 4) return `{ ${keys.map((k) => `${JSON.stringify(k)}: ${ser(value[k], indent)}`).join(', ')} }`;
  return `{\n${keys.map((k) => `${pad}  ${JSON.stringify(k)}: ${ser(value[k], indent + 1)}`).join(',\n')}\n${pad}}`;
}

function render(data) {
  return [
    '// Konjugationstabellen für die spanischen Verben des Grundwortschatzes.',
    '// GENERIERT von tools/konjugation/erzeugen.js: nicht von Hand ändern, sondern die Regeln dort anpassen und neu erzeugen.',
    '// Schlüssel ist die feste ID aus vocabulary.js. irr: Indizes der Formen, die vom regelmäßigen Muster abweichen.',
    `const verbData = ${ser(data, 0)};`,
    '',
  ].join('\n');
}

if (require.main === module) {
  const { data, skipped } = build();
  const text = render(data);
  const file = path.join(ROOT, 'verben.js');
  if (process.argv.includes('--pruefen')) {
    const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text;
    console.log(same ? 'verben.js ist aktuell' : 'verben.js weicht vom Erzeuger ab');
    process.exit(same ? 0 : 1);
  }
  fs.writeFileSync(file, text);
  const n = Object.keys(data.es.verbs).length;
  console.log(`verben.js geschrieben: ${n} Verben + haber`);
  if (skipped.length) console.log('Ausgelassen (kein einzelner Infinitiv): ' + skipped.map((s) => `${s.id} ${s.es}`).join(', '));
}

module.exports = { build, render, selectVerbs, loadVocabulary, buildEntry };
