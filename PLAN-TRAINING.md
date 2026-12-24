# Plan: Training planen, Gym und Laufen aus einem Guss

Sein Auftrag 24.12. nachts: „brauche lauf plan generator bzw. beides zsm ein trainings generator der aufeinander abgestimmt ist und sich gegenseitig beachtet. sehr wichtig dass das 10/10 funktioniert und nach neusten stand funktioniert“, dazu „trainings plan bewertung gesamt und jeweils übung + bessere alternative falls es welche gibt und wieso (passend zu zielen)“. **Nichts davon ist gebaut; gebaut wird erst auf sein Zeichen** (`WUENSCHE.md`, Paket „großer Umbau“).

Prototypen zum Rechnen, nicht in der App: `tests/werkzeug/trainingsplan/` (`woche.js` legt die Woche, `pruefen.js` prüft alle Wochen, `bloecke.js` schreibt fort und simuliert, `bewertung.js` bewertet einen Plan). Studien über PubMed gesucht (drei Durchgänge, 24.12.); mit ✓ von mir selbst am Abstract nachgelesen, der Rest aus den Berichten der Helfer. „Setzung“ = unsere Entscheidung ohne Beleg.

## Befund: der Generator von heute (nur Gym)
- 900 Antworten durchgerechnet: 440 verschiedene Pläne. Mit der neuen Bewertung (300 Pläne, gemessen am Muskelaufbau): Median 93 von 100 beim Ziel Muskelaufbau, 90 bei Kraft und Fit; schwach nur bei wenig Zeit (2 × 30 min: 71, 3 × 45 min: 87, ab 3 × 60 min: über 90).
- Geht ein auf: Tage, Minuten, Ziel, Erfahrung, Ort, eigene Übungen, „nie vorschlagen“, bis zu zwei Schwerpunkte.
- Geht nicht ein auf: „weniger wichtig“, Laufen, Schonen, Schlaf und Erholung, Gewichtsziel. Er passt die Menge nach dem Übernehmen nie an (nur die Gewichte steigen).
- Reicht die Zeit nicht für die Zielmenge (533 von 900), sagt er es nicht, man sieht es nur an den Balken.
- Urteil: gute Grundlage, bleibt der Baustein fürs Gym; die Woche, das Laufen und das Fortschreiben kommen darüber.

## Eingaben (ein Blatt, alles vorbelegt aus seinen Daten)
1. Was willst du: Muskeln · Beides · Ausdauer. Bestimmt, wer bei Platzmangel nachgibt.
2. Je Muskelgruppe: weniger · normal · mehr. „Weniger“ = halten (4 Sätze), „mehr“ = zuerst, bis 20 Sätze.
3. Laufen: Fitness · 5 km · 10 km · Halbmarathon (Marathon später), wahlweise mit Datum.
4. Minuten je Wochentag.
5. Schonen: Schulter · Knie · Rücken (sperrt Übungen; bei Knie auch Bergab und Sprünge).
Stand im Laufen kommt immer aus den echten Läufen, nie aus einer Selbsteinschätzung. VO2max der Uhr nur als Verlauf: Sie liegt im Schnitt rund 6 zu tief, im Einzelfall −18 bis +6 [V] ✓.

## Regeln zwischen Gym und Laufen
Hart = nie verletzt. Geht es nicht auf, gibt der Plan in fester Reihenfolge nach und sagt es in einem Satz (Gym kürzer → ein Lauf weniger → ein Gym-Tag weniger).
| Regel | Beleg |
|---|---|
| Laufen und Muskelaufbau vertragen sich: keine Abstriche bei der Menge fürs Gym, nur beim Abstand | 43 Studien: Muskelmasse −0,01, Kraft −0,06, Schnellkraft −0,28 [S] ✓ |
| Gym und Lauf nicht direkt hintereinander; geht es nur am selben Tag: Gym zuerst, mindestens 3, besser 6 Stunden Abstand. Ausnahme Ziel Ausdauer: harter Lauf zuerst | Trainierte: gleiche Einheit −0,66, getrennt −0,10 [P] ✓; Reihenfolge [E], Abstand [R] |
| Harter Lauf frühestens 48 Stunden nach schweren Beinen | Lauf am Folgetag bis zu 29 % kürzer bis zur Erschöpfung, Nachwirkung 24–48 h [D1] [D2]; genaue Stunden unsicher |
| Schwere Beine frühestens 24 Stunden nach einem harten Lauf; Oberkörper geht immer | Beinpresse nach 4 und 8 h schwächer, nach 24 h normal, Bankdrücken unberührt [Sp] |
| Langer Lauf nie am Tag der schweren Beine, möglichst 48 h Abstand | Setzung aus den beiden Zeilen darüber |
| Zwei harte Läufe und zwei Beintage je mit mindestens einem Tag dazwischen | Setzung |
| Laufen zählt als Ermüdung der Beine, nie als Satz | Ausdauer baut viel weniger Muskel auf als Krafttraining [G] |
| Beine liegen möglichst auf einem Tag, sobald gelaufen wird | folgt aus den Abständen; Häufigkeit ist fürs Wachsen egal [Pe] ✓ |

