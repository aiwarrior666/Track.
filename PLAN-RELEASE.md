# Plan Release: Track. wird die öffentliche App

Für die Arbeit über mehrere Sitzungen. Jede Sitzung an diesem Thema liest diese Datei zuerst und hält sie aktuell. Befragung vom 16.12.2026 (drei Runden).

## Ziel
Track. ist Bereich für Bereich so gut, dass Fremde von ihrer bisherigen App wechseln (Gym: Alpha Progression, Hevy), ohne Hilfe starten und bleiben. Veröffentlicht wird erst, wenn alles steht, dann direkt als richtige App im App Store, kostenlos.

## Entscheidungen
- 16.12.: Die native Fitness-App ist eingestellt, ihr Repo gelöscht (sein Wort: „verbuggt und hässlich, Track. ist viel besser“). Gebaut wird an Track. weiter, Stück für Stück.
- 16.12.: Eine App, ein Code. Fremde sehen Heute, Training (Gym, Cardio) und Gesundheit (Gewicht, Schlaf, Erholung, Alter); Finanzen und Planer bleiben nur bei ihm.
- 16.12.: Kein Link vorab. Die heutige iPhone-App (Inhalt `index.html`, Swift für Widgets, Health, Watch) geht in den App Store; kein Neubau in Swift.
- 16.12.: Kein fester Endpunkt. Erst alles perfektionieren, jedes für sich: Gym, dann Cardio, dann Gesundheit (Alter, Schlaf, Erholung).
- 16.12.: Für Fortgeschrittene und Einsteiger, also mit Plan-Generator für Gym und Laufen. Maßstab sind die teuren Apps (Gym: Alpha Progression, RP Hypertrophy, Fitbod; Laufen: Runna): Funktionen besser nachbauen, im eigenen einfachen Design, kostenlos. Er schickt Beispiele.
- 16.12.: Erst Deutsch und kg; Englisch und lb als eigenes Paket vor dem App Store.
- 16.12.: Körpergewicht bei Übungen mit dem eigenen Körper: Schalter ja/nein je Übung (v302), bei „ja“ immer der gleitende Schnitt (7 Tage, Wert des Trainingstags, Lücke: letzter davor, sonst erster danach), rückwirkend; nicht mehr fest 90 kg. Der Katalog bringt still einen Anteil mit (Klimmzüge 100 %, Liegestütze rund 65 %).
- 16.12.: Alle Gym-Rechnungen von Hand nachrechnen, vom Satz bis zum Jahr; ein frischer Prüfer rechnet gegen. Keine Rechenfehler.
- 16.12.: Gym-Plan ohne Reihenfolge (seine Wahl A): Haken an jeder trainierten Einheit, bis alle einmal dran waren, dann alle leer. Kein Ring „dran“, kein Knopf „… starten“; ein Tipp auf die Zeile startet. Überspringen gibt es seit v324 wieder, im Blatt der Einheit (`BEREICHE.md`, Gym).
- 16.12.: Katalog „muss premium sein“: 534 geprüfte Übungen, jede mit „Setup“ und „Ausführung“ in zwei bis vier Punkten, Figur mit den Muskeln statt Foto (Wahl A); eigene Zeichnungen für die wichtigsten 50 später; keine Videos. Fotos, Videos und Texte fremder Apps werden nicht übernommen.
- 16.12.: Reihenfolge im Gym: Rechnungen; Plan ohne Reihenfolge; leerer Start und „Alle Daten löschen“ (seine drei Pläne gehen nicht mehr an neue Geräte); Katalog mit „Übung wählen“ und Blatt der Übung; Austauschen mit Ausstattung; Basis des Generators (der alte aus v283 als Start); danach Import (Hevy, Strong), Notiz je Übung, Aufwärmsatz, Übungen auf Zeit.
- 16.12.: Nachtsessions: alles bleibt auf dem Zweig, nichts geht auf sein iPhone; beim Aussehen wird die Empfehlung gebaut, morgens liegen drei Varianten als Bilder und eine Vorschau zum Antippen bereit; er entscheidet Stück für Stück.

