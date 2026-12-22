# System-Audit v329 (22.12.2026)

Auftrag (sein Wort): „KOMPLETTES audit der app stride. design funktionen ALLES“ und „ich will dass opus 5.6 auf high alles einmal checkt was ich vorher mit 5.5 gebaut habe“. Nur geprüft, nichts behoben; behoben wird auf sein Wort, in Scheiben.

- **Weg:** neun Prüfer (Rechnungen Gesundheit, Gym, Cardio und Fortschritt, Design, Bedienung, Daten, iPhone-App und Sicherheit, Idee und Technik, Tests und Doku), danach frische Gegenprüfer, die jeden Fund widerlegen sollten. Die Schwere unten ist die nach der Gegenprobe.
- **Zeilen** beziehen sich auf `index.html` in v329. K = Aufwand klein, M = mittel, G = groß.
- **Von 5.5** stammen 4311 der 12 486 Zeilen in `index.html` und der größere Teil von `ios/`. Gelesen ist alles Script davon (Ausnahme: Zeichnen der Alters-Kugel nur überflogen) und alles Swift; vom CSS sind sehr lange Zeilen und der Glas-Block nur überflogen.
- **Nicht geprüft:** echtes iPhone, Safari, VoiceOver, Tastatur, Akku, echtes Health, der Server selbst.

## 1. Fehler, die zuerst dran sind (mittel)

- **A1 · „Gewicht“ und „Training“ auf Heute kommen nach „–“ nicht zurück** (5-1, 5-2; 9939, 9932, 8797, aus v329). Weder „+“ noch der Schalter hilft, nur „Ursprüngliche Anordnung“. Wer „Vitalwerte“ ausblendet, verliert beide mit. Lösung in einer Kopie erprobt: „–“ schreibt wieder nach `E.aus`, `normE` zieht schon Ausgeblendetes um, ohne Vitalwerte stehen beide für sich wie in v328, `layMerken` behält den Platz von allem, was gerade fehlt. K–M.
- **A2 · „Reihenfolge“ in Einstellungen → Heute wirkt nicht** (4-7, 5-3; 8946, 8765, 9892): auf die drei Bögen nie (feste Folge ist seine Wahl), auf Gewicht und Training nicht mehr nach dem ersten Anpassen. Liste auf das kürzen, was wirkt; Aussehen vorher zeigen. K.
- **A3 · Graphen: doppelte oder falsch gerundete Achsenwerte** (3-2; 5123, 3867, 3948, 5831, dazu `gSpalte`): „0,97 · 0,97 · 0,96 · 0,96“. War in v329 zugesagt und blieb liegen. K.
- **A4 · Graphen: letztes Datum steht 41–71 px links vom Kurvenende**, ein Zwischendatum fehlt (3-1, 4-1; 3882–3888, aus v329): rechts `VW - 16` statt `VW - x0`. K.
- **A5 · Erholung filtert die HRV nur für neue Nächte, die Vergleichsnächte nicht** (1-2; 10939–10957 gegen 10116, 10183): bei dichter Messung 2–4 Punkte zu niedrig, und in 6–7 % der Nächte widerspricht der Satz der Kachel. M.
- **A6 · Belastungsziel dauerhaft rund 4–5 Punkte zu tief** (8-2; 11053–11057): Eine normale Nacht (58 %) senkt es um 9 %. Trainiert er nach Plan, bleibt es stehen; nur wer sich täglich danach richtet, zieht es weiter herunter. Zusammen mit D1 entscheiden, danach acht Wochen simulieren. K–M.
- **A7 · Satz nach dem Abhaken berichtigt: Empfehlung für die nächsten Sätze bleibt falsch** (2-4; 7167–7174), auch neu abhaken hilft nicht. `lVor` ist nach der RIR-Antwort leer, das muss mit. K–M.
- **A8 · Dropsatz ausgeschaltet: Der Satz bleibt wochenlang beim leichten Gewicht** (2-3; 6832, 7242–7247). K–M.
- **A9 · Verlorener oder unlesbarer Speicher** (6-1, 6-4, 7-1, 8-7; 11885, 11698, 11900, 12387, 12405, 9149): Nach einem Lauf aus Health ersetzt die leere App die Sicherung des Tages und die Kopie am Server und lässt eigene Gewichte der letzten 85 Tage in Health löschen; auf die vorhandene Sicherung weist sie nicht hin. Selten; Updates sind nicht betroffen, bis zu 13 ältere Tagesdateien bleiben. Lösung nur im Web, in einer Kopie erprobt: beim Start in der Hülle ohne lesbaren Stand `takt.sRuh` setzen; in `info()` zusätzlich `takt.hgwRuh`, wenn nichts lesbar war und `sicherung.t > 0`; dazu eine Zeile auf Heute. Nicht `hatEigenes()` und nicht die Ruhe nach dem Löschen für alle: beides hat Nebenwirkungen für neue Nutzer. K.
- **A10 · „Alle Daten löschen“ kurz nach einer Änderung** hebt die versprochene Ruhe der Sicherungen auf (6-2; 12018, 11900): mit A9 erledigt. K.
- **A11 · Selbst-Update nimmt eine kaputte Seite an** und hat keinen Rückweg (7-2; `TrackApp.swift:492–498`). Eine höhere Nummer repariert es von selbst, Daten bleiben. M, am Mac.
- **A12 · Laufseite hat noch alte Farben und einen eigenen Graphen** (4-3; 583, 589, 606, 4731 ff.): beim Umbau v329 liegen geblieben; der Aufbau ist seine Wahl, die Farben nicht. M.

