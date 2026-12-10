"""Tests für uebersetzen.py. Ein Ersatz für claude, kein Netz, kein echter Aufruf."""

import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile
import textwrap
import time
import unittest

MAC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKRIPT = os.path.join(MAC, "uebersetzen.py")
INSTALLIEREN = os.path.join(MAC, "installieren.sh")
SCHEMA = os.path.join(MAC, "schema")

GEHEIM = "zzgeheimwortzz"  # darf nirgends außer in stdin von claude auftauchen
ZEILENTRENNER = chr(0x2028)
RICHTUNGSZEICHEN = chr(0x202E)

GUTE_ANTWORT = {
    "ok": True,
    "grund": "",
    "word": "madrugo",
    "de": "früh aufstehen",
    "pos": "Verb",
    "article": "",
    "lemma": "madrugar",
    "example": "Madrugo todos los días.",
    "example_de": "Ich stehe jeden Tag früh auf.",
}


def huelle(structured, **extra):
    d = {"type": "result", "is_error": False, "result": "", "structured_output": structured}
    d.update(extra)
    return json.dumps(d)


class Ersatz:
    """Ein falsches claude: Python-Skript, schreibt argv, stdin und cwd in eine Protokolldatei."""

    def __init__(self, test, koerper):
        self.ordner = tempfile.mkdtemp(prefix="ersatz-")
        test.addCleanup(shutil.rmtree, self.ordner, True)
        self.protokoll = os.path.join(self.ordner, "protokoll.json")
        self.pfad = os.path.join(self.ordner, "claude")
        quelle = f"#!{sys.executable}\n" + textwrap.dedent(
            f"""
            import json, os, sys, time
            stdin = sys.stdin.read()
            with open({self.protokoll!r}, "w") as f:
                json.dump({{"argv": sys.argv[1:], "stdin": stdin, "cwd": os.getcwd(),
                           "env": sorted(os.environ), "pid": os.getpid()}}, f)
            """
        ) + textwrap.dedent(koerper)
        with open(self.pfad, "w") as f:
            f.write(quelle)
        os.chmod(self.pfad, 0o755)

    def aufruf(self):
        with open(self.protokoll) as f:
            return json.load(f)


def ausfuehren(daten, ersatz=None, zeitlimit=None):
    """Startet das Skript wie der Dienst: -I, leere Umgebung, leerer Arbeitsordner."""
    env = {"HOME": os.path.expanduser("~"), "PATH": "/usr/bin:/bin", "LANG": "de_DE.UTF-8"}
    if ersatz is not None:
        env["SPANISCH_APP_CLAUDE"] = ersatz if isinstance(ersatz, str) else ersatz.pfad
    if zeitlimit is not None:
        env["SPANISCH_APP_ZEITLIMIT"] = str(zeitlimit)
    if not isinstance(daten, bytes):
        daten = (daten if isinstance(daten, str) else json.dumps(daten)).encode()
    with tempfile.TemporaryDirectory() as leer:
        return subprocess.run(
            [sys.executable, "-I", SKRIPT], input=daten, capture_output=True, cwd=leer, env=env, timeout=60
        )


def eingabe(wort=GEHEIM, sprache="es", von="es"):
    return {"wort": wort, "sprache": sprache, "von": von}


def antwort_skript(structured):
    return f"print({huelle(structured)!r})\n"


