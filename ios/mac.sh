#!/bin/bash
# Track. mit deiner Apple-ID über Xcode aufs iPhone bringen (ab 2.0). Nur so geht Apple Health: AltStore lässt die Freigabe beim Signieren weg.
# Läuft auf deinem Mac im Terminal, das iPhone per Kabel oder im selben WLAN:
#   bash ~/GitHub/Track./ios/mac.sh           installieren oder erneuern (Daten bleiben)
#   bash ~/GitHub/Track./ios/mac.sh selbst    der Mac erneuert ab jetzt von selbst (jede Stunde nachsehen; installiert, wenn es eine neue iPhone-App gibt oder die Installation 4 Tage alt ist, und das iPhone erreichbar ist)
#   bash ~/GitHub/Track./ios/mac.sh aus       das wieder abschalten
#   bash ~/GitHub/Track./ios/mac.sh xcode     nur das Projekt erzeugen und in Xcode öffnen (bauen dort mit ▶)
# Mit kostenloser Apple-ID läuft Track. nach 7 Tagen ab, mit dem Entwickler-Konto nach einem Jahr; erneuern = dieses Skript noch einmal.
# Einmal vorher: Xcode aus dem App Store, dort Einstellungen → Accounts → + → deine Apple-ID; iPhone per Kabel anstecken und „Vertrauen“ (Schritte in IPHONE.md, „Mac“).
set -eo pipefail
cd "$(dirname "$0")"
HIER="$(pwd)"
ORDNER=~/.track
mkdir -p "$ORDNER"
WAS="${1:-}"

sag() { echo "== $*"; }
stopp() { echo "!! $*" >&2; exit 1; }

# ---------- von selbst erneuern: Aufgabe für launchd (läuft, solange du angemeldet bist; verpasste Läufe holt der Mac nach dem Aufwachen nach) ----------
AUFGABE=~/Library/LaunchAgents/de.trackapp.erneuern.plist
if [ "$WAS" = "selbst" ]; then
  mkdir -p ~/Library/LaunchAgents ~/Library/Logs
  cat > "$AUFGABE" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>de.trackapp.erneuern</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$HIER/mac.sh</string><string>still</string></array>
  <key>StartInterval</key><integer>3600</integer>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key><string>$HOME/Library/Logs/track-erneuern.log</string>
  <key>StandardErrorPath</key><string>$HOME/Library/Logs/track-erneuern.log</string>
  <key>EnvironmentVariables</key><dict><key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string></dict>
</dict>
</plist>
PLIST
  launchctl bootout "gui/$(id -u)" "$AUFGABE" 2>/dev/null || true
  launchctl bootstrap "gui/$(id -u)" "$AUFGABE"
  sag "Eingerichtet: Der Mac sieht jede Stunde nach und installiert Track., sobald es eine neue iPhone-App gibt oder die Installation 4 Tage alt ist, und das iPhone erreichbar ist (Kabel oder selbes WLAN)."
  sag "Protokoll: ~/Library/Logs/track-erneuern.log"
  exit 0
fi
if [ "$WAS" = "aus" ]; then
  launchctl bootout "gui/$(id -u)" "$AUFGABE" 2>/dev/null || true
  rm -f "$AUFGABE"
  sag "Abgeschaltet: Der Mac erneuert Track. nicht mehr von selbst."
  exit 0
fi
[ "$WAS" = "still" ] && echo "--- $(date '+%d.%m.%Y %H:%M')"

# ---------- Werkzeuge ----------
xcode-select -p 2>/dev/null | grep -q "Xcode" || stopp "Xcode fehlt. Lade es aus dem App Store, öffne es einmal und stimme zu. Danach: sudo xcode-select -s /Applications/Xcode.app"
# Neuester Stand von GitHub (nur wenn nichts von Hand geändert ist)
if git -C .. rev-parse --git-dir > /dev/null 2>&1; then git -C .. pull --ff-only -q 2>/dev/null || echo "Hinweis: konnte den neuesten Stand nicht holen, baue mit dem vorhandenen."; fi
# Stand der iPhone-App: letzter Commit unter ios/ (ohne dieses Skript). still (Aufruf von launchd) installiert nur, wenn er neu ist oder die letzte Installation 4 Tage alt ist;
# ohne iPhone in Reichweite endet es still. Bis 3.12.2026 nur nach Alter: Eine neue iPhone-App kam erst nach bis zu 4 Tagen an.
STAND=$(git -C "$HIER" log -1 --format=%H -- . ':(exclude)mac.sh' 2>/dev/null || true)
if [ "$WAS" = "still" ]; then
  ZULETZT=$(cat "$ORDNER/zuletzt" 2>/dev/null || echo 0)
  if [ $(( $(date +%s) - ZULETZT )) -lt 345600 ] && [ "$STAND" = "$(cat "$ORDNER/stand" 2>/dev/null)" ]; then echo "Keine neue iPhone-App, Installation jünger als 4 Tage: nichts zu tun."; exit 0; fi