Geprüft (`pruefen.js`): alle 3240 Wochen (jede Auswahl an Tagen × Ziel × Beine × Minuten), eigene Prüfung unabhängig vom Planer: 0 Regelbrüche, 0 ohne Lösung; 1658 ganz nach Wunsch, 1582 mit ehrlichem Hinweis (zu wenig Tage oder Zeit). Noch nicht geprüft: die Stunden zwischen Gym und Lauf am selben Tag (der Prototyp kennt nur Tage) und die Einträge je Übung.

## Laufen
- Höchstens ein harter Lauf bis drei Läufe die Woche, zwei ab vier; der Rest locker. Ab vier Läufen 75–80 % locker. Freizeitläufer gewinnen eher mit „viel locker, etwas mittel, wenig hart“ [Ro] ✓.
- Harter Lauf: Abschnitte von 2–4 min, zusammen 15–25 min [In]; Weg 3 → 4 → 5 → 6 × 4 min (Setzung), danach schneller.
- **Kein Lauf länger als 110 % des längsten der letzten 30 Tage** (geplant +8 %): 10–30 % darüber stieg die Verletzungsrate auf das 1,64-fache; die Woche gegen die Vorwoche zeigte keinen Zusammenhang [F] ✓. Wochensumme +5–10 %, Sperre bei +30 % in zwei Wochen (Setzung).
- Puls: locker höchstens 79 % des Maximalpulses (sicher locker bis 70 %), Schwelle rund 90 % [Z]; Tempo aus Test oder Rennen, der Puls ist die Obergrenze. Test alle 6 Wochen: 5 km oder 30 min.
- Ziele: Fitness langer Lauf 60–90 min · 5 km 8–12 km · 10 km 12–16 km · Halbmarathon 16–21 km, 10–14 Wochen. Vor dem Rennen Umfang −41 bis −60 %, Härte und Häufigkeit bleiben [W]. Reicht die Zeit bis zum Datum nicht, sagt der Plan es.
- Pause: nichts nachholen, die 110 % gelten weiter; ab zwei Wochen bei 75 %, ab vier bei 50 % und zwei Wochen ohne harte Läufe (Setzung, so im Prototyp; strenger wäre 75 % ab einer Woche, 50–60 % ab zwei: beim Bau entscheiden). Fieber oder Brustbeschwerden: kein Training, bis alles weg ist.

## Gym
- Sätze zählen wie heute (Nebenmuskel halb [Pe] ✓). Ziel „mehr“ 10–20, „normal“ ab 10 (bei wenig Zeit ab 4), „weniger“ 4. Ab 10 Sätzen wächst es besser [A] ✓, über 20 kaum mehr. Höchstens 11 Sätze je Muskel und Einheit als weiche Grenze [Re].
- Am heutigen Generator zu ändern: obere Grenze 20 statt höher; Pausen 2 min bei großen, 90 s bei kleinen Übungen (Kraft weiter 3 min); „Last in der Dehnung“ nur, wo es belegt ist (Trizeps über Kopf [T] ✓, Beinbeugen sitzend, Wadenheben stehend; je eine kleine Studie); leichte Woche auf Anlass statt fest.
- Stillstand: nie von selbst mehr Sätze. Erst Anwesenheit, Reserve und Schlaf prüfen; unter 10 Sätzen +2, sonst anderer Bereich oder andere Übung (Setzung).

## Fortschreiben (jeden Sonntag neu, aus dem, was war)
1. Block: fünf Wochen aufbauen, eine leichte (Gym 60 % der Sätze, gleiches Gewicht; langer Lauf 70 %; darin der Test). Früher leicht, wenn zwei der drei Zeichen unten schlecht sind.
2. Drei Zeichen, zweimal die Woche: HRV der Nacht im eigenen Bereich · Gefühl (Morgen-Abfrage) · Puls beim gleichen Tempo. Nie eines allein. Gut: +5 % oder eine Runde mehr. Zwei schlecht: harter Lauf wird locker, Umfang −25 %. Vorbild ist eine Studie mit 30 Läufern: 10 km −6,2 % gegen −2,9 % mit festem Plan [N] ✓. Dort waren nur 10 % der Entscheidungen Kürzungen: Kürzt Stride. deutlich öfter, ist die Schwelle falsch.
3. Gym nicht nach HRV steuern (kein Nutzen belegt); dort steuern Wiederholungen und Reserve wie heute.
4. Verpasst: nichts nachholen, die Woche neu legen. Eine Woche, die passt, wird nicht umgeworfen (`bisher` in `woche.js`).
Geprüft (`bloecke.js`): 2000 erfundene Läufer, je 52 Wochen mit Ausfällen und Krankheit: 0 Läufe über der 110-%-Grenze, 0 harte in der Sperre.

