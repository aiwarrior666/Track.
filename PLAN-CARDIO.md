# Plan: Cardio neu (Karte, Laufarten, Statistik)

Stand 18.12.2026. Sein Auftrag (18.12.): „Lauf-Sektion überarbeiten. Ich will Apple Karten mit Strecke und GPS und Anzeige wie in Strava. Simpel und effektiv. Man wählt vorher aus, welche Art Lauf man macht, und dementsprechend gibt es nützliche Zusatzinfos. Dann gibt es Statistik mit Graphen.“ Zu den Arten: „Intervalle und Zone 2 und dann, was Sinn macht, was die Leute brauchen … alles, was es in Strava gibt.“

## Entscheidungen
- Die Uhr zeichnet auf (seine Wahl 18.12.): Er startet den Lauf wie bisher in Apples Training-App auf der Watch. Track. holt danach Strecke (GPS), Höhe, Puls und Tempo aus Health. Kein Handy beim Laufen nötig.
  - Warum nicht das iPhone selbst: Handy müsste mit, Puls fehlt ohne parallele Uhr. Eine eigene Watch-App lässt sich über SideStore nicht zuverlässig installieren.
- Karte: native Apple Karten (MapKit) in der iPhone-App. MapKit JS ginge nur mit bezahltem Entwicklerkonto. In der Seite steht ein Kartenbild (`MKMapSnapshotter`, Strecke nach Tempo gefärbt), ein Tipp öffnet die Karte im Vollbild zum Zoomen. Ohne neue Installation und im Test-Browser zeichnet die Seite nur die Linie der Strecke.
- Arten (Kennung `a` am Lauf): `z2` Locker / Zone 2 · `ll` Langer Lauf · `tp` Tempo / Schwelle · `is` Intervall · `wk` Wettkampf. Strava kennt Lauf, Langer Lauf, Training und Wettkampf; Training ist hier Tempo oder Intervall, locker ist sein Zone 2. Alte Läufe mit `is` („Intervall/Schwelle“) bleiben Intervall.
- Vorher wählen: „Nächster Lauf“ in Cardio. Der nächste Lauf von der Uhr bekommt die Art von selbst, ohne Frage danach. Ohne Wahl fragt Track. wie bisher nach dem Lauf.
- Zusatz je Art:
  - Zone 2: Anteil in Zone 2, Pulsdrift, Effizienz gegen die letzten lockeren Läufe.
  - Langer Lauf: km-Abschnitte, Drift über die Dauer, zweite Hälfte gegen erste („hinten raus“), längster Lauf.
  - Tempo / Schwelle: Gleichmäßigkeit der km-Zeiten, Zeit in Zone 4, Tempo gegen das Schwellentempo aus der Form.
  - Intervall: jede Belastung mit Tempo, Puls, Pause; gleichmäßig oder nicht; Vergleich mit dem letzten Intervall.
  - Wettkampf: Zeit gegen die Prognose, Bestzeiten.
- Pulsdrift nach der üblichen Formel (Friel, TrainingPeaks): (Effizienz erste Hälfte − zweite) / erste. Bisher erste / zweite − 1, rund 5 % mehr (Audit 18.12.). Kommt mit dem neuen Holen der Details.

## Scheiben (jede läuft für sich und ist einzeln prüfbar)
1. **Daten** (Web und `ios/`): Die iPhone-App liefert zu jedem Lauf die Strecke (`HKWorkoutRoute`, vereinfacht auf höchstens 300 Punkte: Breite, Länge, Sekunde, Höhe). Die Seite rechnet km-Abschnitte (Zeit und Puls je km) und Bestleistungen im Lauf (1, 5, 10, 21,1 km) aus den 10-s-Werten. `normT` nimmt `rt`, `km`, `be` und die neuen Arten auf. Alle Läufe werden einmal neu geholt (`dv` 3), sobald die neue Installation es meldet (`hInfo.route`).
   - Fertig, wenn: Test mit nachgestellter iPhone-App liefert Strecke, sie ist gespeichert, übersteht Neuladen, Sicherung und Einlesen; alte Läufe ohne Strecke bleiben unverändert.
