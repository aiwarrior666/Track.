# Tests

Die Tests bedienen die App wie ein Mensch (Playwright mit Chromium) und vergleichen Anzeige und gespeicherte Daten mit von Hand nachgerechneten Werten. Sie gehören nicht zur App; der Service Worker speichert sie nicht.

- `node tests/alle.js`: alle Tests (drei Reihen gleichzeitig, die Gesten danach allein). Vor jeder Veröffentlichung laufen lassen.
- `ablauf.js`: Sicherung einlesen, in jedem Bereich etwas eintragen, Neuladen.
- `aufbau.js`: Wochenleiste in jedem Bereich mit Kalender, Monat/Jahr über den Pfeilen, Erklärungen hinter „i“ (390 und 320 px).
- `klappen.js`: Klappzeilen (zu, auf, zu; Zahl rechts = Zahl der Zeilen; bleibt im Bereich offen, klappt beim Wechsel des Bereichs zu), verlegte Aktionen (Plus in der Überschrift, letzte Zeile der Liste) mit Tippfläche, Kurzfassung auf Heute, Zeile „Sicherung“, Erklärungen hinter „i“ (bleiben beim Aufklappen stehen, die Zeile springt nicht; das „i“ bei „Letzter Lauf“ rutscht nie allein in eine Zeile), 320 px mit allem aufgeklappt, Gewicht mit wenigen Einträgen im jüngsten Monat (die letzten drei sind nach einem Tipp zu sehen) und die Liste entsteht nur aufgeklappt, Abstand eines Textes unter einer Überschrift.
- `gesten.js`: Blatt wegziehen, zwischen Monaten wischen, Wert im Graphen ablesen, Einheit im Blatt „Plan“ am Griff ziehen (echte Berührungen).
- `eingabe.js`: Eingaben in den Blättern: Gewicht mit geändertem Datum, Zielgewicht unverändert speichern; seit v288 strenge Zahlen (Strecke, Gewicht, Punkte, Gym-Sätze), seit v289 vergessenes Training über den Gym-Kalender nachtragen.
- `loeschen.js`: „Rückgängig“ nach dem Löschen (Gewicht, Lauf, Training); die Daten von Planer und Finanzen bleiben dabei gespeichert.
- `audit.js`: Korrekturen aus dem Audit vom 5.12.2026, je Fund sein Fall: Betragsfeld bei verborgenen Beträgen, leere App schickt Health keine Gewichte, Waage nicht zurück nach Health, Lauf beim Wiederherstellen nicht doppelt, gelöschte Pläne bleiben gelöscht, Alpha-Import ohne Vermischen, Strecke beim Ändern auf den Meter.
- `gym.js`: Recap für Monat und Jahr, Verbesserung, Blatt der Übung, laufendes Training; seit v85 Punkt je Übung (Trend), Vorgabe je Satz, Rekord, „Zahl wählen“, Pläne dieser Woche, Körpergewicht. Seit v87 auch Reihenfolge und Runde der Pläne und Einlesen nach Namen, seit v88 die Übernahme aus Alpha Progression mit einem erfundenen Export. Seit v89 Körpergewicht bei Dips und Klimmzügen, Name der Einheit und die fest eingebauten Trainings (`oeffnen({ historie: true })`).
- `bereiche.js`: Bereiche an und aus in den Einstellungen (v125): Leiste, Titel, Zahnrad, Start, Heute, Training ohne Umschalter, letzter Bereich bleibt an, Neuladen, Einlesen.
- `start-gym.json`: seine drei Pläne mit 15 Übungen als Testdaten (bis v302 der Block `start-gym` in `index.html`; `historie.js`, das ihn schrieb, ist seit G3 weg).
- `rechnen.js`: Rechnungen im Gym mit Handwerten (G1): Körpergewicht des Tages, Anteil je Übung, Rekord, Empfehlung mit der ganzen Last, großer Schritt.
- `einheit.js`: Einheit ansehen (Rückblick mit Karte je Übung statt des Formulars), Blatt „Plan“ (Name als Titel, Einheiten in einer Fläche), Listen „Übungen“ (kleine Kurve) und „Einheiten“ (Tag als Kachel, Gesamt, Pokale); Handwerte im Kopf der Datei, feste Uhr.
- `verlauf.js`: Verlauf im Blatt der Übung (17.12.): alle Einheiten untereinander, die 30 neuesten zuerst, ältere beim Scrollen oder per Tipp, kein „Monat | Jahr“; Gegenfälle kurzer Verlauf und Verlauf nur im Vorjahr; 390 px dunkel und 320 px hell. Am Stand davor rot: `ALT=<ordner mit alter index.html> node tests/verlauf.js`.
- `pause.js`: Blatt „Pause“ (Tipp auf die Pausenzahl im Training): Zeiten für große und kleine Übungen mit − und +, eigene Zeit je Übung, Schalter „Melden“; Mitteilung an die iPhone-App nach der Zeit der Übung des abgehakten Satzes; Einstellungen → Gym; Neuladen und Sicherung; Stand von früher bleibt, wie er war. Feste Uhr, Handwerte im Kopf der Datei.
- `auswahl.js`: Aussehen von „ausgewählt“ (Reiter der Übung im Training, Chips, Ausstattung): misst am Bildschirmfoto des Test-Browsers Pixel für Pixel die Linie gegen die Grauwerte aus seinem Bild (oben 48/117/75/59, unten 45/109/71/57, Seite 50, außen dunkel 14), Fläche = Grund, in Schärfe 3, 2 und 1, dunkel und hell, 320 breit; Gegenfall nicht gewählt, Lage, Tippfläche, Neuladen.
- `glas.js`: Glas nur an Beweglichem und Schwebendem (seine Wahl B, 17.12.): echte Bausteine auf einer ruhigen Tafel, der Ring am Bildschirmfoto Pixel für Pixel gegen sein Bild (`ring.js`: Messung, auch für `auswahl.js`) an runden Knöpfen, „…“, heute, Markierung der Schalter, Leiste, Hinweis, Menü; dunkel und hell, Schärfe 3/2/1, Nachtblau; Gegenfälle Karte, Kapsel-Knopf, nicht gewählter Chip, Feld (Fläche und Kante wie vor dem Glas); Lage des wandernden Rings in der Leiste (alle Bereiche, breit, unter dem Finger, 320 px), Gleiten des Schalters mit und ohne Bewegung.
- `design.js`: Design-Regeln aus `DESIGN.md` (sein Wort 17.12.: „feste Design-Regeln … für jede Art von Elementen“): geht durch 19 Seiten und Blätter (390 px dunkel, 320 px hell) und misst Schriftstufen, Rundungen, Milchglas nur an Schwebendem, Tippflächen ab 44 (nach vier Seiten abgetastet) und je Art von Teil seine Regel. Bekannte Abweichungen stehen oben in `REGELN` und im Aufruf von `pruef(…)`; wer eine behebt, streicht sie dort und in `DESIGN.md`, Abschnitt 11. `ZEIG=1` listet sie mit Ort, `ALT=<ordner>` prüft eine andere `index.html` (Gegenprobe). Seit dem Angleichen (17.12.) streng: dazu Luft zwischen Blöcken, Zahlenschrift (Breite und Mitte von , . : ;) und im Code keine feste Schriftgröße oder Rundung, `gap` nur von der Leiter, gedrückt/gesperrt nur über Variablen (28 Prüfungen; seit dem Audit 21.12. misst die Reihe das wirklich oberste Blatt).
- `monat.js`: was vom Monatsabschluss blieb (kein Hinweis und keine Monatsleiste mehr auf Heute), Daten-Erhalt, der Kurzbefehl `?neu=…`, mit gestellter Uhr.
- `huelle.js`: Verbindung zur iPhone-App, die dafür nachgestellt wird: Stand für Widget und Mitteilung, Läufe aus Health, Eingang aus Widget und Kurzbefehlen, Tastatur, Auskunft. Seit v65: Konten für die Schnelleingabe (Stand in vier Fällen; Auftrag als Ausgabe oder Einnahme mit Konto, Kontostand und Vermögen nachgerechnet) und die Sicherung von selbst: wann sie hinausgeht und wann nie (höchstens eine je fünf Minuten, erste Auskunft jedes Tages, vor dem Neuladen der Seite), was `gesichert()` meldet (für Erinnerung und Mitteilung zählt nur die Kopie im gewählten Ordner; Fehler in Rot; nur bei nicht geschriebener Datei bleibt die Sicherung offen), Klappzeile mit Ordner wählen und abwählen, kein halbes Zeichen in der Datei, Name der Datei nach dem Tag am Ort (Berlin kurz nach Mitternacht), 320 und 390 px. Diese Teile laufen mit gestellter Uhr (der 15. des Monats); Wartezeiten vergehen dort über `page.clock.runFor()`.
- `haptik.js`: welche Handlung der iPhone-App welchen Impuls schickt (und ohne iPhone-App nichts), Blatt fährt beim Schließen weg, Zeilen antworten auf Druck.
- `speicher.js`: 25-mal Neuladen, Sicherung speichern und einlesen; seit v166: ältere Sicherung über neuere Daten und die Meldung dazu, Datei mit unlesbarem Datum, Speichern scheitert (Hinweis), unlesbarer Stand (`takt.v1.kaputt`).
- `update.js`: offline starten, Selbst-Aktualisierung, gleiche Versionsnummer in `sw.js` und Fußzeile.
- `cardio.js`: Arten der Läufe (Zone 2, Intervall/Schwelle), Frage nach der Art, Vergleich innerhalb der Art, Balken, Prognose; seit dem Audit 11.12.: alte Läufe bleiben (kein Lösch-Schritt mehr).
- `einstellungen.js`: Einstellungen wie in iOS (v149): Seiten je Thema und ihre Wahlmöglichkeiten.
- `haendler.js`: Händler, die die App selbst einsortiert (Apple Pay über den Kurzbefehl), Nachsortieren; seit v289: Nach dem Wiederherstellen ändert kein Start-Schritt die Zuordnung.
- `iphone2.js`: iPhone-App 2.0: Health direkt, Training auf dem Sperrbildschirm, Einstellungen dazu.
- `uhr.js`: Läufe von der Apple Watch über Kurzbefehle.
- `server.js`: Dokumente für Claude (track-heute, Verläufe), Zeile der Verbindung in den Einstellungen.
- `ausbau.js`: Planer und Finanzen sind ausgebaut (v309/v310): nichts mehr zu sehen, ihre Daten bleiben über den ganzen Weg (speichern, neu laden, sichern, getrennt einlesen, alte Formate), die Dienste für die iPhone-App laufen weiter (Eingang für Notiz und Ausgabe, Stand, Termine für den Server), Erinnerung an die Sicherung, Start ohne Wahl, Schnelleingaben des Planers.
- `gesundheit.js`: Gesundheit: Nacht, Erholung, Schlaf, Blätter, Verlauf; seit v290: Die App fragt morgens selbst nach der Nacht (mit gestellter Uhr vorgespult) und wann sie es nie tut.
- `anpassen.js`: Seiten anpassen (v257): Blöcke ziehen, aus- und einblenden, ursprüngliche Anordnung.
- `alter.js`: Track.-Alter (v265): Rechnung aus Studienwerten und die Ansicht unter Gesundheit → Alter.
- `audit2.js`: Korrekturen aus dem System-Audit vom 11.12.2026, je Fund sein Fall (Gym-Monat ohne Einheit, Tempo des Track.-Alters, Betrag streng, Buchungen vor finAb, „fast erreicht“, Sicherung zu groß für den Server).
- `darstellung.js`: je behobenem Darstellungsfehler aus dem Durchgang v287 seine Messung (Fuß der Blätter mit Löschen-Knopf, Auswahlmenü im Bild, Abstände in den Blättern Alter und Schlaf, Punkt im 30-Tage-Verlauf, Felder, „Seite anpassen“, Fortschritt bei 320 px).
- `pruefung.js`: Funde der Prüfung von außen (19.12.): Speichern, das scheitert, bestätigt nichts; Einlesen ganz oder gar nicht; seit dem Audit 21.12. dazu Merker erst nach gelungenem Speichern (Gewicht der Waage, Einlesen) und die Meldung bei mehr als 20 Übungen in einer Einheit.
- `schlaf.js`: Schlafscore, Bilanz, Bedarf, Schlafenszeit, Herzfrequenzabfall, Baustelle, Belastung, Stress (Handrechnungen, feste Uhr 9.12.2026; `ALT=<ordner>` prüft einen älteren Stand). Seit dem Audit 21.12.: Belastung live gegen gespeichert und für Frauen, Schlaf je Messung, Zeitumstellung in der Tageslinie, Lücke vor dem Einschlafen, abgelesener Wert bei neuer Messung, Messpunkt Puls.
- `katalog.js`: Übungskatalog und „Übung wählen“, Blatt der Übung, „Übung bearbeiten“.
- `anleitung.js`: Anleitung im Blatt der Übung (Texte, Figur, Umschalter).
- `tausch.js`: Austauschen mit Vorschlägen, Ausstattung, Startgewicht.
- `nachtrag.js`: Nachträge aus der Abnahme des Gym-Pakets (Dropsatz je Tag, „Nie vorschlagen“, Einheit auf einen belegten Tag verschieben).
- `generator.js`: Plan erstellen (Fragen, Vorschau, Übernehmen, Archiv).
- `progression.js`: Wiedereinstieg nach einer Pause, Stillstand und Rückgang, „Warum“, Tagesform.
- `entlastung.js`: leichte Woche (Vorschlag, Durchführung, was sie nicht zählt).
- `start.js`: leerer Start (Gruß, Einrichten, leere Seite Gym).
- `dropsuper.js`: Drop- und Supersatz im laufenden Training ein- und ausschalten.
- `ebenen.js`: Ebenen und Fortschritt (Gym „Kraft“, Training → Fortschritt).
- `vorschau.js` (kein Test): baut eine Vorschau des Arbeitsstands mit Beispieldaten als eine Seite.
- Grenztage und `am.js` wirken nur auf Reihen, die ihre Uhr nicht selbst stellen: `schlaf`, `gesundheit`, `cardio`, `alter` und `server` laufen immer an ihren festen Tagen (Audit 21.12., T7-9); ihre Datumsgrenzen prüfen sie in eigenen Fällen.
- `node tests/grenzen.js [reihe …]`: dieselben Reihen an sieben Grenztagen des Kalenders (ohne Angabe: gym).
- `tests/webkit.py`: zeichnet die App mit WebKit (wie Safari am iPhone) als Bild; Einrichten steht im Kopf der Datei.
- `node tests/bilder.js <ordner> [2]`: Bildschirmfotos aller Bereiche, der wichtigsten Blätter und einiger aufgeklappter Listen (dunkel, hell, 390 und 320 px) zum Ansehen.
- `tests/pruefen/` (kein Test): Werkzeug für den Darstellungs-Durchgang. `lauf.js` findet alle Seiten und Blätter durch Antippen, fotografiert und misst sie mit `audit.js`, `bericht.js` fasst die Funde zusammen, `daten.js` liefert reiche Beispieldaten, `vergleich.py` legt zwei Läufe (alter und neuer Stand) Stelle für Stelle nebeneinander; Aufruf im Kopf von `lauf.js`. Alles entsteht im Ordner `AUS`, nie im Repo.
- `node tests/live.js`: prüft die veröffentlichte App nach dem Hochladen.
- `node tests/am.js JJJJ-MM-TT [reihe …]`: dieselben Reihen mit vorgetäuschtem Datum (Uhr von Node und Uhr der Seite), auch für Tage vor heute. Zeigt, ob eine Reihe vom Tag abhängt, an dem sie läuft. Nach Änderungen an Tests mit Datum für einen 1., 2., 15., 28. und 31. laufen lassen.
- `lib.js`: Helfer und die Liste der Reihen; `oeffnen({ uhr })` stellt die Uhr der Seite, `oeffnen({ zone })` ihre Zeitzone. `daten.js`: Beispieldaten relativ zum heutigen Tag.

Neue Funktion oder behobener Fehler: eine Prüfung dazuschreiben, mit der Rechnung als Kommentar.

`python3 tests/startbilder.py` erzeugt die Startbilder fürs iPhone in `start/` neu (kein Test).
`node tests/symbol.js` erzeugt das App-Symbol (`icon-180/192/512.png`) neu (kein Test).
