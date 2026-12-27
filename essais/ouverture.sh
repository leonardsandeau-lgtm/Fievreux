#!/bin/bash
# Sur un Mac d'essai : ouvre un .dmg avec la marque de quarantaine d'un navigateur (0083, 0081) ou d'une application en bac à sable comme WhatsApp (0082, 0086).
D="$1"; N="Plan blanc"; A="/Applications/$N.app"; mkdir -p vues
defaults write -g AppleLanguages '(fr)'; defaults write -g AppleLocale fr_FR; killall Finder CoreServicesUIAgent 2>/dev/null
sw_vers; shasum -a 256 "$D"
vue(){ screencapture -x "vues/$1.png" && sips -Z 1200 -s format jpeg -s formatOptions 40 "vues/$1.png" --out "vues/$1.jpg" >/dev/null && echo "VUE vues/$1.png" && base64 -i "vues/$1.jpg" | fold -w 4000 | sed 's/^/IMG:/'; }
for Q in 0083 0082 0086; do echo "#### quarantaine $Q"
 xattr -c "$D"; xattr -w com.apple.quarantine "$Q;$(printf %x $(date +%s));Essai;$(uuidgen)" "$D"
 hdiutil attach "$D" -nobrowse >/dev/null; rm -rf "$A"
 osascript -e "tell application \"Finder\" to duplicate (POSIX file \"/Volumes/$N/$N.app\" as alias) to (POSIX file \"/Applications\" as alias) with replacing" 2>&1 | tail -1
 [ -d "$A" ] || { echo "Finder indisponible, copie par ditto"; ditto "/Volumes/$N/$N.app" "$A"; }
 hdiutil detach "/Volumes/$N" -force >/dev/null
 echo "marque : $(xattr -p com.apple.quarantine "$A" 2>&1)"
 xattr -p com.apple.quarantine "$A" >/dev/null 2>&1 || { xattr -r -w com.apple.quarantine "$Q;$(printf %x $(date +%s));Essai;$(uuidgen)" "$A"; echo "marque posée à la main"; }
 codesign --verify --deep --strict --verbose=1 "$A" 2>&1 | tail -3; ls -l "$A/Contents/MacOS/"; lipo -archs "$A/Contents/MacOS/$N"; spctl --assess --type execute -vv "$A" 2>&1
 (open "$A" 2>&1 | sed 's/^/open : /') & sleep 14; echo "processus : $(pgrep -fl "$A/Contents/MacOS/$N" | head -2)"; vue "message-$Q"
 log show --last 30s --style compact --predicate 'process == "syspolicyd" OR process == "CoreServicesUIAgent" OR process == "launchd" OR process == "kernel" OR process == "lsd"' 2>/dev/null | grep -iE "plan blanc|planblanc|gatekeeper|quarantine|denied|prompt" | cut -c1-330 | tail -22
 killall CoreServicesUIAgent 2>/dev/null; pkill -f "$A" ; sleep 1
 open "x-apple.systempreferences:com.apple.settings.PrivacySecurity.extension?Security"; sleep 7; vue "reglages-$Q"; killall "System Settings" 2>/dev/null; sleep 1
done
echo "#### sans quarantaine"; xattr -dr com.apple.quarantine "$A"; open "$A"; sleep 12; echo "processus : $(pgrep -fl "$A/Contents/MacOS/$N" | head -2)"; vue "sans"
exit 0