## 2. Kleine Fehler (gering), nach Bereich

**Gesundheit**
- Blatt StrideSleep. erklärt alte Stufen 85/70/50, gültig ist 90/60/30 (1-5, 4-2, 8-14; 10745, 10674). K
- Blatt der Tageswerte: „üblich −17–110 min“ und ein Ø, der nicht zur Kachel passt (1-4; 11311–11323, 11069). K
- Tagesform im Gym bremst noch unter 34 statt 30 % (1-6; 5579). K
- „Zeit im Bett, die du schläfst“ rechnet ohne Einschlafzeit, „ins Bett um“ ist die Einschlafzeit (1-7; 10755, 10859). K
- Nickerchen ab einer Stunde kann als Nacht zählen (1-3; 10116); eine Korrektur muss auch Erholung, Rhythmus und Alter treffen, die an `nNaechte()` vorbei lesen. M
- Fehlende Trainingstage zählen im Alter als 0 Minuten (1-1; 12076): bei ihm klein, vor neuen Nutzern groß (Schritte vom iPhone ohne Uhr). K

**Gym**
- Weggelassener Dropsatz: Der letzte normale Satz zählt als Dropsatz (2-1; 7321, 5397); „Weiter trainieren“ (`lWieder`, 7022) mitdenken. K–M
- Ein Satz mehr im Plan mit Dropsatz ergibt zwei Dropsätze (2-2; 6832–6836). K–M
- „Übung löschen“ sagt nicht, wie viele Einheiten sie trifft, und löscht auch während des Trainings (2-5; 6809–6814). K
- „−“ löscht einen abgehakten Satz ohne Rückgängig (2-6; 7249). K
- Supersatz hängt nach dem Entfernen an der falschen Übung (2-7; 7240, 7551). K
- Umschalten von Dropsatz oder Schritt verwirft selbst gewählte Werte (2-8; 7201, 7246). K
- „0“ bei Wiederholungen oder Dauer wird still verworfen (2-9; 7169, 6443–6447). K
- „Einheit im Plan“ hat drei feste Knöpfe statt höchstens zwei (2-11; 2278, 7526). K
- „0 von11“ ohne Abstand (2-14; `.fig b small` erbt `word-spacing` aus 1675, bei `.kv` schon behoben). K

**Cardio und Fortschritt**
- „Abschnitte“: Der kurze Rest zählt wie ein ganzer Kilometer (3-4; 4752). K
- „Gleiche Runde“ vergleicht Zeit trotz bis zu 8 % Längenunterschied (3-5; 4772; `nachrechnen.js:425` schreibt es fest) und Läufe verschiedener Art (neu aus der Gegenprobe). Bis rund 2 % Unterschied Zeit, darüber Pace; nur gleiche Art. K
- Zweiter, ähnlich langer Lauf am selben Tag geht verloren, wenn der erste berichtigt wurde (3-3; 11547, 5012). K
- „Finger auf die Kurve: die Stelle auf der Karte“ ohne Karte (3-6; 4749). K
- „Pace je Monat“ fällt, wenn er schneller wird (3-7; 5786). K
- Erster Punkt im Fortschritt ist ein roher Einzelwert (3-8; 5067); ebenso „Seit …“ im Gewicht: Schnitt gegen einen Einzelwert (4076). K
- Höchster Puls aus dem Tagespuls nimmt die obere Kante der Stufe (3-9; 4425). K
- „Letzte Läufe“ leer bei Läufen von Hand (3-10; 4874–4877). K
- „22 Nov.“ statt „22. Nov“, kein Jahr über mehrere Jahre (3-11, 4-13; 3893). K
- Punkt auf der Karte springt auf Geraden, ein Halt drückt die Kurve platt, Lauf von Hand verdrängt den aus Health (3-12 bis 3-14; 4685, 4733, 11547). K–M

