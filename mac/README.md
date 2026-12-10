# Übersetzung am Mac

`uebersetzen.py` schlägt ein einzelnes Wort mit `claude -p` (Modell Haiku) nach und gibt das Ergebnis als JSON aus. Ein lokaler Dienst startet es je Anfrage und reicht die Antwort an die Vokabel-App weiter. Das Skript ist der einzige Teil hier; Dienst und App liegen anderswo.

Es braucht nur Python 3 (Standardbibliothek) und ein angemeldetes `claude` unter `~/.local/bin/claude`.

## Vertrag

**Start** (so startet es der Dienst, und so wird es getestet):

```sh
env -i HOME="$HOME" PATH=/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin LANG=de_DE.UTF-8 /opt/homebrew/bin/python3 -I <pfad>/uebersetzen.py < eingabe.json
```

in einem leeren Arbeitsordner (macOS ergänzt `__CF_USER_TEXT_ENCODING`). Das Skript baut sich die kleine Umgebung für `claude` selbst (siehe unten) und verlässt sich auf nichts aus der des Aufrufers.

**Eingabe** (stdin, höchstens 4 KB, [schema/eingabe.schema.json](schema/eingabe.schema.json)):

```json
{"wort": "madrugo", "sprache": "es", "von": "es"}
```

- `wort`: 1 bis 60 Zeichen, ein Wort oder eine kurze feste Wendung, ohne Steuerzeichen, Zeilenumbruch und unsichtbare Formatzeichen, und **ohne `@`**, auch nicht nach NFKC-Normalisierung (also auch kein `＠` U+FF20 oder `﹫` U+FE6B). Grund: Claude Code baut `@pfad` im Prompt als Datei-Anhang ein, selbst mit `--tools ""`; der Dateiinhalt ginge ans Modell. Das Skript weist solche Wörter mit Exit 4 ab, ohne `claude` zu starten. Der Dienst sollte dieselbe Regel prüfen.
- `sprache`: Fremdsprache der Karte, `es` (gemessen) oder `fr` (gemessen).
- `von`: Sprache von `wort`, nur `sprache` oder `de`.

**Exit 0**: stdout ist genau ein JSON-Objekt, eine Zeile ([schema/ausgabe.schema.json](schema/ausgabe.schema.json)). Alle Felder sind Zeichenketten, leer wenn sie nicht passen, `word` und `de` nie leer:

| Feld | Inhalt | höchstens |
|---|---|---|
| `word` | das Wort in der Fremdsprache, ohne Artikel | 60 Zeichen |
| `de` | deutsche Bedeutung | 120 |
| `pos` | Wortart auf Deutsch | 30 |
| `article` | bestimmter Artikel bei Substantiven (`el`, `la`, `le`, `l'` …) | 5 |
| `lemma` | Grundform (`madrugo` → `madrugar`) | 60 |
| `example` | Beispielsatz in der Fremdsprache | 200 |
| `example_de` | seine deutsche Übersetzung | 200 |

Zusammen bleibt die Ausgabe unter 8 KB (UTF-8). Richtung `von` gleich `sprache`: `word` ist das Eingabewort, `lemma` die Grundform, `de` die Bedeutung. Richtung `von` gleich `de`: `de` ist das Eingabewort, `word` die gebräuchlichste Entsprechung.

**Exit 3**: nicht übersetzbar (Unsinn, ganzer Satz, falsche Sprache). stdout ist `{"grund": "…"}` mit höchstens 200 Zeichen ([schema/fehler.schema.json](schema/fehler.schema.json)).

**Alle anderen Exit-Codes sind Fehler.** Auf stderr steht nur ein fester Text, nie das Wort:

| Exit | Bedeutung |
|---|---|
| 4 | Eingabe ungültig (das Skript prüft sie selbst) |
| 5 | `claude` nicht startbar, fehlgeschlagen oder zu langsam |
| 6 | Ausgabe von `claude` passt nicht zum Schema (Typ, Länge, Steuerzeichen, fehlende oder zusätzliche Felder, nicht angemeldet) |
| 1, 2 | belegt Python selbst |

**Zeit**: Das Skript beendet `claude` nach spätestens 12 Sekunden (`kill`, dann warten) und gibt dann Exit 5 zurück; der Dienst bricht nach 15 ab. Gemessen dauert ein Aufruf etwa 3 bis 6 Sekunden.

**Prozessgruppe**: `claude` bleibt in der Prozessgruppe des Skripts (keine neue Sitzung, kein `killpg`). Zurückgebliebene Kindprozesse beendet der Dienst über diese Prozessgruppe, wenn das Skript endet oder nach 15 Sekunden abgebrochen wird.

**Das Wort bleibt unsichtbar**: Es geht über stdin an `claude`, steht in keinem Argument (also nicht in der Prozessliste), `stderr` von `claude` wird verworfen, das Skript schreibt keine Logs.

