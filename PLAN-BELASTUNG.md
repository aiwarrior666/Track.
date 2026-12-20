# Plan: Schlaf, Erholung, Belastung und Stress (Auftrag 19.12. nachmittags)

Sein Wort 19.12.: Schlaf-Seite mit Schlafscore, Herzfrequenzabfall, Schlafbilanz, Schlafbedarf, Empfehlung; dann „Erholung so wie Schlaf, nur die passenden Werte, Bevel als Vorbild“, „auf Heute Belastung mit schlauem System und den Werten wie von Bevel in unserem Design, alles Nötige dazufügen“, „Stressmonitor möglichst live wie bei Bevel, eigenes Design“, „genau berechnen, wie es am meisten Sinn macht“. Aussehen: je drei Varianten mit „Heute“ daneben, seine Wahl abwarten.

## Was Bevel tut (Hilfeseiten, keine Formeln veröffentlicht)
- Erholung: Schlafscore, Ruhepuls, HRV (RMSSD), Atemfrequenz, SpO₂, Handgelenk-Temperatur gegen die eigene Basis, 1–100 %.
- Schlafscore: Dauer gegen Bedarf, Tief, REM, Herzfrequenzabfall, Effizienz, Unterbrechungen; Fehlendes fällt heraus. Bedarf: Ziel + Schuld der letzten 7 Tage, verteilt auf 4 Tage.
- Belastung: aktiv (Trainings) und passiv (Puls und Bewegung über den Tag), Zeit in eigenen Pulszonen, abnehmender Zuwachs. Zielbelastung aus der Erholung.
- Stress: 0–100 tagsüber aus Puls und HRV, Bewegung herausgefiltert.

## Rechnung in Track. (alles im Script, die iPhone-App liefert nur Rohwerte)
- **Schlaf** (gebaut, Abschnitt „Gesundheit: Schlafscore“): Bedarf = eigener Median 7–9 Std; Bilanz 7 Tage; Bedarf heute = Bedarf + ¼ der Schuld (höchstens 1 Std); Schlafenszeit aus Aufwachen derselben Tagesart und Effizienz. Score aus sieben Teilen (Bevels sechs + Rhythmus). Größte Baustelle = meiste verlorene Punkte im Schnitt von 7 Tagen, mit einem Satz, was hilft.
- **Belastung 0–100 %**: TRIMP nach Banister aus der Zeit je Puls (x = Pulsreserve-Anteil, nur ab 0,3; Faktor 1,92 Mann, 1,67 Frau aus Einstellungen → Gesundheit); Pulsmax 208 − 0,7 × Alter (Tanaka) oder der höchste gemessene Wert der letzten 90 Tage, wenn höher; Ruhepuls = Ruhepuls des Tages. Krafttraining zusätzlich: harte Sätze × 2 (die Uhr unterschätzt Kraft). Belastung = 100 × (1 − e^(−TRIMP/110)): 60 min locker ≈ 55 %, 60 min hart ≈ 78 %, Alltag ≈ 20–30 %.
- **Ziel**: Schnitt der Belastung der letzten 28 Tage × Faktor aus der Erholung (sehr gut 1,2 · gut 1,05 · mäßig 0,85 · wenig 0,6). „Belastungsleistung“ = heute gegen Ziel in %.
- **Belastungsverhältnis** (eigener Zusatz): Schnitt 7 Tage gegen 28 Tage (akut zu chronisch); 0,8–1,3 gut, über 1,5 Gefahr.
- **Stress 0–100**: nur Messungen in Ruhe (keine dichte Messreihe = kein Training, kein bekanntes Training aus Track., Puls unter 50 % der Reserve). x = (Puls − Ruhepuls der Nacht) ÷ (Pulsmax − Ruhepuls); Stress = (x − 0,05) ÷ 0,30, begrenzt 0–100; liegt eine HRV-Messung in der Viertelstunde und ist sie tiefer als der eigene Tagesschnitt, steigt der Wert. Stufen: ruhig bis 25, normal bis 50, erhöht bis 75, hoch.
- **Live** ohne neue Installation: Die Nachricht `nacht` liefert Pulsmessungen jeder Spanne bis 16 Std; Track. fragt sie für heute (Kennung `stress` statt eines Tags). Seit v311 nur noch das Neue, alle 20 s, mit Anstoß der iPhone-App 4.3: Abschnitt „Live“ unten.

