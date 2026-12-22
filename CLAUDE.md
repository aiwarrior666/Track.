# Stride. (Repo Track.) – Projektwissen (App-Stand v332)

Aarons Gedächtnis liegt im Repo `aiwarrior666/Obsidian`. Zu Beginn über den Server laden (`gedaechtnis_laden` mit `projekt` „track“; Weg und Rückfall: Skill `aarons-gedaechtnis`) und dessen Regeln befolgen. Stand und Log dort festhalten (`gedaechtnis_schreiben`), sobald etwas feststeht. Das Ausführliche bleibt in diesem Repo.

## Dateien und Pflege
- Diese Datei: nur was jede Sitzung braucht, unter 15 KB. Alles Weitere steht in den Nachschlagewerken; dort suchen und nur den passenden Abschnitt lesen.
- `PROGRESS.md`: Stand, Offenes, am Mac zu Bauendes, am iPhone zu Prüfendes, nächste Schritte. Zu Beginn jeder Sitzung und nach jedem Zusammenfassen des Verlaufs lesen. `WUENSCHE.md` (gesammelte Wünsche, offene Vorschläge): nur, wenn es darum geht.
- `BEREICHE.md`, Abschnitt je Fall:
  - vor Arbeit an einem Bereich (Heute, Gesundheit, Gym, Cardio, Einstellungen): „Bereiche“, „Entscheidungen je Bereich“, „Langfassungen aus CLAUDE.md“ und „Vorlieben mit Herleitung“ (dort auch, was ausgebaut ist und nicht wieder vorgeschlagen wird);
  - vor einer neuen Ansicht, Liste oder Klappzeile: „Bausteine und Klappzeilen“;
  - vor jeder Änderung am Aussehen: `DESIGN.md` (feste Regeln, sein Wort 17.12.; geprüft von `tests/design.js`), Herleitung in „Design im Einzelnen“;
  - vor jeder Änderung an gespeicherten Daten, Sicherung oder Einlesen: „Datenmodell“;
  - vor dem Schreiben eines Tests: „Testen“;
  - vor Arbeit an Blättern, Feldern oder Tastatur: „iPhone-Besonderheiten“;
  - zu Symbol, Startbildern, Kalender, Wochenleiste und Funktionen im Überblick: „Projekt und Aufbau“.
- `ARCHIV.md`: Verlauf (ältere Versionen, Herleitungen, Zitate, Verworfenes). Nicht zu Beginn lesen, nur bei Bedarf durchsuchen; Überholtes aus den anderen Dateien kommt hierher statt ganz weg.
- `PLAN-BELASTUNG.md`: Schlafscore, Belastung, Stress samt Quellen (Auftrag 19.12., Scheibe 7); vor Arbeit daran lesen.
- `PLAN-AUSBAU.md`: Planer und Finanzen ausgebaut (Repo `aiwarrior666/Planer.`), was als Daten und Dienst bleibt; vor Arbeit an Stand, Eingang, Sicherung, Server lesen. Nicht wieder einbauen.
- `PLAN-SERVER.md`: Plan Track. → Server (Daten für Claude, Rückweg als Notizen); vor jeder Arbeit daran lesen und nachziehen.
- `IPHONE.md`: vor jeder Arbeit an `ios/`, am Abschnitt „iPhone-Hülle“ im Script, am Bau, und bevor ihm etwas zu AltStore, Xcode, Kurzbefehlen, Widget, Health oder Sicherung gesagt wird.
- Nach jedem Arbeitsschritt `PROGRESS.md` nachziehen (unter „Aktueller Stand“ nur die letzten fünf Versionen, die älteste nach `ARCHIV.md`, ihr Offenes in die Abschnitte darunter). Neue Entscheidungen mit kurzem Warum in den passenden Abschnitt der Nachschlagewerke; hierher nur, was jede Sitzung braucht. Veraltetes ersetzen statt anhängen; Stichpunkte, keine Code-Blöcke, keine Logs. Nach jedem veröffentlichten Thema Erledigtes und Doppeltes streichen.
- Sichern: nach jedem Arbeitsschritt committen und hochladen, auch Zwischenstände (die Cloud-Umgebung wird nach einer Pause gelöscht). Am Ende jedes Chats die Projektdateien nachziehen, auch ohne Änderung am Code (seine Antworten, was er am iPhone sah, offene Fragen). Bei „zusammenfassen“, „compact“ oder „Pause“: erst nachziehen und hochladen, dann kurz bestätigen.
- Das Repository ist öffentlich: keine Schlüssel und Passwörter (auch nicht im Chat), keine Dateien von ihm (Exporte, Sicherungen), keine Kalendernamen, keine Zahlen aus seinen Bildschirmfotos (Kontostände, Verdienst, Gewicht). Auch keine Messzahlen, Uhrzeiten oder Dauern aus seinen Tagen. Bilder nur im Arbeitsordner der Sitzung (scratchpad). Einzige Ausnahme mit seinem Ja: seine drei Pläne in `tests/start-gym.json`; für Weiteres vorher fragen. Eigene Daten bekommt er als Datei im Format der Sicherung im Chat, nie eingecheckt.

