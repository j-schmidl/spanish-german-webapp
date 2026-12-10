#!/bin/bash
# Kopiert uebersetzen.py in einen Ordner, der nur dem Nutzer gehört.
# Aufruf: mac/installieren.sh [Zielordner]
# Standard: ~/.local/share/spanisch-app/
set -euo pipefail

quelle="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/uebersetzen.py"
ziel="${1:-$HOME/.local/share/spanisch-app}"

[ -f "$quelle" ] || { echo "Skript fehlt: $quelle" >&2; exit 1; }
python="/opt/homebrew/bin/python3"
[ -x "$python" ] || python="python3"
"$python" -I -c 'import ast,sys; ast.parse(open(sys.argv[1]).read())' "$quelle" \
  || { echo "Skript hat Syntaxfehler" >&2; exit 1; }

mkdir -p "$ziel"
chmod 700 "$ziel"
# Erst in eine Datei im Zielordner, dann umbenennen: nie eine halb kopierte Datei.
tmp="$(mktemp "$ziel/.uebersetzen.XXXXXX")"
trap 'rm -f "$tmp"' EXIT
cp "$quelle" "$tmp"
chmod 755 "$tmp"
mv -f "$tmp" "$ziel/uebersetzen.py"
trap - EXIT
echo "Installiert: $ziel/uebersetzen.py"