## Daten (iPhone-App 4.2, nur am Mac zu bauen)
- je Kalendertag in `T.kp`: `ht` Tagespuls (Median der Viertelstunden 9–21 Uhr), `hh` Minuten je 5er-Pulsstufe ab 40 (Zeit bis zur nächsten Messung, höchstens 10 min), `ka` aktive kcal, `kb` Ruhe-kcal. Schritte `sc` und Trainingsminuten `ex` gibt es schon.
- Bis zum Bau: Herzfrequenzabfall, Belastung früherer Tage und Energie fehlen; heute rechnet Track. Belastung und Stress live aus der Antwort von `nacht`.

## Scheiben
1. Schlaf (gebaut bis auf Empfehlung) · Tafel 1: Empfehlung A, B, C.
2. Erholung wie Schlaf ohne Doppeltes: große Zahl oben, Kacheln Erholung, HRV, Ruhepuls, Atemfrequenz, SpO₂, Temperatur · Tafel 2.
3. Belastung: Rechnung, Kachel auf Heute, Seite mit Kacheln (Belastung, Trainingsdauer, Tagespuls, Energie, Schritte, Leistung gegen Ziel, Verhältnis) · Tafel 3. Ort: Gesundheit → Reiter „Belastung“ (Annahme, wie Bevel; seine Bestätigung offen).
4. Stressmonitor live auf der Seite Belastung · Tafel 4.
5. Linien mit Schein und Fläche überall, Kraft-Blatt mit Zeitraum · Tafeln 5 und 6.
6. Swift 4.2 (`ht`, `hh`, `ka`, `kb`), Server, Tests, Fortschritt.

## Stand
- 19.12. abends: alles gebaut nach seiner Wahl (1B, 2B, 3B → Stress neu, 4A, 5A, 6A, 7B mit Vitalwerten wie Werte der Nacht, 8A); Stress mit drei Stufen wie Bevel, Tag samt Nacht (zweites Stück `stress2` nach 16 Uhr), Tag gespeichert in `sz`/`sm`; Abfrage erst nach „bereit“. Neue Testreihe `tests/schlaf.js` (am Stand v306 rot). Server: `track-heute` → `koerper.schlaf`, `belastung`, `stress`; `track-koerper` acht Spalten hinten. Swift für 4.2 geschrieben, nicht übersetzt. Abweichung vom Plan: Stress ohne Filter nach Dichte der Messungen (die Series 12 misst dicht), Skala (x − 0,03) ÷ 0,45 nach seinem Bevel-Wert.

## Scheibe 7: auf Goldstandard nachgeschärft (sein Wort 19.12. abends: „wissenschaftlich auf Goldstandard und neuestem Stand, mindestens so gut wie Whoop und Bevel“; gebaut in v310)
Jede Stelle gegen die Quellen geprüft; geändert nur, was die Quellen tragen. Geprüft von `tests/schlaf.js` (Handrechnungen, am Stand v309 rot, je ein Gegenfall).