## Projekt
- „Stride.“ (mit Punkt; bis v327 „Track.“, so heißen noch Repo, iCloud-Ordner und interne Kennungen): persönliche App für ihn selbst auf dem iPhone, clean, alltagstauglich; sie soll Fortschritt sichtbar machen, nicht nur Daten sammeln. Oberfläche und Kommentare auf Deutsch.
- Eine Datei `index.html` (CSS im `<style>`, Blätter als `<dialog>`, JavaScript als eine IIFE), kein Build, keine Abhängigkeiten, kein Konto; lädt nichts von fremden Servern (Inhaltsregel im Kopf der Datei sperrt es; der eigene Server läuft über die iPhone-App, `PLAN-SERVER.md`). PWA mit `sw.js` (Cache-Name `takt-vN`) und Manifest. Die Daten liegen in `localStorage` auf dem Gerät, der Server bekommt nur Kopien; deshalb ist die Sicherung wichtig.
- Auslieferung: GitHub Pages aus `main`, https://aiwarrior666.github.io/Track./
- Die iPhone-App (`ios/`, Swift, Widgets, Aktionen) zeigt `index.html` an und holt neue Versionen von selbst von Pages, sobald die Nummer in `<span class="ver">` höher ist. Der Inhalt wird nicht in Swift neu geschrieben; eine neue Installation braucht es nur für Änderungen unter `ios/`.
- Bereiche und Kennungen: `heute`, `gewicht` (Oberfläche „Gesundheit“: Alter, Erholung, Belastung, Schlaf, Gewicht), `training` („Gym“, im Code `kraft`, und „Cardio“). Planer und Finanzen sind ausgebaut (App „Planer.“); ihre Daten (`N`, `MF`, `MY`) bleiben gespeichert und in der Sicherung, gezeigt wird nichts davon (`PLAN-AUSBAU.md`). Interne Kennungen behalten den alten Namen (`takt.v1`, `takt.backup`, Cache `takt-vN`, `app: 'takt'`): Umbenennen macht seine Daten, alte Sicherungen und Tests unbrauchbar.

