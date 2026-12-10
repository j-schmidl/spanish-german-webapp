# Vokabeln

Karteikarten für Spanisch und Französisch mit Deutsch, gebaut fürs Handy. Eine statische Seite ohne Build-Schritt und ohne fremde Ressourcen: Zum Lernen genügt es, `index.html` im Browser zu öffnen.

## Lernen

**Hot-Rotation statt Karteikasten.** Gelernt wird aus einer kleinen Arbeitsmenge (Vorgabe 20 Karten), nicht aus einer Warteschlange, die immer länger wird.

- **Kann ich:** Die Karte verlässt die Rotation sofort und kommt von selbst nicht wieder.
- **Nochmal:** Die Karte kommt nach drei anderen wieder.
- **Überspringen:** Die Karte geht ans Ende, ohne Bewertung.
- **Rückgängig** nimmt die letzte Bewertung zurück, auch per Taste Z.
- **Nachschub:** Wird die Rotation kleiner als eingestellt, rücken neue Karten nach, erst die eigenen (die neuesten zuerst), dann der Grundwortschatz von oben. Selbst Hineingelegtes kommt immer dazu, auch über die eingestellte Größe hinaus.

**Stapel öffnen** für einen Durchgang wie früher:

- **Neueste N:** zuerst die eigenen Vokabeln, dann der Grundwortschatz von unten.
- **Nr. von bis:** Positionen in der Gesamtliste. Mit „Alle als gekonnt“ markierst du einen Bereich, den du schon kannst, auf einmal.
- **Gekonnte wiederholen:** die am längsten gekonnten zuerst.
- **Eigene.**

Im Stapel legt „Nochmal“ die Karte in die Hot-Rotation. Am Ende lassen sich die Nochmal-Karten oder der ganze Stapel wiederholen.

Tasten am Rechner: Leertaste dreht um, ← nochmal, → kann ich, ↓ überspringen, Z rückgängig, Esc beendet.

**Konjugation:** Für die spanischen Verben des Grundwortschatzes gibt es Tabellen, auf der Karte nach dem Umdrehen und in der Liste, jeweils über „Konjugation“.
- Alle Zeiten, dazu Perfekt und verneinter Imperativ, die aus haber und dem Subjuntivo abgeleitet sind.
- Fett steht, was vom regelmäßigen Muster abweicht.
- Mit „Formen verdecken“ fragst du dich selbst ab: Antippen deckt eine Form auf.

## Eintragen