**Design**
- Altes Lila an „Eingeschlafen“, „Aufgewacht“ (4-4; 10177) und im Widget (`Ansichten.swift:176–178`, Mac). K
- Schrift in Graphen je nach Graph 10,1–11,9 px statt 11 (4-5). M
- „Seite anpassen“ schiebt Überschriften auf ihre Karte (4-6; 792, 1432). K
- „Gewicht“ und „Training“ auf Heute haben noch kein eigenes Blatt, sie wechseln die Seite (4-8; 8797): Teil seines Auftrags zu v329, offen. M
- Datum 2,8 px an der Kante (4-9), „‹ Schlaf“ führt an einen Ort, an dem er nicht war (4-10; 10479), leere Linie in der Kachel StrideSleep. (4-17; 10198). K
- „Rückgängig“ über Blau nur rund 3,2 : 1 (4-11; 964), Zahlen künstlich fett (4-12; 1340, 1343), Abstände über Überschriften 20/22/24/32 (4-15), Text zur Akzentfarbe stimmt nicht (4-14; 8931). K
- 38 % der gezeichneten Strecke liegen unter der Zahlenleiste (4-16; 638); bei Apples Karte legt `Karte.swift` die Lage fest, Mac. M
- Zeitraum im Fortschritt bricht bei 390 px um (G4-1). K

**Bedienung**
- „Seite anpassen“ nennt Kacheln mit abgeschnittenem Text (5-4; 9826, 9839); Zahnrad auf „Fortschritt“ öffnet Gym, auch wenn Gym aus ist (5-5; 8889); Filter in „Übung wählen“ 38 statt 44 px (5-6); zwei Flächen auf „Schlaf“ sind für VoiceOver keine Knöpfe (5-7; 10153, 10236). K
- „Ursprüngliche Anordnung“, Server „Trennen“, „Ordner nicht mehr benutzen“ ohne Rückfrage und Rückgängig (5-9; 9937, 9073, 9125). K
- Der Server steckt in Einstellungen → Heute (5-10; 8945). K

**Daten und iPhone-App**
- Einlesen löscht einen Tag, der in der Datei nur als gelöscht steht (6-3; 9267); alte Sicherung drückt halbe Tageswerte über volle (6-5; 9308); Meldungen beim Einlesen falsch oder fehlend (6-8; 9398, 9404, 9453). K
- Zweites Wiegen am Tag über Health kommt nicht an (6-6; 11676); „Rückgängig“ verschwindet bei neuen Werten aus Health (6-7; 11608); voller Speicher (6-9; 11682). K
- Reste des Planers verfallen beim Laden, obwohl sie bleiben sollen (6-10; 8403–8444 gegen `PLAN-AUSBAU.md:7`). K
- Am Mac: Lücke in Schlaf und Werten nach mehr als 14 Tagen Pause (6-11; `Gesundheit.swift:337`), Kopie nach vorgestellter Uhr (6-12), Ort eines Laufs wird nie wieder gefragt (7-6; `Gesundheit.swift:216–220`), „Termin eintragen“ führt in eine Sackgasse (7-4), alter Name und alte Gründe in Texten (7-5), ein präparierter Link kann die App beenden (7-8). K
- Fehlt morgens die Nacht, fragt die App bis zu 45-mal alles aus Health ab (7-3; 11618–11632): nach rund sechs Versuchen aufhören. K

## 3. Zahlen, die wenig sagen (Verbesserung, mittel)