## Code
- Abschnitte im Script, markiert mit `/* ---------- Name ---------- */` (helpers, state, persistence, render, je Bereich einer, Datensicherung, Anpassen, iPhone-Hülle, Gesundheit: …, Server, boot; „Planer/Finanzen: nur noch Daten“ halten nur deren Daten). Liste: `grep -o '/\* ---------- [^*]*' index.html`. `index.html` hat rund 12 000 Zeilen: suchen und Ausschnitte lesen.
- Muster je Bereich: eine `render…`-Funktion schreibt das HTML ihrer `.view` neu; ein Klick-Listener je Bereich wertet `data-…` aus (`data-h` Heute, `data-w` Gewicht, `data-g` Gesundheit, `data-t` Training, `data-k` Gym, `data-la` laufendes Training, `data-x`/`data-xr` Blatt der Übung, `data-fold` Klappzeilen).
- Daten: ein Eintrag `takt.v1` = `{ S, LY, W, MF, MY, T, K, N, E }`. Datum `YYYY-MM-DD` in Ortszeit, Monate `YYYY-MM`, Geld in Cent. Jede Gruppe läuft beim Laden durch ihre `norm…`-Funktion: neue Felder dort eintragen, sonst gehen sie verloren. Ändern nur über `patchW()`, `mfdoc`, `mdoc(jahr)`, `tdoc`, `kdoc`, `ndoc` mit `.patch({…})` (`null` löscht) und `setE()`; alles endet in `saveLocal()`, wer daran vorbei schreibt, ruft `hSoon()` und `sMerk()`. Gelöschtes bleibt als Schlüssel mit `null` stehen: nur Werte zählen, nie Schlüssel.
- Abfragen nur über die Funktionen: Bereich an (`istAn(k)`, `anV()`, `erster()`), iPhone-App (`HUELLE`, zurück `window.TrackHuelle`). Termine aus Apples Kalender zeigt Track. nicht mehr; sie gehen nur noch als Daten an den Server (`kalAm(tag)`), Track. speichert keine eigenen.
- HTML entsteht als String: Nutzertexte und Kennungen aus den Daten immer durch `esc()`, auch in `data-…`-Attributen.
- Blätter nur über `openDlg()` öffnen und `closeDlg()` schließen; das oberste offene Blatt ist `dialog[open]:not(.zu)`. Fokus ins erste Feld sofort mit `fokus(feld)`, nie nach `setTimeout` (sonst öffnet das iPhone keine Tastatur). Eingabefelder 16 px Schrift. Zahlen in langen Blättern über `openZ()`.
- Seiten anpassen (v257): Jedes Kind einer Seite wird nach dem Zeichnen von selbst ein verschiebbarer Block (`layAn`, Schlüssel aus der Form, gespeichert in `E.lay`); was immer sichtbar bleiben muss, in `LAY_FEST`. Einzelheiten: `BEREICHE.md`, Gesundheit v257 und „Datenmodell“.
- Klappzeilen nur über `foldHTML()` mit neuem, eindeutigem Schlüssel; „Hinzufügen“ über `secAct` oder `actRow`. Neue Wahl in den Einstellungen: auf die passende Unterseite, Zustand in `E` (`normE`).
- Farben nur über CSS-Variablen (`::backdrop` mit festen Werten); feste Regeln: `DESIGN.md` oben. Neue Flächen nehmen `var(--rand)` oder `var(--rand-s)` und `--surface`/`--fill`, keine eigenen Schatten. Größen nur über die Grundwerte in `:root` (seit 17.12., `DESIGN.md`): Schrift `var(--t-…)`, Rundung `var(--r-…)`, `gap` nur 4·8·12·16·24, gedrückt/gesperrt über `--gedrueckt`, `--gesperrt`, `--nach…`; `tests/design.js` wird sonst rot. Eine Klasse mit eigenem `display` braucht `.klasse[hidden]{display:none}`.
- Zahlen deutsch über `kg()`, `kgn()`, `signed()`.
- Zahlen aus Feldern nur über `dec()` (prüft die ganze Eingabe) und im Gym `satzKg()`; ein Fehler wird gemeldet, nichts still gestrichen. Kurven: Die Linie endet im Punkt (`gEnd()`), `G_RAND` vor dem Rand; nur die Fläche (`gFlaeche()`) reicht bis zur Kante.
- Wortwahl in der Oberfläche: „Gym“, „Gesundheit“, „Einheit“ (ein Plan im Code, `K.plans[id]`, heißt „Einheit“ des Plans). Ihm gegenüber: „App“ für den Inhalt, „neue Installation“ für eine neue IPA.
- Nur noch dunkel (sein Wort 21.12.; hell und Nachtblau seit v325 ausgebaut). 320 px Breite muss funktionieren; Bewegung fragt `ruhig()`.