**Gebaut**
- **Stress zählt nur Ruhe.** Wach fällt eine Viertelstunde heraus, wenn sie bewegt war (über 100 Schritte, mindestens jede fünfte Pulsmessung über 45 % der Pulsreserve oder ein Training aus Track. lief) oder in die Erholung danach fällt (30 min; 60 min, wenn die Belastung mindestens zwei Viertelstunden dauerte). Grund: sein Bild vom 19.12. (81 „hoch“ mitten im Krafttraining; dort bleibt der Puls zwischen den Sätzen unter der Schwelle). Quellen: Firstbeat trennt Bewegung und Erholung nach Training als eigene Zustände vom Stress; Stanley, Peake, Buchheit 2013 (Puls und HRV nach Belastung).
- Randfälle (Gegenprüfer): das laufende Training zählt höchstens 12 Std (ein vergessenes leert den Tag nicht), Zeiten des Vortags zählen mit (Training über Mitternacht), die Karte sagt „live“ nur für einen Wert aus der jüngsten oder der Viertelstunde davor, sonst „zuletzt HH:MM“; HRV je Viertelstunde RMSSD, sonst SDNN.
- **Zeiten der Einheit gespeichert:** „Training beenden“ schreibt `K.meta[Tag].zt = [[Beginn, Ende], …]` (ms, höchstens 4); das laufende Training zählt ab Beginn. Läufe erkennt die Rechnung am Puls.
- **HRV am Tag als RMSSD**, wo die Uhr sie liefert (`hz` der Antwort `nacht`, gegen `nz` der Nacht); sonst SDNN gegen SDNN wie bisher. RMSSD ist das Maß für den Vagus bei kurzen Messungen (Task Force 1996; Shaffer und Ginsberg 2017). Keine neue Installation nötig: Die iPhone-App liefert `hz` schon.
- **Schlafbedarf als Schnitt der Woche** (Münchner Chronotyp-Fragebogen, Roenneberg: (5 × Werktag + 2 × freier Tag) ÷ 7, je Art der Median, ab je 3 Nächten, sonst der Median aller; 7–9 Std nach Watson 2015 und Hirshkowitz 2015). Vorher der Median aller Nächte: Wer werktags zu kurz schläft und am Wochenende nachholt, bekam nur den zu kurzen Werktag.
- **Rhythmus:** Anker nach der MESA-Studie (Huang, Mariani, Redline 2020: Streuung des Einschlafens bis 30 min kleinstes Risiko, über 90 min HR 2,11): volle Punkte bis ±24 min, null ab ±72 (vorher 15 und 75 ohne Quelle).
- **Belastungsverhältnis ehrlich:** unter 0,8 heißt „weniger als gewohnt“ statt „Form baut ab“ (eine leichte Woche baut keine Form ab, Mujika und Padilla 2000); im Code steht, dass die Zahl Verletzungen nicht belegt vorhersagt (Impellizzeri 2021, Lolli 2019). Gekoppelt gerechnet wie bei Gabbett, weil seine Grenzen dafür gelten.
- **Lesbarkeit:** „mäßig erholt“ im hellen Modus wieder dunkel genug (seit v307 verloren).

**Geprüft und bewusst gelassen**
- Erholung: ln HRV der Nacht gegen den eigenen Bereich plus 7-Tage-Trend ist der Stand der Forschung (Plews 2013, Buchheit 2014). Temperatur und SpO₂ bleiben draußen (am Handgelenk zu unruhig für eine Punktzahl; sie stehen bei den Vitalwerten mit eigenem Bereich). Der Schlaf-Teil der Erholung rechnet weiter mit dem eigenen Median.
- Schlafschuld: Bedarf + ein Viertel der Schuld passt zu Kitamura 2016 (eine Stunde Schuld braucht rund vier Tage). Kein Zuschlag für Training: Sportler brauchen mehr (Walsh 2021), aber keine Quelle sagt, wie viele Minuten je Belastung; eine erfundene Zahl wäre nicht besser als keine.
- Kein Sleep Regularity Index: Er braucht Schlaf und Wach rund um die Uhr; aus einem Schlaffenster je Nacht sagt er dasselbe wie ±Minuten, und die Punktzahl für Regelmäßigkeit hat er am 10.12. durch Minuten ersetzt.
- Effizienz und Wach: Die oberen Anker (85 %, 20 min) sind die Grenzen der National Sleep Foundation (Ohayon 2017); die unteren ließen sich nicht belegen und bleiben.
- Verhältnis entkoppelt: dieselbe Aussage mit anderen Zahlen (1,3 gekoppelt = 1,44 entkoppelt), deshalb nicht umgestellt.

**Grenzen, ehrlich**
- Den wahren Schlafbedarf zeigt nur eine Phase ohne Wecker (Kitamura: im Schnitt rund 1 Std über dem Gewohnten). Wer dauernd zu kurz schläft, liegt an der Untergrenze von 7 Std. Seit 20.12. (seine Wahl 2A) selbst festlegbar: Zeile „Dein Bedarf“ im Blatt Schlafbedarf (`E.slb`).
- Die Apple Watch misst die HRV am Tag nur einige Male; Whoop misst rund um die Uhr. Bevel nutzt dieselben Daten wie Track.
- Zeiten früherer Einheiten (vor v310) gibt es nicht; betrifft nur den Stress des jeweiligen Tages, der schon gespeichert ist.

## Live (v311, iPhone-App 4.3)
Sein Wort 19.12. nachts: „Lösung, damit ich JEDEN HRV- und Pulswert bzw. ALLE Daten bekomme, möglichst live, für Stress usw., wie bei Bevel oder besser“. Geprüft von `tests/schlaf.js`, Abschnitt 10 (am Stand v310 rot).