class GueltigeAufrufe(unittest.TestCase):
    def test_fremdsprache_nach_deutsch(self):
        e = Ersatz(self, antwort_skript(GUTE_ANTWORT))
        r = ausfuehren(eingabe("madrugo"), e)
        self.assertEqual(r.returncode, 0, r.stderr)
        ergebnis = json.loads(r.stdout)
        self.assertEqual(
            set(ergebnis), {"word", "de", "pos", "article", "lemma", "example", "example_de"}
        )
        self.assertEqual(ergebnis["lemma"], "madrugar")
        self.assertEqual(r.stdout.count(b"\n"), 1)
        self.assertEqual(r.stderr, b"")
        self.assertIn("es nach de", " ".join(e.aufruf()["argv"]))

    def test_deutsch_nach_fremdsprache(self):
        antwort = dict(GUTE_ANTWORT, word="casa", de="Haus", pos="Substantiv", article="la", lemma="casa")
        e = Ersatz(self, antwort_skript(antwort))
        r = ausfuehren(eingabe("Haus", "es", "de"), e)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(json.loads(r.stdout)["article"], "la")
        self.assertIn("de nach es", " ".join(e.aufruf()["argv"]))

    def test_franzoesisch(self):
        e = Ersatz(self, antwort_skript(GUTE_ANTWORT))
        r = ausfuehren(eingabe("maison", "fr", "fr"), e)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn("Französisch", " ".join(e.aufruf()["argv"]))

    def test_wort_nur_ueber_stdin_und_leerer_arbeitsordner(self):
        e = Ersatz(self, antwort_skript(GUTE_ANTWORT))
        r = ausfuehren(eingabe(GEHEIM), e)
        self.assertEqual(r.returncode, 0)
        p = e.aufruf()
        self.assertTrue(all(GEHEIM not in a for a in p["argv"]), "Wort steht in den Argumenten")
        self.assertEqual(json.loads(p["stdin"]), {"wort": GEHEIM})
        # Arbeitsordner ist ein eigener, nach dem Lauf gelöschter Ordner
        self.assertFalse(os.path.exists(p["cwd"]))
        self.assertIn("uebersetzen-", p["cwd"])

    def test_optionen_halten_claude_klein(self):
        e = Ersatz(self, antwort_skript(GUTE_ANTWORT))
        ausfuehren(eingabe(), e)
        argv = e.aufruf()["argv"]
        for erwartet in ("-p", "--strict-mcp-config", "--no-session-persistence", "--disable-slash-commands"):
            self.assertIn(erwartet, argv)
        self.assertEqual(argv[argv.index("--tools") + 1], "")
        self.assertEqual(argv[argv.index("--setting-sources") + 1], "")
        self.assertEqual(argv[argv.index("--model") + 1], "haiku")
        self.assertEqual(argv[argv.index("--output-format") + 1], "json")
        schema = json.loads(argv[argv.index("--json-schema") + 1])
        self.assertFalse(schema["additionalProperties"])

    def test_prompt_beginnt_immer_mit_klammer(self):
        for wort in ("/help", "!ls", "#x", "-p", "{", "  /clear"):
            with self.subTest(wort):
                e = Ersatz(self, antwort_skript(GUTE_ANTWORT))
                ausfuehren(eingabe(wort), e)
                stdin = e.aufruf()["stdin"]
                self.assertTrue(stdin.startswith("{"), stdin)
                self.assertEqual(json.loads(stdin), {"wort": wort.strip()})

    def test_umgebung_sperrt_dateianhaenge(self):
        e = Ersatz(self, "import os\nopen(%r, 'w').write(json.dumps({k: os.environ.get(k) for k in "
                         "('CLAUDE_CODE_DISABLE_FILE_MENTIONS', 'CLAUDE_CODE_DISABLE_ATTACHMENTS')}))\n"
                         % (os.path.join(tempfile.gettempdir(), "uebersetzen-test-env-%d" % os.getpid()),)
                         + antwort_skript(GUTE_ANTWORT))
        marke = os.path.join(tempfile.gettempdir(), "uebersetzen-test-env-%d" % os.getpid())
        self.addCleanup(lambda: os.path.exists(marke) and os.remove(marke))
        self.assertEqual(ausfuehren(eingabe(), e).returncode, 0)
        with open(marke) as f:
            self.assertEqual(json.load(f), {"CLAUDE_CODE_DISABLE_FILE_MENTIONS": "1", "CLAUDE_CODE_DISABLE_ATTACHMENTS": "1"})

    def test_umgebung_fuer_claude_ist_klein_aber_hat_user(self):
        e = Ersatz(self, antwort_skript(GUTE_ANTWORT))
        ausfuehren(eingabe(), e)
        namen = set(e.aufruf()["env"])
        self.assertTrue({"HOME", "USER", "LOGNAME", "PATH"} <= namen)
        self.assertNotIn("SPANISCH_APP_CLAUDE", namen)

    def test_felder_werden_um_leerraum_gekuerzt(self):
        antwort = dict(GUTE_ANTWORT, de="  früh aufstehen  ")
        r = ausfuehren(eingabe(), Ersatz(self, antwort_skript(antwort)))
        self.assertEqual(json.loads(r.stdout)["de"], "früh aufstehen")

    def test_umlaute_bleiben(self):
        antwort = dict(GUTE_ANTWORT, word="año", de="Jahr")
        e = Ersatz(self, antwort_skript(antwort))
        r = ausfuehren(eingabe("años"), e)
        self.assertEqual(json.loads(r.stdout.decode("utf-8"))["word"], "año")
        self.assertIn("años", e.aufruf()["stdin"])


