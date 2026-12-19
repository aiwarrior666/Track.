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
- **Live** ohne neue Installation: Die Nachricht `nacht` liefert Pulsmessungen jeder Spanne bis 16 Std; Track. fragt sie für heute (Kennung `stress` statt eines Tags) beim Öffnen und alle 5 Minuten, solange die Seite offen ist.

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
- Den wahren Schlafbedarf zeigt nur eine Phase ohne Wecker (Kitamura: im Schnitt rund 1 Std über dem Gewohnten). Wer dauernd zu kurz schläft, liegt an der Untergrenze von 7 Std. Offener Vorschlag: Bedarf in den Einstellungen selbst festlegen.
- Die Apple Watch misst die HRV am Tag nur einige Male; Whoop misst rund um die Uhr. Bevel nutzt dieselben Daten wie Track.
- Zeiten früherer Einheiten (vor v310) gibt es nicht; betrifft nur den Stress des jeweiligen Tages, der schon gespeichert ist.