- 21.12.: **Name für die Veröffentlichung: „Stride.“** (Arbeitsname, sein Wort: „ich benutze Stride, bis viele Nutzer, dann lasse ich prüfen“). Register geprüft (USPTO, TMview für EU, Deutschland, WIPO): Risiko vor allem EU-Marke „Stride“ von Prenetics (Medizinprodukte, Gesundheitsdienste), USA „FIRST STRIDE“ (Lauf-App) und „STRIDE“ von Stride Health; Atlassian und intoDNA stören nicht. Spätestens vor der ersten Ausgabe für Werbung, Logo-Druck oder Webseite vom Markenanwalt prüfen lassen. Geprüft und verworfen: Modus (EU „Modus“ für Trainings-Software, Friskis&Svettis), Nisus (EU/USA Smartwatches), Tonus, Aevum, Aveum, Pace, Strive, Vigor, Conatus; frei war nur das Kunstwort Orvo.
- 21.12.: **Signatur-Verlauf** Blau `#3B82F6` → Indigo `#6366F1` → Violett `#8B5CF6` (DESIGN.md oben). Schriftzug „Stride.“ in Outfit 700, Punkt im Verlauf (klein `#6366F1`).
- 22.12.: **Logo: seine Wahl H4** („ich finde h4 echt gut“; der Weg dorthin über das weiße S, S-Kurve, zwei Striche: `WUENSCHE.md`). Zwei gleiche Formen, um einen Schritt versetzt und 12° nach vorn geneigt, zusammen ein S; oben Weiß, unten helles Grau, Grund einfarbig `#0B0B0D`, keine Farbe, kein Schein, kein Punkt. Warum: Bevel, Whoop, Oura, Hevy tragen ein fast farbloses Zeichen; schräge Balken auf Violett sind Athlytic. Bauplan: `tests/symbol.js` (erzeugt alle Größen samt iPhone-App). Auf hellem Grund (wählbar in den Einstellungen, iPhone-App ab 4.6): oben `#17171C` → `#2B2B33`, unten `#8A8A96` → `#B4B4BE`, Grund `#F6F6F8`. Auf ähnliche Marken nicht geprüft: vor der Veröffentlichung mit dem Namen prüfen lassen.
- 21.12.: Nur noch dunkel (CLAUDE.md, DESIGN.md).
- 21.12.: **Richtung und Wachstum (sein Plan):** kostenlos, schöner als Bevel und mehr Funktionen; die Daten liegen auf dem Gerät, darum kostet ein Nutzer mehr fast nichts (nur das Entwicklerkonto). Erst Reichweite ohne Werbung: Reddit (r/AppleWatch, r/whoop, r/Bevel u. a.), Instagram, TikTok, Webseite, alles auf Deutsch und Englisch, regelmäßig posten. Wenn das trägt: Werbung schalten, einzelne Funktionen im Abo oder als Einmalkauf. Claudes Einschätzung dazu: Größte Hürde ist, gefunden zu werden, nicht die App; „besser“ muss in 30 Sekunden auf Store-Bildern und beim ersten Öffnen sichtbar sein; der erste Tag braucht sofort Werte (Health-Verlauf der letzten Wochen einlesen); stärkste Lücke gegen Bevel ist die KI, die die eigenen Daten kennt (heute der Server, für Fremde wäre ein eigener Dienst mit Konten nötig). Rat zum Bezahlen: vorher festlegen, was für immer kostenlos bleibt; bezahlt wird nur Neues (etwa die KI mit Server), nie etwas, das schon kostenlos war. Werbung erst, wenn Nutzer nachweislich bleiben (Zahlen aus App Store Connect, kein eigenes Tracking). Erster Prüfstein: 10 bis 20 Tester über TestFlight.