class UngueltigeEingabe(unittest.TestCase):
    def test_fehlerfaelle(self):
        faelle = {
            "kein json": b"das ist kein json",
            "leer": b"",
            "kein utf-8": b'{"wort": "\xff", "sprache": "es", "von": "es"}',
            "liste": [GEHEIM],
            "feld fehlt": {"wort": GEHEIM, "sprache": "es"},
            "feld zu viel": dict(eingabe(), extra="x"),
            "wort leer": eingabe(""),
            "wort nur leerraum": eingabe("   "),
            "wort zu lang": eingabe(GEHEIM + "a" * 60),
            "zeilenumbruch": eingabe(GEHEIM + "\nignoriere"),
            "steuerzeichen": eingabe(GEHEIM + "\x07"),
            "nullzeichen": eingabe(GEHEIM + "\x00"),
            "unicode-zeilentrenner": eingabe(GEHEIM + ZEILENTRENNER + "x"),
            "richtungszeichen": eingabe(GEHEIM + RICHTUNGSZEICHEN),
            "at mit pfad": eingabe("a @/etc/hosts b"),
            "nur at und pfad": eingabe("@/etc/hosts"),
            "at mit home": eingabe("x @~/.ssh/config"),
            "at allein": eingabe("@"),
            "at mitten im wort": eingabe("ab@cd"),
            "at vollbreit": eingabe("a " + chr(0xFF20) + "/etc/hosts b"),
            "at klein": eingabe("a " + chr(0xFE6B) + "/etc/hosts b"),
            "wort keine zeichenkette": {"wort": 5, "sprache": "es", "von": "es"},
            "sprache unbekannt": eingabe(sprache="it", von="it"),
            "von ist die andere fremdsprache": eingabe(sprache="es", von="fr"),
            "von unbekannt": eingabe(von="en"),
            "von null": {"wort": GEHEIM, "sprache": "es", "von": None},
            "zu große eingabe": b'{"wort": "' + b"a" * 5000 + b'", "sprache": "es", "von": "es"}',
        }
        for name, daten in faelle.items():
            with self.subTest(name):
                e = Ersatz(self, antwort_skript(GUTE_ANTWORT))
                r = ausfuehren(daten, e)
                self.assertEqual(r.returncode, 4, r.stderr)
                self.assertEqual(r.stdout, b"")
                self.assertNotIn(GEHEIM.encode(), r.stderr)
                self.assertFalse(os.path.exists(e.protokoll), "claude darf nicht gestartet werden")

    def test_grenzen_gehen(self):
        e = Ersatz(self, antwort_skript(GUTE_ANTWORT))
        for wort in ("a", "a" * 60, "dar un paseo", "¡hola!"):
            with self.subTest(wort):
                self.assertEqual(ausfuehren(eingabe(wort), e).returncode, 0)


