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
- 19.12. nachts, v310: gelöscht. `index.html` von 14 620 auf rund 12 000 Zeilen: HTML (zwei Seiten, zwei Reiter, acht Blätter, Kalender-Knopf), Script (rund 250 Anweisungen über Erreichbarkeit mit Bindungen, danach kein unbekannter Name und keine tote Deklaration), Stil (rund 270 Regeln, deren Klassen und Kennungen nirgends mehr entstehen).
- Belege: Bildvergleich aller gefundenen Zustände alt (v309) gegen neu, dunkel 390 px: Training 510 von 540 Bildern gleich, Gesundheit 43 von 57, der Rest sind zwei gewollte Korrekturen (siehe nächster Punkt); Heute: nur die Karte „Heute/Woche“ des Wochenplans und die Einstellungen von Planer und Finanzen fehlen. Daten-Rundreise und Dienste: `tests/ausbau.js` (72 Prüfungen; am Stand v309 genau die gewollten Unterschiede rot).
- Dabei gefunden und behoben: (1) eigener Fehler aus v307: eine überzählige Klammer im Stil; dadurch galten drei Regeln für schmale Bildschirme überall (Knöpfe im Kopf der Blätter enger) und `.sl-b{opacity:.55}` fiel aus (Balken im Schlaf alle gleich hell). (2) Erinnerung an die Sicherung zählte Gym und Läufe nie (`calFirst('all')`). (3) Start ohne Wahl nahm den ersten Reiter statt Heute. (4) „mäßig erholt“ im hellen Modus zu blass (seit v307).

## Bewusst so gelassen (Hinweise aus dem Aufräumen der Tests)
- Eigene Kategorien ohne Buchung räumt Track. beim Start nicht mehr auf (`cleanCats` ist weg): Track. ändert an den Daten von Finanzen nichts mehr von sich aus; aufräumen ist Sache der App Planer.
- `E.kal === 0` („Termine zeigen“ aus, Schalter gibt es nicht mehr) gilt weiter: Dann gehen keine Termine an den Server, wie bisher. Seine frühere Wahl bleibt so erhalten.
- Tippt er im Widget oder Kurzbefehl der installierten iPhone-App auf Notiz, Ausgabe, Termin oder Kalender, öffnet sich Track. und bleibt, wo es war (auch ein laufendes Training bleibt offen).
- Ein Haken aus dem Widget „Pflichten“ (Eingang `pflicht`) geht weiter in `N.wp` (Gegenprüfer: sonst verloren); gezeigt und gemeldet wird der Wochenplan nicht mehr.
- Einstellungen des Kalenders (`E.kal`, `E.kalNein`, `E.kalW`, `E.erZ`, `E.erG`) wirken weiter (Termine an den Server, Vorbelegung der nativen Schnelleingabe), sind in Track. aber nicht mehr änderbar; `terminAn` schickt Track. nie mehr.
- Was wegfällt: Wochenplan-Leisten und „Fällig“ auf Heute, Widget „Pflichten“ leer, Widget „Überblick“ ohne Finanzen, Arbeit, Uni; Claudes `track-plan` kommt nicht mehr in Track. an; Notizen und Wochenplan stehen nicht mehr in `track-heute`.
- Was als Dienst bleibt, bis die iPhone-App neu gebaut ist: Notiz und Zahlung aus Widget, Kurzbefehl und Apple Pay landen weiter im Speicher (Eingang), das Widget zeigt die offenen Notizen (Stand), Termine und Lernuhr gehen an den Server.
- Offen, seine Entscheidung am Mac: Widgets und Aktionen von Planer und Finanzen aus der iPhone-App von Track. nehmen (dann auch `hEingang` für Notiz und Ausgabe und die Felder im Stand).