## Bewertung des Plans
Es gibt keine wissenschaftlich geprüfte Note für Trainingspläne; selbst Trainer sind sich kaum einig (Übereinstimmung fast null [H]). Deshalb nur, was sich ausrechnen lässt, jeder Teil sichtbar, und als „passt zu deinem Ziel“ benannt, nie als Vorhersage.
- Muskelaufbau: Sätze je Muskel 35 (Wichtiges doppelt, „weniger“ halb) · Steigerung 20 · Alles dabei 15 · Übungen 15 · Verteilung 10 · Pausen 5. Kraft: Last, Häufigkeit und Reihenfolge der Hauptübungen statt Sätzen. Gewichte sind eine Setzung.
- Deckel: fehlt eine ganze Bewegung, höchstens 60; hat ein wichtiger Muskel unter 4 Sätzen, höchstens 84 („gut“). Stufen: ab 85 sehr gut, ab 70 gut, ab 50 brauchbar.
- Laufen und Woche: kein Punktwert, sondern die Regeln oben als Haken; ein Bruch steht als Satz mit Vorschlag.
- Verglichen wird, was er wirklich trainiert (letzte vier Wochen), mit dem Plan; weicht es ab, fragt Stride., ob der Plan nachgezogen werden soll.
- Je Übung: trifft den Zielmuskel 40 · Studien im direkten Vergleich 20 · bringt Neues in den Plan 15 · gut steigerbar 15 · Bewegung 10. Farbe und ein Satz, keine Zahl.
- **Alternative nur mit nennbarem Grund:** belegt besser · schließt eine Lücke · steht seit Wochen. Sonst „passt“. Vorgeschlagen wird, was die Punkte des ganzen Plans am meisten hebt (`besser()`); einem wichtigen Muskel wird nie eine eigene Übung genommen, Hauptübungen bleiben.
- Nie behaupten: mehr Sätze sind immer besser; freie Gewichte bauen mehr auf als Maschinen; 8–12 ist die Wachstumszone; bis zum Versagen ist nötig; leichte Wochen lassen wachsen.

## Bau in Scheiben (nach seiner Freigabe)
1. Bewertung und Alternativen für den heutigen Plan (rechnet nur, ändert nichts).
2. Eingaben „weniger/normal/mehr“, Schonen und die Änderungen am Gym-Generator.
3. Wochenplaner mit Läufen, Woche auf Heute und in Cardio; `woche.js` als Vorlage, `pruefen.js` als Testreihe.
4. Laufplan mit Fortschreiben, Test und Ziel mit Datum.
5. Anpassen nach den drei Zeichen; vorher vier Wochen still mitrechnen und mit seinem Gefühl vergleichen.
Fertig ist es, wenn: alle Wochen ohne Regelbruch · jede Abweichung in einem Satz begründet · 52 Wochen simuliert ohne Sprung · gleiche Eingabe gibt denselben Plan · seine eigene Woche kommt mit seinen Tagen von selbst heraus · ein frischer Prüfer hat gegengerechnet.

## Quellen
[A] ACSM 2026 https://doi.org/10.1249/MSS.0000000000003897 · [D1] Doma 2013 https://doi.org/10.1139/apnm-2012-0362 · [D2] Doma 2017 https://doi.org/10.1139/apnm-2017-0214 · [E] Eddens 2018 https://doi.org/10.1007/s40279-017-0784-1 · [F] Frandsen 2025 https://doi.org/10.1136/bjsports-2024-109380 · [G] Grgic 2019 https://doi.org/10.1007/s40279-018-1008-z · [H] Havers 2025 https://doi.org/10.5114/biolsport.2025.145911 · [In] https://doi.org/10.1016/j.jsams.2019.01.013 · [N] Nuuttila 2022 https://doi.org/10.1249/MSS.0000000000002968 · [P] Petré 2021 https://doi.org/10.1007/s40279-021-01426-9 · [Pe] Pelland 2026 https://doi.org/10.1007/s40279-025-02344-w · [R] Robineau 2016 https://doi.org/10.1519/JSC.0000000000000798 · [Re] Remmert 2026 https://doi.org/10.1007/s40279-026-02590-6 · [Ro] Rosenblat 2025 https://doi.org/10.1007/s40279-024-02149-3 · [S] Schumann 2022 https://doi.org/10.1007/s40279-021-01587-7 · [Sp] Sporer 2003 https://doi.org/10.1519/1533-4287(2003)017%3C0638:eoaeos%3E2.0.co;2 · [T] Maeo 2023 https://doi.org/10.1080/17461391.2022.2100279 · [V] Lambe 2026 https://doi.org/10.1016/j.mcpdig.2026.100357 · [W] Wang 2023 https://doi.org/10.1371/journal.pone.0282838 · [Z] https://doi.org/10.1007/s00421-025-05748-8