- **B1 · StrideSleep.** (1-9): Rund 40 von 100 Punkten gibt es fast jede Nacht (Effizienz, Wachzeit, REM, Pulsabfall), an echten Nächten bestätigt; 5 Stunden Schlaf ergeben 83. Vorschlag: Die Dauer deckelt den Score, REM und Pulsabfall gegen den eigenen Bereich oder heraus. Gehört zum offenen Auftrag „Schlafscore strenger“; Varianten mit seinen Nächten rechnen.
- **B2 · Stress** (1-10, 8-9): „Ø“ misst vor allem, wie viel Nacht dabei ist, „Niedrigster“ ist praktisch immer 0, eine HRV-Messung hebt den Wert sprunghaft. Vorschlag: „Ø wach“, Nacht getrennt, HRV gegen eine Tages-Basis. Gehört zum Umbau, der auf sein Bild wartet.
- **B3 · Alterungstempo** (1-8, 8-10): schwankt bei gleichem Verhalten zwischen rund 0,4 und 2,0. An echten Daten nachgesehen: an einem Nachmittag zwei weit auseinanderliegende Werte für dieselbe Woche; Ursache offen. Bisher „bewusst so“ (`AUDIT-NACHT.md:465`). Vorschlag: weglassen, bis genug Monate da sind, oder nur drei Worte.
- **B4 · Ruhepuls** (1-11): drei verschiedene Werte (Nacht, 7 Tage, 180 Tage) heißen gleich. K
- **B5 · Verhältnis 7 zu 28 Tage** (8-6): „im grünen Bereich“ beruhigt ohne Beleg; Farbe weglassen oder Kachel streichen. K

## 4. Größere Verbesserungen

- **C1 · Heute sagt nicht, was zu tun ist** (8-1; 8745, 8683): viele Zahlen, kein Rat. Vorschlag: eine Zeile unter den Bögen („Mäßig erholt. Offen: …“), Tipp öffnet die Einheit. Er hatte den Satz in v305 herausgenommen, also seine Wahl; drei Varianten. M
- **C2 · Ein Graph für alles** (4-18): heute fünf bis sechs Arten; war für v329 vorgemerkt (`WUENSCHE.md`, „Beim Bau mitnehmen“). M–G
- **C3 · Ruhe im Raster**: „wie sonst“ neunmal untereinander; nur zeigen, was abweicht. Dazu einheitliche Schreibweise für Dauer und Puls (4-20), ein Blattkopf (4-22), doppelte Farbtöne (4-21), zwei Blätter „Kraft“ (4-19), „Belastung“ mit zwei Bedeutungen (4-24). M
- **C4 · Inhaltsregel (CSP)** (7-9): im Test läuft die App damit, Abfluss an fremde Server fällt auf 0. K
- **C5 · sw.js löscht im Browser den Offline-Speicher der App Planer.** (7-10). K
- **C6 · Rechnen für den Server beim Verlassen** (6-14; 12274): wächst mit den Jahren auf 1,6–3 s (ausgelasteter Rechner). M
- **C7 · Kalender an den Server**: 90 Tage Termine mit Titel und Ort gehen ohne Schalter und Hinweis hinaus. Vorschlag: Schalter, Titel kürzen oder weglassen. K
- **C8 · Reste löschen**: rund 430 Zeilen Planer in `ios/` samt 25 Monaten Kalender bei jedem Zurückkommen (7-11); toter Zweig in `chartSVG` (ohne = false). K–M

## 5. Entscheidungen für ihn

- **D1 · Eine ganz normale Nacht heißt „mäßig erholt“ und ist gelb** (8-3): Normal ist 58 %, Grün beginnt bei 60. Entweder das Wort ändern (kleiner) oder die Skala heben (ändert alte Zahlen, erledigt A6 zum Großteil).
- **D2 · Farben der Schlafphasen**: REM hat die Farbe der Atmung, Kern die des Akzents.
- **D3 · Korrektur an einem Lauf löscht alle Uhrwerte** (3-15; 5012), auch Puls und Zonen.
- **D4 · Schein** ist im Code noch als Test markiert.

## 6. Nur vor einer Veröffentlichung

- **Name:** „Stride“ ist im selben Feld besetzt (strideapp.health mit Erholung, Schlaf, biologischem Alter; „Stride Runner“ im App Store). StrideAge usw. fand der Prüfer nicht. Markenregister nicht abgefragt.
- **Nachladen von Pages** widerspricht dem Wortlaut der App-Store-Regel 2.5.2; für eine solche Hülle ist die Durchsetzung nicht belegt.
- Sicherung in iCloud gegen Regel 5.1.3(ii) klären, Datenschutz-Manifest, Arzt-Hinweis, Erlaubnistexte, Health auf 30 Tage begrenzt (iOS 27).

## 7. Geprüft und in Ordnung

- Gym: 1419 unabhängig nachgerechnete Werte ohne Abweichung, 7425 Pläne ohne Fehler. Cardio: Grundrechnungen und 122 Zustände stimmen. Gesundheit: Grundformeln, Monats-, Jahres- und Schalttag, Zeitumstellung.
- Bedienung: 1874 Tipps ohne Absturz oder toten Knopf, 320 px, Mitternacht, Doppeltippen. Blätter bei 390 und 430 px ohne Überlauf.
- Daten: Rundreise, kaputte Dateien, Zeitzone, drei Jahre Daten. Kein Weg für Schadcode, keine Schlüssel in der Git-Geschichte.

