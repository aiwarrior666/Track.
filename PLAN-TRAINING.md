# Plan: Training planen, Gym und Laufen aus einem Guss

Sein Auftrag 24.12. nachts: „brauche lauf plan generator bzw. beides zsm ein trainings generator der aufeinander abgestimmt ist und sich gegenseitig beachtet. sehr wichtig dass das 10/10 funktioniert und nach neusten stand funktioniert“, dazu „trainings plan bewertung gesamt und jeweils übung + bessere alternative falls es welche gibt und wieso (passend zu zielen)“. **Gebaut am 25.12.** (sein Wort: „generator … muss wirklich auf profi niveau sein besser als von bezahlten apps“): Aufbau in `BEREICHE.md`, „Trainingsplan“; Daten `T.tp`, `E.mu`.

Prüfen: `node tests/plan.js` (ruft `tests/werkzeug/trainingsplan/` auf: alle Wochen, ein Jahr mit Ausfällen, Mutationsprobe). Wer eine Regel ändert, ändert sie hier, im Kern und in der eigenen Fassung der Prüfung. Studien über PubMed gesucht (drei Durchgänge, 24.12.); mit ✓ selbst am Abstract nachgelesen, der Rest aus den Berichten der Helfer. „Setzung“ = unsere Entscheidung ohne Beleg.

## Befund: der Generator davor (nur Gym, „Plan erstellen“; er bleibt der Baustein fürs Gym)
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

Geprüft (`tests/plan.js`): 1143 Pläne je acht Wochen und 58 Leute je 52 Wochen mit Verschieben, Neulegen und Krankheit, gegen eine eigene Fassung dieser Regeln: 0 Brüche, auch über den Sonntag hinweg. Passt nicht alles, sagt der Plan es in einem Satz. Die Stunden am selben Tag stehen als Hinweis da, die App misst sie nicht.

## Laufen
- Höchstens ein harter Lauf bis drei Läufe die Woche, zwei ab vier; der Rest locker. Ab vier Läufen 75–80 % locker. Freizeitläufer gewinnen eher mit „viel locker, etwas mittel, wenig hart“ [Ro] ✓.
- Harter Lauf: Abschnitte von 2–4 min, zusammen 15–25 min [In]; Weg 3 → 4 → 5 → 6 × 4 min (Setzung), danach schneller.
- **Kein Lauf länger als 110 % des längsten der letzten 30 Tage** (geplant +8 %): 10–30 % darüber stieg die Verletzungsrate auf das 1,64-fache; die Woche gegen die Vorwoche zeigte keinen Zusammenhang [F] ✓. Wochensumme höchstens 10 % und 1 bis 3 km (je mehr er läuft, desto weniger) über der höchsten der letzten vier Wochen (Setzung; statt der Sperre bei +30 %): Wer einmal je Woche läuft, bekommt erst nach und nach alle Läufe, und der Plan sagt es. Zwei Läufe bleiben immer, sonst käme der Plan nie über einen hinaus.
- Anfang ohne Läufe: nach Zeit mit Gehpausen, 20 min, jede Woche 3 mehr (Knie 2), bis 35 min oder 5 km; das erste Harte, wenn der lange Lauf 4 km hat und nie in einer leichten Woche (Setzung).
- Puls: locker höchstens 79 % des Maximalpulses (sicher locker bis 70 %), Schwelle rund 90 % [Z]; Tempo aus Test oder Rennen, der Puls ist die Obergrenze. Test alle 6 Wochen: 5 km oder 30 min.
- Ziele: Fitness langer Lauf 60 min (danach wahlweise locker Rad) · 5 km 8–12 km · 10 km 12–16 km · Halbmarathon 16–21 km, 10–14 Wochen. Mit Datum wird vom Rennen rückwärts geplant: zwei Wochen zurücknehmen, davor drei aufbauen, davor eine leichte, davor immer vier und eine leichte; die größte Woche liegt so zwei bis drei Wochen vor dem Start. In der Rennwoche Umfang −41 bis −60 %, Härte und Häufigkeit bleiben [W], die Woche davor ein Viertel weniger, Halbmarathon 30 %; Rennen am Montag bis Mittwoch: entsprechend früher. Danach eine Woche nur locker, die zweite höchstens 70 % (Setzung). In den drei Tagen davor nichts Hartes, nichts Langes, keine schweren Beine; vier Tage danach nichts Hartes (Setzung). Reicht die Zeit bis zum Datum nicht, sagt der Plan es.
- Pause: nichts nachholen, die 110 % gelten weiter; ab zwei Wochen Lücke bei 75 % (`ref30`), ab vier bei 50 % und vier Wochen ohne harte Läufe (Setzung). Fieber oder Brustbeschwerden: kein Training, bis alles weg ist. Nach zwei und mehr Tagen krank: im Gym erst halbe Sätze (so viele Tage wie krank weniger einer, zwei bis fünf), Beine frühestens am dritten gesunden Tag, Läufe bis zum Ende der Woche höchstens halb so lang, nichts Hartes (Setzung). Der Block läuft weiter.