## iPhone-App: harte Grenzen
- Nie ändern, sonst sind seine Daten oder Kurzbefehle weg: die Adresse `trackapp://lokal/index.html`, die Kennungen `de.trackapp.track` und `de.trackapp.track.Widget`, die App-Gruppe mit `stand.json` und `eingang.json`, Namen und Felder der Aktionen und Nachrichten (Liste in `IPHONE.md`, „Kern“). Felder nur ergänzen, nie umdeuten.
- Die iPhone-App baut nur sein Mac, nie GitHub oder ein anderer Dienst (sein Wort 18.12.): kein Workflow, der eine App baut. Am Mac: `ios/bau.sh` (xcodegen ohne brew wie in `mac.sh`), `Track.ipa` nach iCloud Drive in den Ordner „Track.“; er installiert in SideStore über „+“ aus Dateien (`IPHONE.md`, „Bau am Mac“).
- Jede andere Sitzung (Cloud, vom iPhone): Änderungen unter `ios/` nur schreiben und hochladen; in `PROGRESS.md` unter „Am Mac zu bauen“ eintragen, was geändert und nach dem Bau zu prüfen ist. Die nächste Sitzung am Mac baut und prüft alles in einem Zug; ihm sagen, dass die neue Installation erst dann kommt.
- Erst prüfen, dann zusagen. Bei allem, was am iPhone passiert, die Unsicherheit dazusagen und ein Bildschirmfoto erbitten; nach Änderungen an Blättern oder Layout sagen, was er am iPhone prüfen soll.

## Zusammenarbeit im Projekt
- In Paketen arbeiten (sein Ja 9.12.): Wünsche sammeln und nacheinander auf dem `claude/…`-Zweig bauen, nach jedem Schritt committen und hochladen, zwischendurch nur die Reihe des Bereichs (`node tests/<reihe>.js`). Erst am Ende des Pakets (nach ein bis zwei Tagen oder auf sein Wort): einmal hochzählen, `node tests/alle.js` und Grenztage, eine Veröffentlichung nach `main`, dann ihm sagen, was er am iPhone prüfen soll.
- Sparsam: Testausgabe auf Fehler und Summen kürzen. Bilder nur, wenn etwas neu aussieht, dann mit Beispieldaten.
- „Erstmal nur merken“: den Wunsch nur in `WUENSCHE.md` eintragen und hochladen, nichts bauen, bis er es sagt.
- Möglichst immer clean (sein Wort 3.12.): ein Zeichen statt eines Worts, wo er es versteht (Rekord = goldener Pokal); keine Zusatzzeilen, Prozente oder Beschriftungen, die nichts Neues sagen. Im Zweifel weglassen.
- Aussehen (sein Wort 9.12.: „zeig mir immer 3 Varianten zur Auswahl“): bei jeder Änderung am Aussehen drei Varianten als Bilder mit Beispieldaten zeigen und seine Wahl abwarten; die Buchstaben A, B, C stehen groß auf dem Bild über jeder Variante; links daneben immer der heutige Stand zum Vergleich, beschriftet „Heute“ (sein Wort 17.12.); Bilder im scratchpad.
- Server (sein Wort 9.12.): Was in Track. dazukommt und Sinn macht, kommt ohne Nachfrage mit auf den Server, und was Claude dort ablegt und Track. braucht, kommt in Track.; Server und Gedächtnis dabei maximal schnell halten (kleine Dokumente, Tägliches in `track-heute`). Plan und Liste: `PLAN-SERVER.md`.
- Bei einem neuen Teil vorher fragen, wo er liegen soll. Listen, die er selbst geordnet hat, ordnet die App nie um.

