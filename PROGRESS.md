# Track. – Fortschritt

Nur Stand und Offenes, unter 15 KB. Wünsche und Vorschläge: `WUENSCHE.md` (nur, wenn es darum geht). Älteres: `ARCHIV.md`. Unter „Aktueller Stand“ die letzten fünf Versionen mit je ein bis zwei Sätzen; Einzelheiten (geänderte Sollwerte mit Grund) gleich ins Archiv. Was erledigt oder am iPhone gesehen ist, fällt weg.

## Aktueller Stand
- **v359 (31.12., veröffentlicht; `alle.js` und sieben Grenztage mit alter, morgen, belastung, schlaf, dazu, gym grün; frischer Prüfer über v358 und v359: sieben kleine Funde behoben):** neuer Look: Erholung führt auf Heute, Werte je in einem Kasten, Kästen aus Glas über einem weichen grauen Licht (`DESIGN.md`, „Glas“). Neu: Kreatin im Gym festhalten, Wochenziel, Was dir guttut, kurze Morgenfrage, Jahr als Striche, Kalenderpunkte blau, Alterungsrate im ersten Jahr nach seiner Wahl C; Pulserholung erst nach dem Bau am Mac.
- **v358 (30.12., veröffentlicht):** Funde des System-Audits (`AUDIT-V357.md`; Regeln `PLAN-BELASTUNG.md`, „Stand v358“): Belastung ohne Kante, Ziel „so viel wie sonst, nie mehr“, keins an Ruhetagen, ein Rat überall, Schlafbedarf gleitend.
- **v357 (29.12.):** eigenes Aussehen: Kappen statt Bögen, Stress als Zahl mit Kurve, Schlafphasen in den Farben von Apple Health, „StrideAge“ mit Verlauf, neu jeden Sonntag 12 Uhr. Regeln: `DESIGN.md`.
- **v355, v356 (29.12.):** Wochen im Gym-Plan („Neue Woche starten“, „Frühere Wochen“), Funde des Prüfers behoben. `BEREICHE.md`, „Wochen im Plan“.
- **v354 (26.12.):** Aufteilung selbst wählen in „Training planen“ und „Plan erstellen“.
- **iPhone-App 4.6 läuft bei ihm seit 29.12.** (belegt: Der Server hat das Feld `sn`, das erst 4.6 schickt), am Mac per Kabel gebaut, Daten geblieben. Der Server bekommt seitdem wieder Daten. Sein neuer Gym-Plan mit Seitheben, Face Pulls und Bauch ist in der App.
- Umgebung in der Cloud: `node tests/live.js` geht nicht (Pages-Adresse gesperrt); Ersatz: der Lauf „pages build and deployment“ bei GitHub.

## Offen: seine Entscheidung oder Antwort
- **Runde Form statt der Kappen auf Heute** (31.12.): „erstmal B“, der wachsende Kreis (`WUENSCHE.md`, „Sammelliste“). Wartet auf sein „bauen“. Mit auf die Frage: Kreatin-Leiste unter den Kurven (erst Bilder), Wochenziel an Tagen mit Lauf und Gym.
- **Fragen am Morgen und Abend:** Stand 30.12. sind 3 von 30 beantwortet. Erst mit 30 lassen sich Schlafscore, Erholung, Grenzen des Rats und Gewicht der HRV im Stress prüfen (`PLAN-BELASTUNG.md`). Bis dahin bleibt der Schlafscore wie in v352 (sein Wort 26.12.).
- **Installation:** Mit kostenloser Apple-ID läuft die App 7 Tage, also wohl bis etwa 5.1. Danach erneut am Mac `bash ~/Claude/GitHub/Track./ios/mac.sh`, weil SideStore seit 21.12. nicht installiert. Empfehlung: Apple-Entwicklerkonto (99 € im Jahr). Seine Antwort steht aus.
- **Brust** im Generator immer mindestens 6 Sätze? Empfehlung ja (`PLAN-TRAINING.md`, „Aufteilung selbst wählen“).
- **Messpunkte ausbauen?** `[DIAG-st01]` und `[DIAG-st02]` schicken weiter Rohwerte an den Server; ihr Zweck (Umbau des Stress) ist erreicht. Empfehlung ja.
- **Öffentliches Repo:** Vergleichsnotizen zu anderen Apps ins private Gedächtnis legen? Empfehlung ja. Neue Notizen dieser Art kommen gar nicht mehr hierher.
- **GitHub:** Settings → Pages → Source auf „GitHub Actions“ stellen, dann halten rote Tests eine Veröffentlichung auf.
- Nur er kann löschen: sein Konto bei Codemagic und den Schlüssel dazu in der Umgebung „Meine-App“ (beides unbenutzt).