## Offen
- [ ] Name „Stride“ im App Store (Suche 22.12.): Es gibt schon mehrere, darunter „Stride AI: Weight Loss Tracker“ (Gesundheit), „STRIDE Fitness“, „Stride: Mileage & Tax Tracker“ (Stride Health), „Stride“ mit Läufer. App-Namen müssen im Store eindeutig sein, „Stride.“ allein ist vermutlich vergeben: vor der Veröffentlichung in App Store Connect prüfen, sonst mit Zusatz.
- [ ] Apple-Prüfung: Geht die Bauart durch (Web-Inhalt in einer Swift-Hülle, neue Fassungen von selbst von Pages)? Vor dem Einreichen klären.
- [ ] Farben der Schlafphasen (seine Frage 22.12. „würde das gehen wegen Apple-Ähnlichkeit?“; er lässt sie, wie sie sind): 4.1 und 5.2.5 nennen keine Farben, es geht um den Gesamteindruck (Aktivitätsringe ausdrücklich). Kein Hindernis gefunden; vor dem Einreichen Diagramm samt Farben und Namen einmal neben Apple Health legen.
- [ ] Aussehen wie Apple (seine Frage 18.12. zur Lauf-Seite im Stil von Fitness): Vor dem Einreichen prüfen gegen App-Store-Richtlinie 5.2.5 (keine App, die einer Apple-App zum Verwechseln ähnlich sieht) und 4.1 (Nachahmung). Aufbau (Raster, Tabelle, Kurven, Karte) ist üblich und erlaubt; zum Verwechseln wären feste Fitness-Farben je Wert zusammen mit Läufer-Symbol, Wörtern und Reihenfolge wie dort. Für die öffentliche Fassung eigene Farben und Track.-Schrift (wie Variante C), keine Apple-Symbole oder Ringe, „Apple“ nie im Namen oder in der Werbung. Bei der Karte (MapKit-Bild) prüfen, ob Apple-Karten-Logo und Hinweis „Rechtliches“ dazu müssen.
- [ ] Entwicklerkonto bei Apple (99 € im Jahr): sein Knopf, erst wenn alles steht.
- [ ] Vorbilder für den Generator: wartet auf seine Beispiele.
- [ ] Plan fürs Posten (sein Wort 21.12.: „dafür machen wir noch Plan und setzen mit passender KI um, sollte 27 ja noch besser gehen“): feste Zeiten (Vorschlag zwei Posts je Woche), KI für Ideen, Texte, Schnitt, Untertitel, DE/EN, Zeitplan; echt bleiben Bildschirmaufnahmen der App und seine eigene Stimme. Vorher prüfen: Kennzeichnung von KI-Inhalten bei TikTok und Instagram, Regeln der Subreddits zu Eigenwerbung und KI-Texten.
- [ ] Englisch: Die Oberfläche ist nur Deutsch (Texte fest in `index.html`); vor Reichweite auf Englisch braucht es Englisch und lb (Paket vom 16.12.). Dazu Webseite DE/EN mit Datenschutzerklärung (Pflicht für den App Store) und Store-Texte und -Bilder in beiden Sprachen.
- [ ] Stillstand, „Nach Pause leichter“ und leichte Woche (aus v283): sein Wort war „später“; siehe Scheibe G0.

