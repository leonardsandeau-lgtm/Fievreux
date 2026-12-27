#!/bin/bash
# Sur un Mac d'essai : ouvre un .dmg avec la marque de quarantaine d'un navigateur (0083) ou d'une application en bac à sable comme WhatsApp (0086).
# Usage : bash essais/ouverture.sh fichier.dmg marque      Les captures sont écrites dans le journal, en base64.
D="$1"; Q="$2"; N="Plan blanc"; A="/Applications/$N.app"; mkdir -p vues; U=$(id -u)
defaults write -g AppleLanguages -array fr-FR; defaults write -g AppleLocale fr_FR
launchctl kickstart -k gui/$U/com.apple.coreservices.uiagent 2>&1; killall Finder Dock 2>/dev/null; sleep 4
sw_vers; shasum -a 256 "$D"
vue(){ screencapture -x "vues/$1.png" && sips -Z ${2:-1500} -s format jpeg -s formatOptions 55 "vues/$1.png" --out "vues/$1.jpg" >/dev/null && echo "VUE vues/$1.png" && base64 -i "vues/$1.jpg" | fold -w 4000 | sed 's/^/IMG:/'; }
ui(){ osascript -e "$1" 2>&1 | cut -c1-600; }
xattr -c "$D"; xattr -w com.apple.quarantine "$Q;$(printf %x $(date +%s));Essai;$(uuidgen)" "$D"
open "$D"; sleep 25; vue 1-image
[ -d "/Volumes/$N" ] || { echo "image non ouverte par le Finder"; hdiutil attach "$D" -nobrowse; }
ui "tell application \"Finder\" to duplicate (POSIX file \"/Volumes/$N/$N.app\" as alias) to (POSIX file \"/Applications\" as alias) with replacing"
[ -d "$A" ] || ditto "/Volumes/$N/$N.app" "$A"
echo "marque : $(xattr -p com.apple.quarantine "$A" 2>&1)"; codesign --verify --deep --strict --verbose=1 "$A" 2>&1 | tail -2; spctl --assess --type execute -vv "$A" 2>&1
ui 'tell application "Finder" to close every window'
(open "$A" 2>&1 | sed 's/^/open : /') &
for i in $(seq 1 14); do sleep 8; T=$(ui 'tell application "System Events" to tell process "CoreServicesUIAgent" to get {value of static texts, name of buttons} of windows'); echo "$i $T"; echo "$T" | grep -qi "terminé\|done\|corbeille\|trash\|OK" && break; done
vue 2-message
clic(){ ui "tell application \"System Events\" to tell process \"$1\" to click button \"$2\" of window 1"; }
clic CoreServicesUIAgent "Terminé"; clic CoreServicesUIAgent "OK"; sleep 2
echo "processus : $(pgrep -fl "$A/Contents/MacOS/$N" | head -2)"
log show --last 3m --style compact --predicate 'process == "syspolicyd" OR process == "CoreServicesUIAgent" OR (process == "kernel" AND eventMessage CONTAINS "denied")' 2>/dev/null | grep -iE "plan blanc|quarantin|sandbox" | cut -c1-300 | tail -12
open "x-apple.systempreferences:com.apple.settings.PrivacySecurity.extension?Security"; sleep 9
ui 'tell application "System Events" to key code 119'; sleep 2; vue 3-reglages
cat > /tmp/clic.applescript <<'X'
tell application "System Events" to tell process "System Settings"
 repeat with e in (entire contents of window 1)
  try
   if class of e is button and (name of e contains "Ouvrir quand" or description of e contains "Ouvrir quand") then
    set p to position of e
    click e
    return "bouton trouvé " & (item 1 of p) & "," & (item 2 of p)
   end if
  end try
 end repeat
 return "aucun bouton Ouvrir quand même"
end tell
X
osascript /tmp/clic.applescript 2>&1; sleep 4; vue 4-apres-clic
ui 'tell application "System Events" to get {name, value of static texts of window 1, name of buttons of window 1} of (processes whose name is "CoreServicesUIAgent" or name is "SecurityAgent")'
clic CoreServicesUIAgent "Ouvrir quand même"; sleep 5; vue 5-mot-de-passe
ui 'tell application "System Events" to get name of every process whose visible is true'
exit 0