## Gym
- Sätze zählen wie heute (Nebenmuskel halb [Pe] ✓). Ziel „mehr“ 10–20, „normal“ ab 10 (bei wenig Zeit ab 4), „weniger“ 4. Ab 10 Sätzen wächst es besser [A] ✓, über 20 kaum mehr. Höchstens 11 Sätze je Muskel und Einheit als weiche Grenze [Re].
- Am heutigen Generator zu ändern: obere Grenze 20 statt höher; Pausen 2 min bei großen, 90 s bei kleinen Übungen (Kraft weiter 3 min); „Last in der Dehnung“ nur, wo es belegt ist (Trizeps über Kopf [T] ✓, Beinbeugen sitzend, Wadenheben stehend; je eine kleine Studie); leichte Woche auf Anlass statt fest.
- Stillstand: nie von selbst mehr Sätze. Erst Anwesenheit, Reserve und Schlaf prüfen; unter 10 Sätzen +2, sonst anderer Bereich oder andere Übung (Setzung).

## Fortschreiben (jeden Sonntag neu, aus dem, was war)
1. Block: fünf Wochen aufbauen, eine leichte (Gym halbe Sätze, gleiches Gewicht; langer Lauf 70 %; darin der Test). Früher leicht, wenn zwei der drei Zeichen unten schlecht sind.
2. Drei Zeichen, zweimal die Woche: HRV der Nacht im eigenen Bereich · Gefühl (Morgen-Abfrage) · Puls beim gleichen Tempo. Nie eines allein. Gut: +5 % oder eine Runde mehr. Zwei schlecht: harter Lauf wird locker, Umfang −25 %. Vorbild ist eine Studie mit 30 Läufern: 10 km −6,2 % gegen −2,9 % mit festem Plan [N] ✓. Dort waren nur 10 % der Entscheidungen Kürzungen: Kürzt Stride. deutlich öfter, ist die Schwelle falsch.
3. Gym nicht nach HRV steuern (kein Nutzen belegt); dort steuern Wiederholungen und Reserve wie heute.
4. Verpasst: nichts nachholen, die Woche neu legen. Eine Woche, die passt, wird nicht umgeworfen (gewohnte Tage zählen bei den Kosten).
Gebaut: fünf Wochen aufbauen, die sechste leicht (auch im Gym, `K.dl`) mit 5-km-Test, sobald er mit Ein- und Auslaufen (rund 7,5 km) unter der 110-%-Grenze liegt; Zeichen einmal je Woche (HRV der Nacht gegen die 53 Tage davor, Gefühl am Morgen, sonst Ruhepuls, Herzschläge im lockeren Lauf), dazu vor jedem harten Lauf der Rat für den Tag; geschafft heißt mindestens vier Fünftel der Belastung; ein Lauf an einem anderen Tag zählt für den geplanten mit der nächsten Strecke, für den langen ab drei Vierteln (`tpTreff`). „Plan ändern“ mit demselben Ziel läuft im Block weiter. Nach vier Wochen Pause halbe Strecke und eine lockere Woche.

## Bewertung des Plans
Es gibt keine wissenschaftlich geprüfte Note für Trainingspläne; selbst Trainer sind sich kaum einig (Übereinstimmung fast null [H]). Deshalb nur, was sich ausrechnen lässt, jeder Teil sichtbar, und als „passt zu deinem Ziel“ benannt, nie als Vorhersage.
- Muskelaufbau: Sätze je Muskel 35 (Wichtiges doppelt, „weniger“ halb) · Steigerung 20 · Alles dabei 15 · Übungen 15 · Verteilung 10 · Pausen 5. Kraft: Last, Häufigkeit und Reihenfolge der Hauptübungen statt Sätzen. Gewichte sind eine Setzung.
- Deckel: fehlt eine ganze Bewegung, höchstens 60; hat ein wichtiger Muskel unter 4 Sätzen oder ein anderer fast nichts (unter 2), höchstens 84 („gut“). Stufen: ab 85 sehr gut, ab 70 gut, ab 50 brauchbar.
- Laufen und Woche: kein Punktwert, sondern die Regeln oben als Haken; ein Bruch steht als Satz mit Vorschlag.
- Verglichen wird, was er wirklich trainiert (letzte vier Wochen), mit dem Plan; weicht es ab, fragt Stride., ob der Plan nachgezogen werden soll.
- Je Übung: trifft den Zielmuskel 40 · Studien im direkten Vergleich 20 · bringt Neues in den Plan 15 · gut steigerbar 15 · Bewegung 10. Farbe und ein Satz, keine Zahl.
- **Alternative nur mit nennbarem Grund:** belegt besser · schließt eine Lücke · steht seit Wochen. Sonst „passt“. Vorgeschlagen wird, was die Punkte des ganzen Plans am meisten hebt (`pcBesser`); einem wichtigen Muskel wird nie eine eigene Übung genommen, Hauptübungen bleiben (eine Grundübung geht nur, wenn dieselbe Bewegung in der Einheit schon weiter vorn steht). Zuerst die Lücke bei Wichtigem, dann ein Muskel, der leer ausgeht, dann der größte Gewinn; die Einheit bleibt in seiner Zeit; schweres Kreuzheben und schwer zu Lernendes nie.
- Nie behaupten: mehr Sätze sind immer besser; freie Gewichte bauen mehr auf als Maschinen; 8–12 ist die Wachstumszone; bis zum Versagen ist nötig; leichte Wochen lassen wachsen.