Unterwegs gehörte Wörter trägst du unter „Eintragen“ ein. Das geht nur angemeldet, siehe [Eingebettet betreiben](#eingebettet-betreiben).

- **Eine Seite reicht.** Die andere ergänzt die App von selbst, samt Beispielsatz, wenn die einbettende Seite das Übersetzen anbietet (siehe unten); sonst ergänzt du sie später. Bis dahin steht die Karte in der Liste unter „Ohne Übersetzung“, mit der Übersetzung kommt sie ganz oben in die Hot-Rotation. Findet sich keine, steht dort „Nicht übersetzbar“, bis du die Karte änderst.
- **Vollständige Karten** kommen ganz oben in die Hot-Rotation.
- **Schon vorhanden?** Gibt es das Wort schon, zeigt die App den Eintrag. Mit einem Tipp legst du die vorhandene Karte in die Rotation. Artikel, Akzente und Groß- und Kleinschreibung zählen dabei nicht.

## Liste

Die Liste ist durchsuchbar, in beiden Sprachen und auch ohne Akzente („manana“ findet „mañana“).

- **Filter:** Hot, Neu, Gekonnt, Eigene, Ohne Übersetzung.
- **Status:** Je Karte von Hand setzbar, oder für alle angezeigten auf einmal, mit Rückgängig.
- **Eigene Vokabeln:** ändern oder löschen.

## Daten

- **Speicherort:** Eigene Vokabeln und Lernstand liegen im Browser (`localStorage`, Schlüssel `vokabeln-v1`), je Sprache getrennt. Die App liest und schreibt nur Schlüssel, die mit `vokabeln-` beginnen, und kommt so anderen Seiten derselben Herkunft nicht in die Quere. Die Daten kommen nie in dieses Repo.
- **Sicherung:** Unter „Liste“ herunterladen und auf einem anderen Gerät einlesen; einlesen nur angemeldet. Wo Dateien nicht gehen, etwa eingebettet am Handy, geht beides auch als Text zum Kopieren und Einfügen. Beim Einlesen gewinnt je Karte der neuere Stand, nichts wird überschrieben. Gelöschte Karten bleiben als Grabstein mit Zeitstempel stehen, damit sie nicht zurückkommen.
- **Zwei offene Tabs** führen ihre Stände zusammen, statt sich zu überschreiben.
- **Grundwortschatz:** `vocabulary.js`. Jeder Eintrag hat eine feste ID (`g1` …). Sie ist der Schlüssel für den Lernstand und wird nie geändert oder neu vergeben.

Format des gespeicherten Dokuments: Kopf von [js/model.js](js/model.js).

## Eingebettet betreiben

Die App kann in einer anderen Seite eingebettet laufen. Die Elternseite übernimmt dann Anmeldung und Speicher, die App sieht kein Token.

- **Abgleich:** Die App arbeitet immer mit ihrer lokalen Kopie und gleicht per `postMessage` mit der Elternseite ab. Antwortet diese nicht, bleibt die App benutzbar und holt den Abgleich nach. Die Nachrichten beschreibt der Kopf von [js/sync.js](js/sync.js).
- **Einstellungen:** stehen in [js/config.js](js/config.js) und werden beim Ausliefern ersetzt.
  - `parentOrigin`: die Herkunft der Elternseite, ohne Pfad und ohne Schrägstrich am Ende. Nur von dort nimmt die App Nachrichten an, und nur dorthin schickt sie welche.
  - `loginUrl`: Ziel des Links „Anmelden“. Leer: `parentOrigin`.
  - `translateLanguages`: Sprachen, für die die Elternseite übersetzt. Vorgabe `['es']`, leer: keine Übersetzung.
- **Übersetzung:** Fehlt einer eigenen Vokabel eine Seite, fragt die App die Elternseite nach einer Übersetzung. Immer nur eine Anfrage, mit Abstand, Tageslimits und Pausen, wenn die Gegenseite nicht antwortet. Übernommen wird nur in leere Felder und nur, solange die Vokabel seit der Anfrage unverändert ist. Nachrichten und Grenzen beschreibt der Kopf von [js/translate.js](js/translate.js).
- **Nur angemeldet eintragen:** Eigene Vokabeln eintragen, ändern, löschen und eine Sicherung einlesen geht nur eingebettet in die Elternseite aus `parentOrigin`, also angemeldet. Allein aufgerufen kann man nur lernen, ohne `parentOrigin` immer. Lernen und Herunterladen gehen immer.

Die Seite kommt ohne Inline-Skripte und Inline-Styles aus und läuft daher unter einer strengen Content-Security-Policy (`default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'`).

## Entwickeln

```sh
npm test    # Lernlogik, Speicher, Abgleich und Übersetzung, mit node:test (Node 22), ohne Abhängigkeiten
```

| Datei | Inhalt |
|---|---|
| `index.html`, `styles.css` | Seite und Gestaltung |
| `js/app.js` | Oberfläche |
| `js/model.js` | Lernlogik: Hot-Rotation, Stapel, eigene Vokabeln, Zusammenführen |
| `js/store.js` | Speicher im Browser, mit Versionsnummer |
| `js/sync.js` | Abgleich mit einer einbettenden Seite |
| `js/translate.js` | Übersetzung über die einbettende Seite: Warteschlange mit Grenzen |
| `js/config.js` | Einstellungen für den Betrieb |
| `vocabulary.js` | Grundwortschatz Deutsch, Spanisch, Französisch |
| `verben.js` | Konjugationstabellen der spanischen Verben, erzeugt von `tools/konjugation/` |
| `js/verbs.js` | bereitet eine Tabelle zum Anzeigen auf, mit abgeleitetem Perfekt und verneintem Imperativ |
| `tests/` | Tests |