**Gebaut**
- **Alle Messungen, nur das Neue nachgeladen** (`stHolen`, `stAntwort`, `stMischen`): Der erste Abruf des Tages holt alles ab Mitternacht (Kennung `stress`, nach 16 Uhr dazu `stress2`), wie bisher jede Pulsmessung (bis 12 000 je Stück), HRV als SDNN (`hv`) und RMSSD (`hz`), Schritte (`st`). Danach fragt Track. nur die Spanne ab der jüngsten Pulsmessung − 15 min bis jetzt (Kennung `stressN`) und mischt sie ein: gleicher Zeitstempel = dieselbe Messung (der neue Wert gilt), nach Zeit sortiert; die 15 Minuten fangen Messungen ab, die die Uhr verspätet überträgt. Eine leere Antwort ändert nichts und zeichnet nichts neu. Voll wie bisher alle 10 Minuten (dann fällt auch weg, was in Health gelöscht wurde), beim Tageswechsel und wenn die Spanne über 16 Std wäre. Eine Antwort, die nach Mitternacht zu einer Anfrage vom Vortag kommt, wird verworfen (bis v310 stand sie als Stress des neuen Tags da).
- **Takt:** alle 20 s, solange Heute, Belastung oder das Blatt Stress zu sehen ist (vorher jede Minute der ganze Tag); beim Zurückkommen in die App und bei jedem Wechsel der Seite oder des Blatts sofort, höchstens alle 5 s. Immer nur eine Anfrage; ohne Antwort nach 30 s gilt sie als verloren.
- **Anstoß von der iPhone-App (ab 4.3):** Beobachter in Health (`HKObserverQuery`) für Puls, HRV (SDNN, RMSSD wo es die Art gibt) und Schritte; kommt eine neue Messung am iPhone an und ist die App zu sehen, ruft sie `TrackHuelle.puls()`, höchstens einmal alle 5 s. Die Seite lädt dann sofort nach, auf jeder Seite (Heute stimmt schon beim Hinwechseln); ein Anstoß während einer laufenden Anfrage oder innerhalb der 5 s kommt danach dran. Mit 4.2 bleibt es beim Takt.
- Rechnung (`stViertel`), Aussehen und Texte unverändert; die Belastung von heute rechnet weiter aus allen Pulsmessungen des Tages. Gespeichert wird weiter nur der Tag in Zahlen (`sz`, `sm`); die Einzelmessungen bleiben im Speicher der Seite (Health hält sie).
- Bewusst ohne Lieferung im Hintergrund für diese vier Arten: Die Seite rechnet nur, solange sie zu sehen ist, und holt beim Öffnen ohnehin alles; ein Wecken der App bei jeder Pulsmessung der Uhr kostete nur Akku.

**Grenzen, ehrlich**
- Wann die Uhr misst und wann sie überträgt, bestimmt watchOS, keine App auf dem iPhone. Puls: je nach Modell und Lage alle paar Sekunden bis alle paar Minuten (in Ruhe seltener, bei Bewegung öfter, im Training durchgehend). HRV: nur einige Male am Tag im Hintergrund, mehr bei einer Atemübung in der App „Achtsamkeit“ (jede Sitzung ist eine HRV-Messung). Die Übertragung zum iPhone kommt in Schüben, oft erst, wenn das iPhone entsperrt ist; „live“ heißt also: sobald die Messung am iPhone ist, steht sie binnen Sekunden in Track.
- Bevel liest dieselben Daten aus Health wie Track.; mehr, als Health hat, bekommt keine App auf dem iPhone.

**v312, nach Bevels eigener Hilfe (help.bevel.health: „Stress & Energy Common Questions“, „Key Bevel Terms“, „Understanding Exercise Stress“; keine Formel, aber Eingaben und Basis)**
- Bevel: Stress aus Puls und HRV „with activity context“, HRV am Tag als RMSSD, gemessen gegen 60-Tage-Schnitte von Ruhe-HRV und Ruhepuls (dieselben wie für die Erholung), in erkannten Trainings angehalten, danach rund 12 Minuten Pause; Daten ab zwei Nächten. Bevel schreibt selbst: Hausarbeit kann als Stress erscheinen.
- Track. seit v312 ebenso gegen die eigene Basis: Median von Ruhepuls und HRV der Nächte der letzten 60 Tage (`stBasis`, ab 7 Nächten; vorher nur die letzte Nacht, nach einer schlechten Nacht zeigte das zu wenig Stress). Darüber hinaus: Schritte und erhöhter Puls filtern auch Bewegung ohne Training, die Pause nach Belastung ist 30 bis 60 statt 12 Minuten, Krafttraining aus Track. zählt mit seinen Uhrzeiten.
- **Wirklich jede Messung (v312):** Die iPhone-App liefert je Anfrage höchstens 12 000 Pulsmessungen (je 3000 der anderen Reihen), die frühesten zuerst. An Tagen mit langem Training (die Uhr misst dann jede Sekunde) fehlte dadurch der Rest des Stücks. Track. fragt jetzt den Rest nach, bis nichts mehr abgeschnitten ist.

