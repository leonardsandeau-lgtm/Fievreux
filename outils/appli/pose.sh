#!/bin/bash
# Sur le Mac : renouvelle « Plan blanc.app » à partir de celle qui est déjà là (mêmes moteur et jeu, nouveaux principal.mjs et maj.mjs).
# Usage : bash pose.sh "dossier du jeu" 11     L'ancienne application va dans la corbeille. Les parties ne sont pas touchées.
set -euo pipefail
ICI="$(cd "$(dirname "$0")" && pwd)"; D="$1"; N="$2"; A="$D/Plan blanc.app"; L="$D/Jouer ensemble $N.command"
[ -d "$A" ] && [ -f "$L" ] || { echo "Application ou lanceur $N introuvable."; exit 1; }
pgrep -f "Plan blanc.app/Contents/MacOS/Plan blanc" >/dev/null && { echo "OUVERTE : fermez d'abord Plan blanc."; exit 2; }
T="$(mktemp -d)"; B="$T/Plan blanc.app"; ditto "$A" "$B"; R="$B/Contents/Resources/app"
cp "$ICI/principal.mjs" "$ICI/maj.mjs" "$R/"
CLE="$(shasum -a 256 "$L" | cut -c1-16)"
cat > "$R/package.json" <<J
{"name":"plan-blanc","productName":"Plan blanc","version":"$N.0.0","type":"module","main":"principal.mjs","jeu":{"n":$N,"cle":"$CLE","dossier":"$D"}}
J
P="$B/Contents/Info.plist"; K=NSDocumentsFolderUsageDescription; V="Pour trouver les nouvelles versions du jeu dans son dossier."
plutil -replace $K -string "$V" "$P"
codesign --force --sign - "$B"; codesign --verify --deep --strict "$B"
C="$HOME/.Trash/Plan blanc $(date +%Y-%m-%d-%H%M%S).app"; mv "$A" "$C"
mv "$B" "$A" || { mv "$C" "$A"; echo "Échec, ancienne application remise en place."; exit 3; }
rmdir "$T"; codesign --verify --deep --strict "$A"; echo "POSÉE"
