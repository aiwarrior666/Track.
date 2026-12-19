# Plan: Code von Planer und Finanzen endgültig löschen (nach v309)

Sein Auftrag 19.12. nachts: „Den abgeschalteten Code von Planer und Finanzen endgültig löschen und die alten Tests aufräumen … mit höchster Sorgfalt und unabhängigem Gegenprüfer.“ Die Kopie lebt in `aiwarrior666/Planer.` (v308).

## Regel
- Track. zeigt nichts mehr von Planer und Finanzen: keine Seiten, Blätter, Einstellungen, kein Wochenplan auf Heute, kein Kalender mit Terminen.
- **Was erhalten bleiben muss:** die gespeicherten Daten `N`, `MF`, `MY` (Laden, Speichern, Sicherung, Einlesen unverändert: `normN`, `normMF`, `normMY`, `ndoc`, `mfdoc`, `mdoc`, `importRoh`), und alles Übrige sieht Bild für Bild aus wie v309.
- **Dienste für die installierte iPhone-App bleiben**, bis Planer. als App läuft und Track. ohne diese Widgets neu gebaut ist (sonst ginge etwas verloren oder bräche):
  - Eingang: `notiz`, `ausgabe`, `kat`, `notizWeg` werden weiter gespeichert (Widget, Kurzbefehle, Apple Pay); `kalwahl` weiter gemerkt.
  - Stand (`hStand`): `nz`, `notizen`, `nn`, `fristen`, `kats`, `haendler`, `muster`, Kalender (`hKal`) wie bisher.
  - Termine aus Apples Kalender als Daten (ohne Oberfläche) für `track-heute`; Lernuhr (`lp`) als Verbindung zum Server und Durchreichen.
- **Fällt weg (bewusst):** Wochenplan und Pflichten ganz (Leisten auf Heute, Blatt „Fällig“, `pf` im Stand = null, Eingang `pflicht` wird nur bestätigt, `wochenplan` in `track-heute`, Claudes `track-plan` kommt nicht mehr in Track. an); Zeilen Finanzen, Arbeit, Uni im Widget „Überblick“; `quickOpen` für Notiz, Ausgabe, Termin, Kalender; Einstellungen → Kalender, Planer, Finanzen.

## Weg
1. Vorher-Stand: Zustände aller verbleibenden Seiten finden (`tests/pruefen/lauf.js finden`, AUSBAU=1, Arbeitskopie v309).
2. Einstiegspunkte von Hand trennen (HTML: Seiten, Reiter, Blätter; Script: Verteiler, Lauscher, Einstellungen, Kalender-Modus `all` und `money`, Heute).
3. Toten Code über Erreichbarkeit löschen (Werkzeug im Arbeitsordner: `ausbau/schuetteln.js`, Namen-genau, vorsichtig); danach darf keine erreichbare Anweisung eine entfernte DOM-Kennung ansprechen.
4. Tests: Reihen nur für Planer/Finanzen löschen; gemischte Reihen Prüfung für Prüfung bereinigen (eine Prüfung fällt nur weg, wenn sie Entferntes prüft; jede andere rote wird untersucht). Schalter `__alleBereiche` und `ausbau()` entfernen.
5. Belege: Bildvergleich aller Zustände alt gegen neu (`messen` an beiden Ständen gleichzeitig, `vergleich.py`); Daten-Rundreise (`tests/ausbau.js`); `alle.js`.
6. Gegenprüfer (Fable 5.2, xhigh), dann veröffentlichen.

## Stand
- 19.12. nachts: Schritt 1 läuft; Schritt 2 begonnen (HTML: Seiten, Reiter, acht Blätter, Kalender-Knopf entfernt; 63 Lauscher).