**Vergleich mit Bevel aus Drittquellen (nachgelesen 20.12. nachts: Beschreibung im App Store, the5krunner 3.12.2026, Erklärstück von Fitcoin)**
- Daten: Bevel hat keine eigene Messung, es liest Puls und HRV aus Apple Health, Bewegung aus den Daten der Uhr. Track. liest dieselben Reihen vollständig (jede Pulsmessung, jede HRV-Messung als SDNN und RMSSD, Schritte). Mehr, als Health hat, bekommt keine der beiden Apps.
- Dichte: Seine Series 12 misst den Puls den ganzen Tag alle 5 Sekunden und die HRV bis zu alle 5 Minuten (ältere Uhren: Puls alle paar Minuten, HRV rund alle 15 Minuten in Ruhe). Die Uhr liefert also schon durchgehend; eine eigene App auf der Uhr brächte bei ihm keine dichteren Daten.
- Aktualität: Bevel zeigt den Stand beim Öffnen und hält Widgets im Hintergrund nach. Track. lädt beim Öffnen alles und danach alle 20 s das Neue, mit 4.3 auf den Anstoß von Health hin binnen Sekunden. Ein Stress-Widget hat Track. nicht (wäre ein eigener Bau: die Rechnung müsste zusätzlich in Swift laufen).
- Rechnung: Bevel misst gegen eine eigene 60-Tage-Basis und filtert Bewegung; die Zeit nach einem Training kann dort als Stress durchschlagen. Track. misst gegen den Ruhepuls und die HRV der letzten Nacht (eigene Basis, jeden Tag neu) und lässt Bewegung, Training und die Erholung danach aus (v310).
- Geprüft: die Seite durch `tests/schlaf.js` (Abschnitt 10). Der Swift-Teil ist hier nicht baubar (kein Mac verbunden; Apps baut nur sein Mac): beide geänderten Dateien laufen fehlerfrei durch den Swift-Parser 6.0.3 (Linux), und das neue Stück (Beobachter, Drossel, `rufe("puls")`) besteht die Typprüfung gegen nachgebildete Signaturen von HealthKit. Das ersetzt den Bau und die Probe am iPhone nicht.

**Eigene App auf der Uhr: geprüft, nicht gebaut**
- Sie brächte bei seiner Uhr keine dichteren Messungen (siehe oben), nur schnellere Übertragung, kostet Akku (ein Training läuft den ganzen Tag) und zeigt dauernd ein laufendes Training. HRV Schlag für Schlag gibt watchOS auch einer eigenen App nicht live.
- Mit seinem Weg der Installation geht sie nach heutigem Stand nicht: Ein Fehlerbericht bei GitHub (pookjw/HermesEnabler, Issue 54) beschreibt, dass SideStore eine App für die Uhr nicht installiert (Fehler 0xe8008015: die Kennung der Uhr fehlt im Profil, das SideStore erzeugt); SideStore und AltStore beschreiben selbst nur iOS. Eine einzelne Quelle, aber die einzige zum Thema. Eine Uhr-App bräuchte also einen anderen Weg der Installation (bezahltes Entwicklerkonto).
- v313: Takt 5 s statt 20 s. Die Uhr misst den Puls alle 5 s; öfter zu fragen brächte nichts. Damit steht ein Wert, der am iPhone angekommen ist, auch ohne iPhone-App 4.3 binnen 5 s in Track.; 4.3 spart nur das Fragen.
- Sofort ohne Bau möglich: eine Atemübung in „Achtsamkeit“ erzwingt eine HRV-Messung; ein auf der Uhr gestartetes Training überträgt den Puls sofort.