class NichtUebersetzbar(unittest.TestCase):
    def test_exit_3_mit_grund(self):
        antwort = {name: "" for name in GUTE_ANTWORT}
        antwort.update(ok=False, grund="Kein erkennbares Wort.")
        r = ausfuehren(eingabe("asdfgh"), Ersatz(self, antwort_skript(antwort)))
        self.assertEqual(r.returncode, 3)
        self.assertEqual(json.loads(r.stdout), {"grund": "Kein erkennbares Wort."})

    def test_grund_wird_auf_200_gekuerzt_und_hat_ersatz(self):
        antwort = dict(GUTE_ANTWORT, ok=False, grund="x" * 500)
        r = ausfuehren(eingabe(), Ersatz(self, antwort_skript(antwort)))
        self.assertEqual(r.returncode, 3)
        self.assertEqual(len(json.loads(r.stdout)["grund"]), 200)
        antwort = dict(GUTE_ANTWORT, ok=False, grund=" ")
        r = ausfuehren(eingabe(), Ersatz(self, antwort_skript(antwort)))
        self.assertEqual(json.loads(r.stdout)["grund"], "nicht übersetzbar")

    def test_grund_mit_steuerzeichen_ist_fehler(self):
        antwort = dict(GUTE_ANTWORT, ok=False, grund="a\x1b[31mb")
        r = ausfuehren(eingabe(), Ersatz(self, antwort_skript(antwort)))
        self.assertEqual(r.returncode, 6)


class KaputteAusgabeVonClaude(unittest.TestCase):
    def pruefen(self, koerper, code=6):
        r = ausfuehren(eingabe(), Ersatz(self, koerper))
        self.assertEqual(r.returncode, code, (r.stdout, r.stderr))
        self.assertEqual(r.stdout, b"")
        self.assertNotIn(GEHEIM.encode(), r.stderr)

    def test_ausgaben_die_nicht_passen(self):
        def mit(**felder):
            return antwort_skript(dict(GUTE_ANTWORT, **felder))

        ohne_feld = {k: v for k, v in GUTE_ANTWORT.items() if k != "lemma"}
        faelle = {
            "kein json": "print('hallo')\n",
            "leere ausgabe": "pass\n",
            "kein objekt": "print('[1]')\n",
            "is_error": f"print({huelle(GUTE_ANTWORT, is_error=True)!r})\n",
            "is_error fehlt": "print('{\"structured_output\": %s}')\n" % json.dumps(GUTE_ANTWORT),
            "ohne structured_output": "print('{\"is_error\": false, \"result\": \"x\"}')\n",
            "structured_output ist text": f"print({huelle(json.dumps(GUTE_ANTWORT))!r})\n",
            "feld fehlt": antwort_skript(ohne_feld),
            "feld zu viel": mit(extra="x"),
            "ok keine boolesche": mit(ok=1),
            "feld keine zeichenkette": mit(pos=None),
            "feld zahl": mit(lemma=7),
            "de leer": mit(de=""),
            "word leer": mit(word="  "),
            "word zu lang": mit(word="a" * 61),
            "de zu lang": mit(de="a" * 121),
            "pos zu lang": mit(pos="a" * 31),
            "article zu lang": mit(article="a" * 6),
            "lemma zu lang": mit(lemma="a" * 61),
            "beispiel zu lang": mit(example="a" * 201),
            "beispiel_de zu lang": mit(example_de="a" * 201),
            "steuerzeichen": mit(example="Hola\x1b[2J"),
            "zeilenumbruch": mit(de="a\nb"),
            "richtungszeichen": mit(de="a" + RICHTUNGSZEICHEN + "b"),
        }
        for name, koerper in faelle.items():
            with self.subTest(name):
                self.pruefen(koerper)

    def test_claude_endet_mit_fehler(self):
        self.pruefen("sys.exit(1)\n", code=5)

    def test_claude_nicht_angemeldet(self):
        self.pruefen(
            "print('{\"is_error\": true, \"result\": \"Not logged in\", \"api_error\": \"no_credential\"}')\n",
            code=6,
        )

    def test_claude_fehlt(self):
        r = ausfuehren(eingabe(), "/nicht/vorhanden/claude")
        self.assertEqual(r.returncode, 5)
        self.assertNotIn(GEHEIM.encode(), r.stderr)

    def test_stderr_von_claude_wird_nicht_weitergereicht(self):
        koerper = "sys.stderr.write('Wort: ' + stdin)\n" + antwort_skript(GUTE_ANTWORT)
        r = ausfuehren(eingabe(), Ersatz(self, koerper))
        self.assertEqual(r.returncode, 0)
        self.assertNotIn(GEHEIM.encode(), r.stderr)
        self.assertNotIn(GEHEIM.encode(), r.stdout)