fi
XCODEGEN=$(command -v xcodegen || true)
if [ -z "$XCODEGEN" ] && [ -x "$ORDNER/xcodegen/bin/xcodegen" ]; then XCODEGEN="$ORDNER/xcodegen/bin/xcodegen"; fi
if [ -z "$XCODEGEN" ]; then
  sag "XcodeGen holen (einmalig, erzeugt das Xcode-Projekt aus project.yml)"
  if command -v brew > /dev/null; then brew install xcodegen && XCODEGEN=$(command -v xcodegen)
  else
    curl -fsSL -o "$ORDNER/xcodegen.zip" https://github.com/yonaskolb/XcodeGen/releases/download/2.42.0/xcodegen.zip
    rm -rf "$ORDNER/xcodegen" && unzip -q -o "$ORDNER/xcodegen.zip" -d "$ORDNER" && XCODEGEN="$ORDNER/xcodegen/bin/xcodegen"
  fi
fi
[ -x "$XCODEGEN" ] || stopp "XcodeGen ließ sich nicht einrichten."

# ---------- Team (deine Apple-ID in Xcode): bevorzugt ein bezahltes Team (Entwickler-Konto), sonst das kostenlose ----------
TEAM="${TRACK_TEAM:-$(cat "$ORDNER/team" 2>/dev/null || true)}"
if [ -z "$TEAM" ]; then
  TEAM=$(/usr/bin/python3 - <<'PY'
import plistlib, os
try:
    p = plistlib.load(open(os.path.expanduser('~/Library/Preferences/com.apple.dt.Xcode.plist'), 'rb'))
except Exception:
    p = {}
teams = [t for konto in (p.get('IDEProvisioningTeamByIdentifier') or p.get('IDEProvisioningTeams') or {}).values() for t in konto]
teams.sort(key=lambda t: 1 if t.get('isFreeProvisioningTeam') else 0)
print(teams[0].get('teamID', '') if teams else '')
PY
)
fi
[ -n "$TEAM" ] || stopp "Keine Apple-ID in Xcode. Öffne Xcode → Einstellungen → Accounts → + → Apple-ID, melde dich an und starte das Skript noch einmal."
echo "$TEAM" > "$ORDNER/team"

# ---------- nur das Projekt für Xcode erzeugen und öffnen (bauen dann dort mit ▶) ----------
erzeugen() {
  rm -rf web && mkdir -p web
  cp ../index.html ../manifest.webmanifest ../icon-180.png ../icon-192.png ../icon-512.png web/
  "$XCODEGEN" generate --quiet
  GRUPPE="${TRACK_GRUPPE:-group.de.trackapp.track.$TEAM}"
  # Gruppe und Team ins Projekt schreiben: So stimmt es auch beim Bauen in Xcode selbst
  perl -pi -e "s/TRACK_GRUPPE = group\.de\.trackapp\.track;/TRACK_GRUPPE = $GRUPPE;\n\t\t\t\tDEVELOPMENT_TEAM = $TEAM;/" Track.xcodeproj/project.pbxproj
}
if [ "$WAS" = "xcode" ]; then
  erzeugen
  open Track.xcodeproj
  sag "Xcode ist offen. Oben in der Mitte dein iPhone wählen, dann ▶ (oder Cmd + R)."
  exit 0
fi