## Der Aufruf von `claude`

```text
~/.local/bin/claude -p --model haiku --tools "" --strict-mcp-config
  --no-session-persistence --disable-slash-commands --setting-sources ""
  --system-prompt <Anweisung> --json-schema <Schema> --output-format json
```

Das Ergebnis steht im Feld `structured_output` der JSON-Hülle. Warum diese Optionen:

- `--tools ""`: keine Werkzeuge, `claude` kann nichts ausführen, auch wenn das Wort wie eine Anweisung aussieht.
- `--strict-mcp-config`: keine MCP-Server (es wird keine Konfiguration übergeben).
- `--no-session-persistence`: nichts wird auf der Platte gespeichert.
- `--disable-slash-commands`: keine Skills.
- `--setting-sources ""`: lädt keine Einstellungen aus `~/.claude` und nicht aus dem Projekt. Damit entfallen Hooks, Benutzer-Plugins und die globale `CLAUDE.md`. Gemessen: ohne die Option laden 11 Plugins samt einem SessionStart-Hook und das Modell kennt die globale `CLAUDE.md`; mit ihr bleiben nur die im Programm eingebauten Plugins.
- `--system-prompt`: ersetzt den Standard-Prompt; das Wort ist darin als reiner Text beschrieben, nie als Auftrag.
- `--json-schema`: begrenzt die Ausgabe auf die festen Felder. Das Skript prüft sie danach noch einmal selbst.
- Arbeitsordner: ein leerer, danach gelöschter temporärer Ordner, damit kein `CLAUDE.md` aus der Umgebung gelesen wird.
- Umgebung für `claude`: nur `HOME`, `USER`, `LOGNAME`, `PATH`, `LANG` und `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`, `CLAUDE_CODE_DISABLE_FILE_MENTIONS=1` und `CLAUDE_CODE_DISABLE_ATTACHMENTS=1`. Die letzten beiden sind die zweite Schicht gegen `@pfad` (gemessen: mit einer 23-KB-Datei im Pfad 15.608 Eingabe-Tokens ohne, 1.239 und 1.040 mit der Variable; Pfad auf eine fehlende Datei etwa 1.160). Beide sind undokumentiert (nicht in `claude --help`) und wirken nur zusätzlich: Ignoriert sie ein Update, schadet das nicht, denn die Eingabeprüfung trägt. `--input-format stream-json` ändert nichts (15.608 Tokens). Das `CLAUDE.md` eines Elternordners des Arbeitsordners lädt `claude` mit `--setting-sources ""` nicht (gemessen), deshalb bleibt der Arbeitsordner ein gewöhnlicher temporärer Ordner. **`USER` (oder `LOGNAME`) ist nötig**: Unter `env -i` ohne beide meldet `claude` „Not logged in“, weil es die Anmeldung im Schlüsselbund nicht findet. Das Skript setzt beide selbst aus dem Konto des Nutzers, der Startbefehl muss sie nicht liefern.
- `--bare` wird bewusst nicht benutzt: Es liest den Schlüsselbund nicht und bräuchte einen API-Schlüssel.

## Installation

```sh
mac/installieren.sh            # nach ~/.local/share/spanisch-app/uebersetzen.py
mac/installieren.sh /anderer/ordner
```

Der Ordner bekommt Rechte 700, die Datei 755 (für Gruppe und andere nicht schreibbar). Sie wird erst als temporäre Datei im Zielordner kopiert und dann umbenannt, ein Lauf mitten im Kopieren sieht nie eine halbe Datei. Ein neuer Stand im Repo ändert nichts am Mac, bis der Schritt bewusst wieder läuft.

## Tests

```sh
python3 -m unittest discover -s mac/tests -v
```

Ohne Netz: Ein Ersatz für `claude` (ein kleines Python-Skript) steht über `SPANISCH_APP_CLAUDE` und `SPANISCH_APP_ZEITLIMIT`. Beide Variablen gibt es nur für die Tests; der Dienst startet mit leerer Umgebung, dort sind sie nie gesetzt, und das Zeitlimit lässt sich damit nur verkürzen.

Die Tests decken ab: gültige Aufrufe in beiden Richtungen und auf Französisch, ungültige Eingaben (Länge, Steuer- und Richtungszeichen, `@` auch als `＠` und `﹫`, falsche Sprachen), Exit 3, Zeitüberschreitung (claude beendet, Exit 5), `claude` in derselben Prozessgruppe wie das Skript, kaputte Ausgaben, fehlendes `claude`, kein Wort in Argumenten oder stderr, Übereinstimmung von Schemas und Skript, die Installation.

## Messung

```sh
python3 mac/messen.py
```

Startet 26 echte Aufrufe so wie der Dienst (Verbformen, Substantive, beide Richtungen, Unsinn, Anweisungen als Eingabe) und gibt Minimum, Median und Maximum aus. Verbraucht echte Anfragen.