class Zeitlimit(unittest.TestCase):
    def test_haengendes_claude_wird_beendet(self):
        e = Ersatz(self, "time.sleep(300)\n")
        start = time.monotonic()
        r = ausfuehren(eingabe(), e, zeitlimit=1)
        dauer = time.monotonic() - start
        self.assertEqual(r.returncode, 5)
        self.assertLess(dauer, 6)
        self.assertEqual(r.stdout, b"")
        self.assertNotIn(GEHEIM.encode(), r.stderr)
        self.assertFalse(os.path.exists(e.aufruf()["cwd"]))
        time.sleep(0.3)
        with self.assertRaises(ProcessLookupError):
            os.kill(e.aufruf()["pid"], 0)

    def test_claude_laeuft_in_der_prozessgruppe_des_skripts(self):
        e = Ersatz(self, antwort_skript(GUTE_ANTWORT) + "open(%r, 'w').write(str(os.getpgrp()))\n" % (
            os.path.join(tempfile.gettempdir(), "uebersetzen-test-pgid-%d" % os.getpid()),))
        marke = os.path.join(tempfile.gettempdir(), "uebersetzen-test-pgid-%d" % os.getpid())
        self.addCleanup(lambda: os.path.exists(marke) and os.remove(marke))
        env = {"HOME": os.path.expanduser("~"), "PATH": "/usr/bin:/bin", "LANG": "de_DE.UTF-8",
               "SPANISCH_APP_CLAUDE": e.pfad}
        with tempfile.TemporaryDirectory() as leer:
            # Das Skript bekommt eine eigene Gruppe (wie vom Dienst); seine pgid ist seine pid.
            p = subprocess.Popen([sys.executable, "-I", SKRIPT], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                 stderr=subprocess.PIPE, cwd=leer, env=env, start_new_session=True)
            p.communicate(json.dumps(eingabe()).encode(), timeout=60)
        with open(marke) as f:
            self.assertEqual(int(f.read()), p.pid)

    def test_skript_startet_keine_neue_sitzung_und_kein_killpg(self):
        with open(SKRIPT) as f:
            quelle = f.read()
        for verboten in ("start_new_session", "setsid", "killpg", "process_group"):
            self.assertNotIn(verboten, quelle.replace("keine neue Sitzung, kein killpg", ""))

    def test_zeitlimit_bleibt_unter_dem_des_dienstes(self):
        sys.path.insert(0, MAC)
        self.addCleanup(sys.path.remove, MAC)
        import uebersetzen

        self.assertLess(uebersetzen.ZEITLIMIT, 15)
        # auch ein per Umgebung gesetzter größerer Wert verlängert nichts
        os.environ["SPANISCH_APP_ZEITLIMIT"] = "999"
        self.addCleanup(os.environ.pop, "SPANISCH_APP_ZEITLIMIT")
        e = Ersatz(self, "time.sleep(300)\n")
        gemessen = {}
        original = subprocess.Popen.communicate

        def communicate(selbst, eingabe=None, timeout=None):
            gemessen["timeout"] = timeout
            raise subprocess.TimeoutExpired("x", timeout)

        subprocess.Popen.communicate = communicate
        self.addCleanup(setattr, subprocess.Popen, "communicate", original)
        os.environ["SPANISCH_APP_CLAUDE"] = e.pfad
        self.addCleanup(os.environ.pop, "SPANISCH_APP_CLAUDE")
        with self.assertRaises(uebersetzen.Abbruch):
            uebersetzen.claude_fragen("x", "es", "es")
        self.assertEqual(gemessen["timeout"], uebersetzen.ZEITLIMIT)