## Nächste Schritte
- **Wochenziel an Tagen mit Lauf und Gym** (Prüfer 31.12., aus dem Code gelesen): Ausdauer = Trainingsminuten der Uhr minus Dauer des Gyms. Zählt der Ring weniger Minuten, als das Gym dauerte, schluckt der Abzug den Lauf (Ring 70, Gym 60, Lauf 40 ergibt 10 statt mindestens 40). StrideAge rechnet genauso. Vorschlag: nie weniger als die Laufminuten des Tages, an beiden Stellen zugleich; Rechnung, also erst sein Ja.
- Kreatin (v359): Vorschlag offen: Zeiträume als schmale Leiste unter den Kurven von Gewicht und Übungen (drei Varianten zeigen).
- Ende Januar: Wie oft kürzt er die Wochen des Trainingsplans? (`PLAN-TRAINING.md`, „Offen“)
- Nicht wieder vorschlagen (seine Wahl 22.12.): Vitalwerte, „mäßig erholt“, Farben der Schlafphasen und Seite eines Laufs anders. Design-Check Runde 3 nur auf sein Wort (Liste im Gedächtnis, `projects/track/spaeter.md`).

## Offene Probleme
- Hat höchstens ein Tag 45 Minuten, kann die Woche vor oder nach einem Rennen leer bleiben; der Plan sagt es.
- Bewusst so: Ein zweiter echter Lauf am selben Tag mit ähnlicher Strecke kommt nicht an. Eine offene „i“-Erklärung schließt sich beim Wechsel des Zeitraums. Anteile des Körpergewichts je Übung (`ka=`) sind Schätzwerte.
- Technik, beim nächsten passenden Umbau: CSS in fünf Schichten zusammenlegen; Branch-Schutz für `main`.

## Am iPhone noch zu prüfen (Rückmeldung steht aus)
Was er davon zeigt oder sagt, hier streichen. Ältere Punkte (v284 bis v353) liegen im Archiv: Er benutzt diese Teile seit Tagen, ohne etwas zu melden.
1. **Heute (v359):** Bild vom 31.12.: „sieht alles gut aus“, keine Streifen im Verlauf zu sehen, Aufbau stimmt. Offen: Ruckelt es beim Scrollen? Ein Bild gescrollt.
2. **Schlaf, Erholung:** Werte der Nacht in einem Kasten, Tipp auf einen Wert öffnet das Blatt; ist „Tief“ noch zu sehen? Ein Bildschirmfoto.
3. **StrideAge:** Am Sonntag nach 12 Uhr eine neue Zahl? Läuft die Linie in die Zukunft?
4. **Belastung:** Wirkt die Zahl nach Gym, Lauf und Ruhetag richtig? Zählt Radfahren ohne Start an der Uhr im grünen Ring mit?
5. **Gym:** Kreatin einmal an und wieder aus (hinterlässt nichts), Datum am Rad ändern: bleibt das Feld offen? Jahr mit einem Strich je Tag. Stimmen „Frühere Wochen“ mit seinen Trainings überein?
6. **Stress:** An zwei Tagen je ein Bild von der Vergleichs-App und von Stride. zur selben Zeit.
7. **App 4.6:** Neues Symbol da, Wechsel auf das helle geht (Einstellungen → Darstellung)? Karte eines Laufs mit Strecke? Gewicht eintragen und löschen: verschwindet es auch in Health?

## Am Mac zu bauen (gesammelt; die nächste Sitzung auf seinem Mac baut und prüft alles in einem Zug)
Apps baut nur sein Mac (sein Wort 18.12.). Jede Sitzung ohne Mac trägt hier ein, was sie unter `ios/` geändert hat und was nach dem Bau zu prüfen ist; nach dem Bau (`IPHONE.md`, „Bau am Mac“) den Punkt löschen.
- **Geschrieben, liegt auf dem Zweig von v359:** Pulserholung (`erholPuls`, neue Leseart, Feld `pe`). Danach prüfen: iOS fragt nach „Pulserholung“; Training → Fortschritt zeigt sie nach zwei Trainings; Zahl wie in Health („Cardio-Erholung“).
- **Noch nicht geschrieben, aus dem System-Audit (`AUDIT-V357.md`, „Nur mit neuer iPhone-App“):** alle Trainings aus Health lesen (heute nur Laufen und Kraft) samt Apples Anstrengungswert; Version der Uhr mitschicken; Schlafdauer und Phasen aus derselben Quelle; Gelöschtes übernehmen; Schlaf über 18 Uhr nicht zerschneiden.
- **Noch nicht geschrieben, aus dem Audit der Nacht (`AUDIT-NACHT.md`):** Minuten je Pulsstufe wie die Seite zählen, nur wach (T1b-6); doppelte Schritte von Uhr und iPhone prüfen (T1b-7); abgelegte Dateien in `Hochladen.swift` löschen (T5-4); `track-plan` nicht mehr holen (T5-6).
- Kleines dazu: Läufe über 3 Stunden ganz holen; toter Konten-Code in `Schnell.swift`; `Gym.swift` und `Uhr.swift` sind fast doppelt.
- Beim nächsten Mal am Mac nachsehen: Heißt der Ordner in „Dateien“ jetzt „Auf meinem iPhone › Stride.“? Dann in `index.html` nachziehen.
