# Konjugationsdaten

`verben.js` im Wurzelordner enthält die Konjugationstabellen der spanischen Verben des Grundwortschatzes. Die Datei wird **nicht von Hand gepflegt**, sondern aus den Regeln in diesem Ordner erzeugt:

```sh
node tools/konjugation/erzeugen.js            # schreibt verben.js
node tools/konjugation/erzeugen.js --pruefen  # vergleicht nur (Exit-Code 1 bei Abweichung)
```

Kein Netz, keine Abhängigkeiten. `npm test` prüft unter anderem, dass der Erzeuger genau die eingecheckte `verben.js` ergibt.

## Dateien

- `regeln.js`: regelmäßige Muster, Stammwechsel (`ie`, `ue`, `i`, `ie-i`, `ue-u` …), Rechtschreibwechsel (`c→qu`, `g→gu`, `z→c`), Verben auf -uir, auf Vokal + -er, reflexive Verben.
- `spezifikation.js`: je Infinitiv nur das, was vom Muster abweicht (unregelmäßige Stämme, Einzelformen). Neue Verben tragen sich hier ein.
- `erzeugen.js`: liest `vocabulary.js`, wählt die Verben der Gruppe „Common verbs“ aus und schreibt `verben.js`.

## Aufbau von `verben.js`

Ein Skript ohne Module: `const verbData = { version: 1, es: { … } }`.

- `es.persons`: die sechs Personen; `es.tenses`: `pres`, `indef`, `imperf`, `fut`, `cond`, `subj`, `imp`; `es.tenseNames`: Anzeigenamen.
- `es.verbs["g17"]`: Schlüssel ist die feste `id` aus `vocabulary.js`. Je Verb `inf`, `ger`, `part`, `t` (Formen je Zeit), `irr`, bei reflexiven Verben `refl: true`.
- Jede Zeit hat sechs Formen in der Reihenfolge von `persons`. Der Imperativ hat ebenfalls sechs Plätze, Platz 0 (yo) ist `null`; es gibt nur den bejahten Imperativ.
- `irr`: je Zeit die Indizes der Formen, die vom regelmäßigen Muster abweichen; dazu `ger: true` und `part: true`, wenn Gerundio oder Participio abweichen. Verglichen wird mit der Form, die entstünde, wenn das Verb ganz regelmäßig wäre. Als Abweichung zählen deshalb auch Stammwechsel, Rechtschreibwechsel (busqué) und Akzentverschiebungen (envío).
- `es.aux.haber`: dieselbe Struktur für `haber` (ohne Imperativ), für das Perfecto. `haber` steht nicht im Wortschatz.
- Reflexive Verben (quedarse): Formen mit Pronomen („me quedo“, „quédate“, „quedándose“).

## Entscheidungen

- Norm ist die RAE-Rechtschreibung von 2010: einsilbige Formen ohne Tilde (fui, fue, vio, dio, rio, riais).
- Imperativ: `tú` = 3. Person Präsens (Ausnahmen ten, ven, haz, di, ve, sé, sal, pon), `usted`, `nosotros`, `ustedes` = Subjuntivo, `vosotros` = Infinitiv mit -d. `ir` hat im Imperativ „vamos“.
- Einträge aus mehreren Wörtern („estar de pie“) sind nicht enthalten.

## Kontrolle

Die Formen wurden gegen zwei unabhängig frisch aufgeschriebene Tabellen verglichen, die den Erzeuger nicht kannten. Abweichungen wurden einzeln geklärt (siehe PR-Beschreibung).