## Testen
- Fallen und Werkzeuge der Testreihen: `BEREICHE.md`, „Testen“.
- Vor jeder Veröffentlichung muss `node tests/alle.js` „Alle Tests stimmen“ melden (im Hintergrund, rund 12 bis 15 Minuten; einzelne Reihe: `node tests/<reihe>.js`). Währenddessen `index.html` nicht ändern. Rotes läuft von selbst einmal nach.
- Rechnungen mit Datum (Monat, Jahr, Fenster über Tage, laufender Zeitraum) zusätzlich an Grenztagen: `node tests/grenzen.js [reihe …]` (sieben Tage von Monatsende bis Schaltjahr, ohne Angabe `gym`).
- Vor jeder Fehlerkorrektur und jeder Änderung an Daten (aus der externen Prüfung, v288; Liste in `REVIEW.md`): festhalten, was erhalten bleiben muss; die neue Prüfung am alten Stand rot sehen; einen Gegenfall prüfen, in dem sich nichts ändern darf; den ganzen Weg gehen (eingeben, ändern, neu laden, sichern, getrennt einlesen) und den gespeicherten Stand prüfen, nicht nur die Anzeige. Tippflächen messen (`elementFromPoint`), Aussehen vorher und nachher im selben Zustand vergleichen.
- Review (eigener, `/code-review`, Prüf-Agent): immer gegen die Prüfliste `REVIEW.md`. Nach neuer Rechnung oder neuem Datenmodell prüft zusätzlich ein frischer Agent: einer, bekommt nur Diff, `REVIEW.md` und diese Datei, nicht meine Begründung; rund 50 000–100 000 Tokens. Jeden Fund selbst nachprüfen. Vorher Zweck und Tokens nennen und sein Ja abwarten (sein Gedächtnis).

## Veröffentlichen
- Zu Beginn prüfen, dass der Arbeitsordner auf dem Stand von `main` ist (`git fetch origin main`); sonst zuerst `main` holen.
- Bei jeder Änderung an `index.html` hochzählen mit `node tests/nummer.js`: holt `main`, nimmt die nächste freie Nummer und setzt sie in `sw.js`, `<span class="ver">` und der Überschrift dieser Datei. Die Stelle mit `ver` bleibt Zeichen für Zeichen so (keine weitere Klasse, kein Leerzeichen): Daran erkennt die iPhone-App eine neuere Fassung. Reine Änderungen an Markdown-Dateien brauchen keine neue Version.
- Nie dieselbe Nummer zweimal (parallele Sitzungen): Das iPhone holt sich die zweite Fassung nie.
- **Kaputte Version auf dem Handy:** `node tests/nummer.js zurueck <letzte gute Nummer>` holt deren Inhalt mit neuer, höherer Nummer (eine niedrigere nimmt das iPhone nicht), dann Kurztest, Commit, nach `main`. Danach erst die Ursache suchen.
- Was nach `main` geht, landet auf seinem Handy. Veröffentlichen nach `main` ist dauerhaft erlaubt: alles Neue ohne Nachfrage am Ende eines Pakets (siehe „In Paketen arbeiten“), sobald es fertig und getestet ist; reine Änderungen an den Projektdateien jederzeit. Ausnahme: „erstmal nur merken“. Andere Freigaben gelten nur für die laufende Sitzung.
- Der Commit, der eine neue Version nach `main` bringt, trägt nie „[skip ci]“ (sonst kein Testlauf); das nur für reine Notizen.
- Tests vor dem Veröffentlichen erzwingt GitHub erst, wenn er Settings → Pages → Source auf „GitHub Actions“ gestellt hat (`.github/workflows/tests.yml`); dann dauert es rund 8 statt 1 Minute.
- Nach dem Hochladen einmal rund 45 Sekunden warten, dann einmal prüfen: `node tests/live.js`, oder über GitHub, dass der Lauf „pages build and deployment“ für den Commit erfolgreich war. Erst dann die Version nennen.
