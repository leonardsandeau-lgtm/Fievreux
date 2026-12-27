#!/bin/bash
# Sur le Mac de Léonard : remplace « Plan blanc.app » par la version à mises à jour GitHub, en gardant le moteur déjà présent (identique).
# Usage : bash pose.sh "dossier du jeu" "clone de la branche claude/project-thread-3fbnir"     L'ancienne application va dans la corbeille.
set -euo pipefail
D="$1"; S="$2"; A="$D/Plan blanc.app"
[ -d "$A" ] && [ -f "$S/outils/appli/serveur.mjs" ] || { echo "Application ou clone introuvable."; exit 1; }
pgrep -f "Plan blanc.app/Contents/MacOS/Plan blanc" >/dev/null && { echo "OUVERTE : fermez d'abord Plan blanc."; exit 2; }
T="$(mktemp -d)"; B="$T/Plan blanc.app"; ditto "$A" "$B"; R="$B/Contents/Resources/app"; P="$B/Contents/Info.plist"
N="$(plutil -extract n raw -o - "$S/docs/version.json")"; CLE="$(plutil -extract cle raw -o - "$S/docs/version.json")"
[ "$(shasum -a 256 "$S/docs/index.html" | cut -d' ' -f1)" = "$CLE" ] || { echo "Empreinte du jeu incorrecte."; exit 1; }
rm -f "$R/jeu.command"; cp "$S/outils/appli/"{principal,maj,serveur}.mjs "$R/"; cp "$S/docs/index.html" "$R/jeu.html"
cat > "$R/package.json" <<J
{"name":"plan-blanc","productName":"Plan blanc","version":"$N.0.0","type":"module","main":"principal.mjs","jeu":{"n":$N,"cle":"$CLE","source":"https://raw.githubusercontent.com/leonardsandeau-lgtm/fievreux/HEAD/docs/"}}
J
plutil -replace CFBundleShortVersionString -string "$N.0.0" "$P"; plutil -replace CFBundleVersion -string "$N.0.0" "$P"
plutil -remove NSDocumentsFolderUsageDescription "$P" 2>/dev/null || true
codesign --force --sign - "$B"; codesign --verify --deep --strict "$B"
C="$HOME/.Trash/Plan blanc $(date +%Y-%m-%d-%H%M%S).app"; mv "$A" "$C"
mv "$B" "$A" || { mv "$C" "$A"; echo "Échec, ancienne application remise en place."; exit 3; }
rmdir "$T"; codesign --verify --deep --strict "$A"; echo "POSÉE, version $N"