# ---------- iPhone suchen (per Kabel oder im WLAN gekoppelt) ----------
xcrun devicectl list devices --json-output "$ORDNER/geraete.json" > /dev/null 2>&1 || true
read -r GERAET UDID NAME < <(/usr/bin/python3 - "$ORDNER/geraete.json" "$(cat "$ORDNER/geraet" 2>/dev/null)" <<'PY'
import json, sys
try:
    d = json.load(open(sys.argv[1]))['result']['devices']
except Exception:
    d = []
# Nur iPhones, die gerade erreichbar sind (per Kabel oder im WLAN). Gemerkt ist das iPhone der letzten Installation: Dann nur dieses
# (auf seinem Mac ist auch ein fremdes iPhone gekoppelt, 30.11.).
d = [x for x in d if x.get('hardwareProperties', {}).get('platform') == 'iOS' and x.get('hardwareProperties', {}).get('deviceType') == 'iPhone'
     and x.get('connectionProperties', {}).get('tunnelState') != 'unavailable']
merk = sys.argv[2].strip() if len(sys.argv) > 2 else ''
if merk:
    d = [x for x in d if x.get('hardwareProperties', {}).get('udid') == merk]
d.sort(key=lambda x: 0 if x.get('connectionProperties', {}).get('tunnelState') == 'connected' else 1)
x = d[0] if d else None
print(x['identifier'], x['hardwareProperties'].get('udid', '-'), x.get('deviceProperties', {}).get('name', 'iPhone').replace(' ', '_')) if x else print('- - -')
PY
)
if [ "$GERAET" = "-" ]; then
  [ "$WAS" = "still" ] && { echo "Kein iPhone erreichbar: später noch einmal."; exit 0; }
  stopp "Kein iPhone erreichbar. Steck es per Kabel an, entsperre es und tippe „Vertrauen“. Für später ohne Kabel: einmal per Kabel koppeln, dann reicht dasselbe WLAN (ältere Xcode: Window → Devices and Simulators → „Connect via network“)."
fi
sag "iPhone: ${NAME//_/ } · Team: $TEAM"