2. **Karte** (`ios/`, am Mac zu bauen): Kartenbild auf Anfrage der Seite (Größe, hell/dunkel), Vollbildkarte bei Tipp.
   - Fertig, wenn: am iPhone Karte mit Strecke im Lauf zu sehen (Bildschirmfoto).
3. **Arten und „Nächster Lauf“**: fünf Arten, Wahl vorher, Zusatz je Art.
   - Fertig, wenn: Test wählt vorher Intervall, ein Lauf von der Uhr kommt als Intervall an, ohne Frage.
4. **Lauf-Seite wie Strava**: Karte oben, Strecke, Zeit, Pace groß; km-Abschnitte; Tempo, Puls, Höhe als Kurven; Zonen; Zusatz der Art. Drei Varianten zur Wahl.
5. **Statistik**: km je Woche, Bestzeiten, Trend je Art (Effizienz, Pace), Verteilung locker und hart. Drei Varianten zur Wahl.

## Stand (18.12. abends)
- Scheibe 1 fertig und getestet. Scheibe 2: Swift (`ios/App/Karte.swift`, Nachrichten `karte`, `karteVoll` in `TrackApp.swift`) und Gegenstelle in der Seite (`karteHTML`, `karteAntwort`, `karteVoll`) geschrieben; am Mac bauen. Scheibe 4: Seite des Laufs gebaut (`laufSeiteHTML`, im Blatt `#ansheet` über `lEb`). Sein Wort 18.12. abends zuerst: „wie in der Fitness-App mit Apple Maps“, dann nach der Frage, ob das so veröffentlicht werden darf: „wir machen direkt eigenes innovatives Design, besser als Apple und Strava“. Gebaut: Fazit in einem Satz, Zahlen mit Vergleich gegen die letzten fünf Läufe derselben Art, Apple-Maps-Bild ohne Strecke (stil „ohne“, dazu xy aus der App) mit eigener Strecke darüber, Färbung Tempo/Puls/Höhe, Kurve mit der Karte verbunden (`lMarker`), gleiche Runde (`lGleich`), km gegen die gleiche Runde oder den Schnitt. Varianten über `lStil`: A Fazit zuerst, B Karte als Bühne mit Glas-Leiste, C Einordnung mit Balken über die letzten zehn Läufe. Überholt (nur Geschichte): erst drei Anordnungen, dann Fitness-Stil (Kopf mit Symbol, Uhrzeit, Ort; Trainingsdetails als Raster mit festen Farben je Wert; Abschnitte als Tabelle; Herzfrequenz, Zonen, Pace, Höhe; Strecke rot langsam bis grün schnell). Varianten über `lStil`: A Karte unten wie Fitness, B Karte oben, C wie B in Track.-Schrift ohne Farben. Seine Wahl steht aus, danach `lStil` und die anderen Zweige entfernen. Die Farben je Wert (`.fx`) sind eine Ausnahme von `DESIGN.md` (Farbe nur mit Bedeutung): bei Wahl A oder B dort als neue Art eintragen.
- Neu in den Daten (iPhone-App 4.2): `t0`, `t1` Beginn und Ende, `ka` aktive kcal, `ort` Ort des Starts.
- Nächstes: Scheibe 3 (Umschalter mit fünf Arten statt zwei, „Nächster Lauf“; braucht Varianten) und Scheibe 5 (Statistik).

## Offen
- Seine Wahl zu Aussehen (Scheiben 4 und 5) steht aus.
- Zeitbudget (sein Projekt: „Zeit vorher festlegen; was dann steht, gilt“).
- Alles unter `ios/` ist erst nach dem Bau am Mac zu sehen (`PROGRESS.md`, „Am Mac zu bauen“). Health fragt nach der neuen Installation einmal nach der Erlaubnis für Strecken.