## Aufteilung selbst wählen (v354)
- Auf wie viele Tage sich die Sätze eines Muskels verteilen, ist fürs Wachsen zweitrangig [Pe]: Deshalb darf er frei wählen. Abstand der Beintage und Abstand zum harten Lauf gelten wie immer.
- Nachgerechnet 26.12. (fünf Wochenmuster, Ziel Muskeln und Beides, je alle fünf Wahlen): Ohne Wünsche hat die Brust ab drei Einheiten überall 10 Sätze wie automatisch, der Rücken 9,5 bis 13; bei nur zwei Einheiten die Brust 6 bis 8 (automatisch 8 bis 9). Ganzkörper gibt der hinteren Schulter und (bei 60 min) dem Bizeps weniger, den Beinen mehr.
- Mit drei Muskeln auf „mehr“ (Rücken, Schultern, Arme) und 60 min je Einheit bleibt der Brust bei Ganzkörper und Ober/Unter nur 4 bis 5 Sätze (automatisch und Torso/Extremitäten 6 bis 8): Die Wünsche nehmen die Zeit. Kein Bruch (Untergrenze 4, unter gut zwei Stunden die Woche weniger), aber dann passen Automatisch oder Torso/Extremitäten besser. Vorschlag für später, nur auf sein Wort: der Brust auch dann 6 lassen.
- Was nicht geht, sagt der Plan: zu wenige Tage (Drücken, Ziehen, Beine ab drei), zu wenig Platz zum Laufen, Ganzkörper mehr als dreimal.

## Offen
- Zeichen an seinen Wochen prüfen (nach vier Wochen): Kürzt der Plan öfter als rund jede zehnte Woche, ist die Schwelle zu streng.
- Kraft als eigenes Ziel im Trainingsplan („Plan erstellen“ kann es), Marathon, Radfahren als Einheit: nur auf sein Wort.
- Pausen je Übung setzt der Generator nicht; der Plan-Check zählt, was in den Einstellungen steht.

## Quellen
[A] ACSM 2026 https://doi.org/10.1249/MSS.0000000000003897 · [D1] Doma 2013 https://doi.org/10.1139/apnm-2012-0362 · [D2] Doma 2017 https://doi.org/10.1139/apnm-2017-0214 · [E] Eddens 2018 https://doi.org/10.1007/s40279-017-0784-1 · [F] Frandsen 2025 https://doi.org/10.1136/bjsports-2024-109380 · [G] Grgic 2019 https://doi.org/10.1007/s40279-018-1008-z · [H] Havers 2025 https://doi.org/10.5114/biolsport.2025.145911 · [In] https://doi.org/10.1016/j.jsams.2019.01.013 · [N] Nuuttila 2022 https://doi.org/10.1249/MSS.0000000000002968 · [P] Petré 2021 https://doi.org/10.1007/s40279-021-01426-9 · [Pe] Pelland 2026 https://doi.org/10.1007/s40279-025-02344-w · [R] Robineau 2016 https://doi.org/10.1519/JSC.0000000000000798 · [Re] Remmert 2026 https://doi.org/10.1007/s40279-026-02590-6 · [Ro] Rosenblat 2025 https://doi.org/10.1007/s40279-024-02149-3 · [S] Schumann 2022 https://doi.org/10.1007/s40279-021-01587-7 · [Sp] Sporer 2003 https://doi.org/10.1519/1533-4287(2003)017%3C0638:eoaeos%3E2.0.co;2 · [T] Maeo 2023 https://doi.org/10.1080/17461391.2022.2100279 · [V] Lambe 2026 https://doi.org/10.1016/j.mcpdig.2026.100357 · [W] Wang 2023 https://doi.org/10.1371/journal.pone.0282838 · [Z] https://doi.org/10.1007/s00421-025-05748-8