## Scheiben
Gym (Nachtsession 16./17.12.):
- [x] G0 Grundlage: Das Paket aus v283 (Commit `f10db2f`, entfernt in `3c47c69`) liegt wieder auf dem Stand v302. Fertig, wenn `node tests/alle.js` „Alle Tests stimmen“ meldet.
- [x] G1 Rechnungen: jede Gym-Rechnung von Hand nachgerechnet, Körpergewicht auf den Schnitt, Empfehlung bei großen Schritten. Fertig, wenn die Prüfungen mit Handwerten stimmen und der frische Prüfer keinen Fund offen lässt.
- [x] G2 Plan ohne Reihenfolge. Fertig, wenn Tests und der Weg „1 und 3 trainiert, 2 bleibt offen“ stimmen.
- [x] G3 Leerer Start, „Alle Daten löschen“, seine Pläne nicht mehr im Start. Fertig, wenn ein neues Gerät leer beginnt und sein Gerät unverändert bleibt.
- [x] G4 Katalog premium: Texte „Setup“ und „Ausführung“ für alle Übungen, Figur mit Muskeln, Blatt der Übung. Fertig, wenn jede Übung Text hat, ein zweiter Helfer die Texte geprüft hat und die Reihe `katalog` stimmt.
- [x] G5 Austauschen mit Ausstattung. Fertig, wenn die Reihe `tausch` stimmt.
- [x] G6 Basis des Generators. Fertig, wenn die Reihe `generator` stimmt.
- [x] G7 Abschluss der Nacht: alle Tests, Grenztage, Bilder A/B/C, Vorschau, Bericht in `PROGRESS.md`; dritter Prüfer (frisch, nur Diff und Prüfliste) mit 9 Funden und vierter Prüfer zu deren Korrekturen mit 6 Funden, alle nachgeprüft und behoben oder als Entscheidung notiert.

Danach, je eine Sitzung:
- [ ] Import aus Hevy und Strong; Notiz je Übung; Aufwärmsatz; Übungen auf Zeit.
- [ ] Generator an seinen Beispielen messen und ausbauen.
- [ ] Cardio mit Lauf-Generator; Gesundheit; Englisch und lb; App Store.

## Für das Abschluss-Audit
- (sofort eintragen: Zweifel, Messungen, ungeprüfte Annahmen)
- Nacht 16./17.12., ungeprüfte Annahmen: Anteile des Körpergewichts je Übung (`ka=`; Liegestütze 65 % nach Ebben 2011, Beine aus Segmentmassen geschätzt); 75 kg ohne Wiegung (`BW_OHNE`); Schwelle großer Schritt `GROSS = 2` und Deckel „acht über dem oberen Ende, wenigstens 3 Wdh“.
- Regeln, die ein Urteil sind: Rekord und Pokal brauchen beide Vergleiche (eigenes Gewicht des Tages und gleiches Gewicht); Stillstand rechnet alle Einheiten mit dem Körpergewicht der letzten; Kraft, Tempo und Kurve mit dem des Tages.
- Nicht über die Oberfläche prüfbar und darum nur gelesen: Schutz in `exKurve` gegen Rauschen der Waage; Körpergewicht vom Tag des laufenden Trainings über Mitternacht (`bwT`).
- Offen (sein Wort nötig, Liste in `ARCHIV.md`, „`PROGRESS.md` vor dem Aufräumen“): vierter Satz als Dropsatz (`kDi`), Schnitt aller Sätze (`einWert`), Gleichstand im Stillstand, sehr kleine Gewichte (Verdopplung), Pokal gegen höchstes angezeigtes 1RM.
- G7, neue Regeln, die ein Urteil sind: Pause und leichte Woche, wenn das Zusatzgewicht nicht reicht (Wdh zwischen „ohne Zusatzgewicht“ und „Gewicht reicht genau“, geradlinig nach Anteil); eine volle Runde von damals bleibt voll, auch wenn später eine Einheit dazukommt.
- Texte der Anleitung: von Helfern geschrieben und von zwei weiteren gegengelesen, nicht von einem Menschen mit Trainerschein. Die Figur ist eine Skizze, keine Anatomie: 18 Muskelgruppen des Katalogs, keine Unterteilung (z. B. oberer und unterer Brustmuskel).
- `tests/start-gym.json` enthält seine drei Pläne (wie zuvor der Block `start-gym`, für den er Ja gesagt hatte); ihn fragen, ob das im öffentlichen Repo so bleiben darf.
- Messung: `index.html` wuchs durch die Texte um rund 160 KB auf 1,5 MB; Ladezeit am iPhone nicht gemessen.

## Nicht Teil der Aufgabe
- Ernährung, Freunde, Coach, eigene Watch-App, Videos je Übung, RPE.