# ---------- bauen ----------
# Die App-Gruppe heißt hier group.de.trackapp.track.TEAM: Den Namen ohne Team gibt Apple nur einem Konto (erster Versuch am 30.11.: „doesn't match … application-groups“)
erzeugen
PROFILE=~/Library/Developer/Xcode/UserData/"Provisioning Profiles"
# Profile von Track. (Apple stellt sie aus): wegräumen, damit Xcode frisch anfordert; anzeigen, was darin steht
profileWeg() { for f in "$PROFILE"/*.mobileprovision; do [ -f "$f" ] || continue; security cms -D -i "$f" 2>/dev/null | grep -q "de.trackapp.track" && rm -f "$f"; done; return 0; }
profileZeigen() {
  for f in "$PROFILE"/*.mobileprovision; do [ -f "$f" ] || continue
    security cms -D -i "$f" 2>/dev/null | /usr/bin/python3 -c "
import plistlib, sys
p = plistlib.loads(sys.stdin.buffer.read()); e = p.get('Entitlements', {})
if 'de.trackapp.track' in p.get('Name', ''):
    print('   Profil:', p.get('Name'), '| Gruppen:', e.get('com.apple.security.application-groups', 'keine'), '| Health:', 'ja' if 'com.apple.developer.healthkit' in e else 'nein', '| Hintergrund:', 'ja' if 'com.apple.developer.healthkit.background-delivery' in e else 'nein')
" 2>/dev/null
  done; return 0
}
# Profile von Track., die nicht mehr frisch sind (unter 6 Tagen Rest), vor dem Bauen wegräumen (5.12.: Xcode nahm das Profil vom 30.11. wieder, die neue Installation lief trotzdem nach 7 Tagen ab)
profileAlt() {
  for f in "$PROFILE"/*.mobileprovision; do [ -f "$f" ] || continue
    security cms -D -i "$f" 2>/dev/null | /usr/bin/python3 -c "
import plistlib, sys, datetime
p = plistlib.loads(sys.stdin.buffer.read())
sys.exit(0 if 'de.trackapp.track' in p.get('Name', '') and p['ExpirationDate'] - datetime.datetime.utcnow() < datetime.timedelta(days=6) else 1)
" 2>/dev/null && rm -f "$f"
  done; return 0
}
profileAlt
bauen() {
  xcodebuild -project Track.xcodeproj -scheme Track -configuration Release -destination "id=$UDID" -derivedDataPath build/mac \
    -allowProvisioningUpdates -allowProvisioningDeviceRegistration DEVELOPMENT_TEAM="$TEAM" CODE_SIGN_STYLE=Automatic \
    TRACK_GRUPPE="$GRUPPE" build > "$ORDNER/bau.log" 2>&1
}
sag "Bauen und mit deiner Apple-ID signieren (1 bis 3 Minuten)"
VERSUCH=0 FRISCH="" OHNE=""
until bauen; do
  VERSUCH=$((VERSUCH + 1))
  # Kann das Team Health im Hintergrund nicht (kostenlose Apple-ID), dann ohne: Läufe kommen dann beim Öffnen der App statt sofort nach dem Lauf
  if [ -z "$OHNE" ] && grep -qi "background.delivery\|background-delivery" "$ORDNER/bau.log"; then
    OHNE=1
    sag "Dein Team kann Health im Hintergrund nicht: baue ohne (Läufe kommen dann beim Öffnen der App)"
    cp Info/Track.entitlements "$ORDNER/Track.entitlements.bak"
    trap 'cp "$ORDNER/Track.entitlements.bak" "$HIER/Info/Track.entitlements"' EXIT
    /usr/bin/python3 -c "import plistlib; p='Info/Track.entitlements'; d=plistlib.load(open(p,'rb')); d.pop('com.apple.developer.healthkit.background-delivery', None); plistlib.dump(d, open(p,'wb'))"
    continue
  fi
  # Ein altes Profil ohne die App-Gruppe (erster Versuch, 30.11.): wegräumen, Xcode fordert dann ein neues mit der Gruppe an
  if [ -z "$FRISCH" ] && grep -qi "application-groups\|provisioning profile" "$ORDNER/bau.log"; then
    FRISCH=1
    sag "Altes Profil passt nicht: fordere ein neues an"
    profileWeg
    continue
  fi
  grep -E "error:" "$ORDNER/bau.log" | sort -u | head -20
  echo "-- Was in den Profilen von Apple steht:"; profileZeigen
  grep -qi "cannot be registered\|is not available" "$ORDNER/bau.log" && echo "Eine Kennung ist bei Apple vergeben: Schick Claude diese Meldung."
  grep -qi "maximum number\|three apps\|3 apps" "$ORDNER/bau.log" && echo "Mit kostenloser Apple-ID gehen höchstens 3 Apps zugleich: lösche eine selbst signierte App vom iPhone."
  if grep -qi "application-groups" "$ORDNER/bau.log"; then
    echo "Einmal von Hand in Xcode: open $HIER/Track.xcodeproj → links „Track“ → Ziel „Track“ → „Signing & Capabilities“ → bei „App Groups“ den Haken bei $GRUPPE setzen"
    echo "(fehlt er: „+“ und genau diesen Namen eingeben). Dasselbe beim Ziel „TrackWidget“. Dann dieses Skript noch einmal."
  fi
  stopp "Bauen ging nicht (Protokoll: $ORDNER/bau.log). Schick Claude die Zeilen oben."
done

# ---------- installieren ----------
APP=build/mac/Build/Products/Release-iphoneos/Track.app
[ -d "$APP" ] || stopp "Die App wurde nicht gebaut."
sag "Auf das iPhone (bitte entsperrt lassen)"
xcrun devicectl device install app --device "$GERAET" "$APP" > "$ORDNER/install.log" 2>&1 || { tail -15 "$ORDNER/install.log"; stopp "Installieren ging nicht. Ist das iPhone entsperrt und der Entwicklermodus an (Einstellungen → Datenschutz & Sicherheit)?"; }
date +%s > "$ORDNER/zuletzt"
[ -n "$STAND" ] && echo "$STAND" > "$ORDNER/stand"
[ "$UDID" != "-" ] && echo "$UDID" > "$ORDNER/geraet"   # dieses iPhone ab jetzt merken (anderes: rm ~/.track/geraet)
BIS=$(security cms -D -i "$APP/embedded.mobileprovision" 2>/dev/null | /usr/bin/python3 -c "import plistlib,sys; print(plistlib.loads(sys.stdin.buffer.read())['ExpirationDate'].strftime('%d.%m.%Y %H:%M'))" 2>/dev/null || echo "?")
GESUND=$(codesign -d --entitlements - "$APP" 2>/dev/null | grep -c "healthkit" || true)
sag "Fertig. Track. ist auf dem iPhone, gültig bis $BIS. Health: $([ "$GESUND" -gt 0 ] && echo ja || echo nein)."
[ "$WAS" = "still" ] || echo "Beim ersten Mal: am iPhone Einstellungen → Allgemein → VPN & Geräteverwaltung → deine Apple-ID → Vertrauen. Von selbst erneuern: bash $HIER/mac.sh selbst"