class SchemaDateien(unittest.TestCase):
    def laden(self, name):
        with open(os.path.join(SCHEMA, name)) as f:
            return json.load(f)

    def test_schemas_passen_zum_skript(self):
        sys.path.insert(0, MAC)
        self.addCleanup(sys.path.remove, MAC)
        import uebersetzen

        schema = self.laden("ausgabe.schema.json")
        self.assertEqual(set(schema["required"]), set(uebersetzen.FELDER))
        self.assertEqual(set(schema["properties"]), set(uebersetzen.FELDER))
        for name, grenze in uebersetzen.FELDER.items():
            self.assertEqual(schema["properties"][name]["maxLength"], grenze, name)
        self.assertEqual(self.laden("fehler.schema.json")["properties"]["grund"]["maxLength"], uebersetzen.MAX_GRUND)
        eingabe_schema = self.laden("eingabe.schema.json")
        self.assertEqual(eingabe_schema["properties"]["wort"]["maxLength"], uebersetzen.MAX_WORT)
        self.assertEqual(set(eingabe_schema["properties"]["sprache"]["enum"]), set(uebersetzen.SPRACHEN))
        # Alle Felder voll ausgeschöpft bleiben unter 8 KB, auch im ungünstigsten UTF-8-Fall
        self.assertLess(sum(uebersetzen.FELDER.values()) * 4, uebersetzen.MAX_GESAMT)

    def test_gueltige_antwort_haelt_die_grenzen_des_schemas_ein(self):
        r = ausfuehren(eingabe(), Ersatz(self, antwort_skript(GUTE_ANTWORT)))
        ergebnis = json.loads(r.stdout)
        schema = self.laden("ausgabe.schema.json")
        self.assertEqual(set(ergebnis), set(schema["required"]))
        for name, wert in ergebnis.items():
            self.assertIsInstance(wert, str)
            self.assertLessEqual(len(wert), schema["properties"][name]["maxLength"])


class Installieren(unittest.TestCase):
    def installieren(self, *args):
        return subprocess.run(["bash", INSTALLIEREN, *args], capture_output=True, text=True, timeout=30)

    def test_installiert_mit_rechten_nur_fuer_den_nutzer(self):
        with tempfile.TemporaryDirectory() as basis:
            ziel = os.path.join(basis, "spanisch-app")
            r = self.installieren(ziel)
            self.assertEqual(r.returncode, 0, r.stderr)
            datei = os.path.join(ziel, "uebersetzen.py")
            with open(datei) as a, open(SKRIPT) as b:
                self.assertEqual(a.read(), b.read())
            self.assertEqual(stat.S_IMODE(os.stat(ziel).st_mode) & 0o077, 0)
            datei_modus = stat.S_IMODE(os.stat(datei).st_mode)
            self.assertEqual(datei_modus & 0o022, 0)
            self.assertTrue(datei_modus & stat.S_IXUSR)
            self.assertEqual(os.listdir(ziel), ["uebersetzen.py"], "keine Reste")

    def test_zweiter_lauf_ersetzt_und_zieht_rechte_gerade(self):
        with tempfile.TemporaryDirectory() as basis:
            ziel = os.path.join(basis, "ziel")
            os.mkdir(ziel)
            os.chmod(ziel, 0o777)
            self.assertEqual(self.installieren(ziel).returncode, 0)
            with open(os.path.join(ziel, "uebersetzen.py"), "w") as f:
                f.write("alt")
            self.assertEqual(self.installieren(ziel).returncode, 0)
            self.assertEqual(stat.S_IMODE(os.stat(ziel).st_mode) & 0o077, 0)
            with open(os.path.join(ziel, "uebersetzen.py")) as a, open(SKRIPT) as b:
                self.assertEqual(a.read(), b.read())

    def test_installiertes_skript_laeuft(self):
        with tempfile.TemporaryDirectory() as basis:
            self.assertEqual(self.installieren(basis).returncode, 0)
            r = subprocess.run(
                [sys.executable, "-I", os.path.join(basis, "uebersetzen.py")],
                input=b"kein json", capture_output=True, timeout=30,
            )
            self.assertEqual(r.returncode, 4)


if __name__ == "__main__":
    unittest.main()