## 8. Gestrichen oder nicht entscheidbar

- 2-15 (zwei Einheiten am Tag) und 2-10 (mehr als 20 Sätze): schon so entschieden (`BEREICHE.md:213`). 5-11 („Willkommen“): bewusst so gebaut.
- 3-16 („Gleiche Runde“ bei schwachem GPS): braucht zwei echte Läufe.

## 9. Tests, Doku, Löschen

- **E1 · Rote Tests halten eine Veröffentlichung nicht auf** (9-2, nachgeprüft; hoch): 10 der letzten 60 Läufe auf `main` waren rot und gingen trotzdem live, zuletzt v328. Live nach rund 35 s, Tests fertig nach rund 11 min (Abbruch bei 15). Vorschlag: ein Ablauf „erst testen, dann veröffentlichen“, Reihen auf mehrere Rechner verteilt; er stellt dafür einmal die Quelle von Pages um. M
- **E2 · Aussehen und Wert-Blätter sind kaum getestet** (9-1, nachgeprüft; hoch): 35 von 60 absichtlich eingebauten Fehlern blieben unbemerkt (Stellen ausgesucht, vor allem aus v322 bis v329). Eigene Gegenprobe: vier davon gleichzeitig (Rot und Grün vertauscht, jede Kachel öffnet HRV, Bogen Erholung immer 50 %, Ø 20 % zu hoch), sieben Reihen grün. Vorschlag: neue Reihe „oberflaeche“ mit rund 15 Prüfungen, dazu neun Rechengrenzen. M
- **E3 · Prüfungen, die am Fehler vorbeigehen** (9-3; mittel): `nachrechnen.js:425` schreibt den Fehler von „Gleiche Runde“ fest, `anpassen.js:90–93` prüft „–“ und „+“ nur ohne Vitalwerte, `bau2.js:149` enthält eine immer wahre Bedingung, `design.js` kennt die Regeln aus v325 bis v329 nicht. K
- **E4 · Kein aufgeschriebener Rückweg bei einer kaputten Version** (9-6; mittel): nur alter Inhalt mit höherer Nummer hilft. Drei Zeilen in `CLAUDE.md`, besser ein kleines Skript, das auch die Nummer an allen Stellen setzt. K
- **E5 · Projektdateien** (9-4, 9-5; mittel): `PROGRESS.md` ist am 22.12. von einer anderen Sitzung schon gekürzt. Offen: `DESIGN.md` unten gegen oben, `IPHONE.md` ohne 4.5 und Stride., `PLAN-BELASTUNG.md` und `PLAN-RELEASE.md` teils überholt, `BEREICHE.md` nennt 108 Namen, die es im Code nicht mehr gibt, `CLAUDE.md` nennt „rund 3 Minuten“ für `alle.js`. M
- **E6 · Löschen** (9-8; gering): `blZiel` (11059), vier ungenutzte Namen, toter Zweig in `chartSVG` (3935), rund 35 CSS-Regeln, Reste des hellen Modus, 25 alte Zweige ohne eigene Commits. Zusammen unter 1 %, bringt Ordnung, kein Tempo. Daten von Planer und Finanzen bleiben. K–M
- **E7 · Bau-Skripte** (9-9; gering, nur gelesen): `ios/mac.sh:74` nimmt Homebrew, wenn es da ist; der Selbsttest in `bau.sh` prüft noch Planer und Finanzen. K, am Mac
- Kommentare sind ein Viertel der Datei (9-7), ohne sie startet die App aber kaum schneller (194 statt 199 ms): nichts tun. Eine Datei ohne Framework bleibt richtig.

## 10. Vorschlag der Reihenfolge

1. **Scheibe 1, Fehler ohne Frage an ihn:** A1, A3, A4, A5, A7, A8, A9, A10, dazu die Prüfungen aus E3 und die Kleinigkeiten mit K, die nichts am Aussehen ändern.
2. **Scheibe 2, Sicherheitsnetz:** E1, E2, E4.
3. **Scheibe 3, Aussehen mit Tafeln:** A2, A12, C1, C2, C3, D1 (mit A6), D2.
4. **Scheibe 4, Rechnungen:** B1 mit seinen Nächten, B2 mit seinem Bild, B3.
5. **Am Mac:** A11 und die Punkte unter „Am Mac“.
