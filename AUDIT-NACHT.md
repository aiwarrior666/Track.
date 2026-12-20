# Audit in der Nacht 20./21.12.2026 (Stand v320)

Auftrag: vollständiges System-Audit, elf Teile, danach ein zweiter Durchgang für die Teile 1, 2 und 3. Diese Datei wird nach jedem fertigen Teil fortgeschrieben. Keine privaten Zahlen.

Beginn: 20.12., 20:27 Uhr. Ende spätestens 21.12., 7:00 Uhr.

## Stand der elf Teile

| Nr. | Teil | Stand |
|---|---|---|
| 1 | Rechnungen | 1b (Belastung, Stress) geprüft, sieben Fehler behoben; 1a, 1c, 1d, 1e in Arbeit |
| 2 | Aussehen und Designfehler | offen |
| 3 | Daten | offen |
| 4 | Bedienung | offen |
| 5 | iPhone-Hülle und Server | offen |
| 6 | Sicherheit und Robustheit | offen |
| 7 | Tests selbst | offen |
| 8 | Doku gegen Wirklichkeit | offen |
| 9 | Aufräumen | offen |
| 10 | Offene Punkte und Messpunkte am Server | geprüft (Gegenprobe läuft) |
| 11 | Ist es der beste Weg? | offen |
| – | Zweiter Durchgang (Teile 1, 2, 3) | offen |

## Ausgangslage

- `node tests/alle.js` am Stand v320 (Commit f5e68b9), 20.12. 20:37 Uhr: „Alle Tests stimmen“, 2583 Prüfungen in 36 Reihen, keine Abweichung.
- Helfer: je Teil ein frischer Prüfer auf einer eingefrorenen Kopie von v320 (Teil 1 in fünf, Teil 2 in zwei, Teil 11 in fünf Stücken), danach je ein zweiter, der jeden Fund zu widerlegen versucht. Kein Fund kommt in diesen Bericht, bevor ich ihn selbst nachgestellt habe.

## Funde je Teil

## Teil 10: Offene Punkte und Messpunkte am Server

Selbst nachgestellt: die drei Skripte des Helfers ausgeführt, `track-diagnose-puls` selbst am Server gelesen (Zähler stimmen mit seiner Auswertung überein).

**Was am Server liegt (20.12., 20:35 Uhr)**
- `track-diagnose-puls`: ein Tag (20.12., 0:00 bis 19:31 Uhr, noch mit v318). `track-diagnose-schlaf`: sieben Morgen (14. bis 20.12.). `track-tag-…` (Rohwerte, seit v319): noch kein Dokument, weil das iPhone zuletzt um 19:31 Uhr hochgeladen hat, zwei Minuten bevor v319 entstand. Das erste kommt, sobald Track. mit v319 oder neuer geöffnet, Heute kurz gezeigt und die App verlassen wird.
- Ein Tagesdokument reicht nur bis zum letzten Verlassen der App an dem Tag; für volle Tage abends noch einmal öffnen und schließen.

**Wie oft die Uhr misst (ein Tag, nur Zähler und Abstände)**

| Reihe | Schlaf | Training | Alltag |
|---|---|---|---|
| Puls | 115 Messungen, üblich alle 253 s, längste Lücke 574 s | 361, üblich alle 5 s, längste 9 s | 341, üblich alle 72 s, jede zehnte Lücke über 308 s, längste 514 s |
| HRV (SDNN) | 101, alle 300 s, lückenlos | keine | 72, üblich alle 300 s, jede zehnte Lücke über 19 min |
| HRV (RMSSD) | 93, alle 300 s | keine | 83, üblich alle 300 s, jede zehnte Lücke über 15 min |

- Puls je wache Stunde ohne Training: 17 bis 41, im Schnitt 29 (alle 125 s). Bei 30 s wären es 120 je Stunde: erreicht wurde rund ein Viertel.
- HRV je wache Stunde: 1 bis 12, im Schnitt 6 bis 8. Am Tag kommt sie in gut der Hälfte der 5-Minuten-Fenster, in bewegten Stunden fast gar nicht.
- Verzug von der Uhr bis in Track.: **nicht messbar**, 0 Messungen. Der Messpunkt zählt den Verzug nur, wenn die App länger als 60 s mit Heute, Belastung oder dem Blatt Stress zu sehen ist; die einzige Sitzung mit v318 dauerte unter einer Minute. Einziger Hinweis: Beim Öffnen war der jüngste Puls 325 s alt (ein Wert, kein Urteil).

**Messpunkt Schlaf (offene Frage aus v290, Nacht morgens ohne Health)**
- 7 von 7 Morgen war die Nacht bei der ersten Antwort aus Health schon da, keine Nachfrage nötig. Kürzester Abstand vom Aufwachen bis zum Öffnen: 5,6 Minuten. Das Nachfragen aus v290 kam also nie zum Einsatz und ist am echten iPhone weiter unbelegt. Die Schwelle „nach drei bis fünf Morgen auswerten“ ist erreicht.

**Funde**
- **T10-1, wichtig, Doku (offen, deine Entscheidung mit Teil 11):** „Puls alle 30 s in Health“ steht in `PLAN-BELASTUNG.md:68`, in Kommentaren (`index.html:10840`, `10898`) und im Auftrag dieser Nacht. Gemessen an einem Tag: im Alltag üblich alle 72 s, im Schnitt alle 125 s. 30 s ist Apples Obergrenze, nicht dein Alltag. Ein Tag reicht nicht für ein festes Urteil; nach drei Tagen neu auswerten. Folge für Stress 2.0: siehe „Bester Weg“.
- **T10-2, wichtig (offen, du):** Damit der Verzug messbar wird: Uhr am Arm, Track. öffnen, die Stress-Karte auf Heute zwei bis drei Minuten offen lassen, dann die App verlassen. Zwei- bis dreimal am Tag, einmal direkt nach einem Training. Das stand bisher nirgends.
- **T10-3, klein, Fehler im Messpunkt (`index.html:10885`):** Eine Lücke über ein Training hinweg zählt als Lücke „im Alltag“ (Beispiel im Test-Browser: HRV alle 5 min, eine Stunde Training dazwischen; erwartet längste Lücke 300 s, gezählt 3901 s). Die langen HRV-Lücken „im Alltag“ oben sind deshalb sehr wahrscheinlich das Training. Nachstellen: `node …/audit/teil10/messpunkt.js`. Status: behoben (1b5ba9a), Prüfung `tests/schlaf.js` 15b.
- **T10-4, wichtig, Doku:** `PROGRESS.md`, „Am iPhone noch zu prüfen“ verlangt Prüfungen an Teilen, die es seit v309/v310 nicht mehr gibt (Ausgabe eintragen, Kalender → Tag, Wochenplan, Kurve Finanzen). Status: beim Nachziehen von `PROGRESS.md` gestrichen.
- **T10-5, klein, Doku:** „Offene Probleme“ führt Erledigtes weiter: `addFoldHTML`, `satzDelta`, `alJ` stehen nicht mehr im Code; `LOHN` und `tests/arbeit.js` sind weg; „Verbesserung ⓘ“ und die doppelten Zeilen bei Heute gibt es nicht mehr; Apple Pay gehört zur App Planer. Status: beim Nachziehen gestrichen.
- **T10-6, klein, deine Entscheidung:** Messpunkt Schlaf `[DIAG-sl01]` ausbauen (Empfehlung: ja, die Frage ist beantwortet, soweit Zähler sie beantworten können) oder weiterlaufen lassen.
- **T10-7, klein, bekannt, jetzt belegt:** Bei 320 px ist „Gesundheit“ in der Leiste 10 statt 11 px, die Unterzeile von „Letzter Lauf“ bricht in zwei Zeilen. Dein iPhone ist 390 px breit; Geschmacksfrage, nicht geändert.
- Belegt und unverändert: Falle Uhrzeit in `tests/lib.js:10` (zwischen 0 und 1 Uhr deutscher Zeit rechnet `tag(0)` den Vortag); kein CSP-Meta-Tag, Zoom gesperrt.

**Nicht geprüft:** Verzug (keine Daten), Rohwerte des Tages (kein Dokument), alle Tage außer dem 20.12., alles am echten iPhone.


## Teil 1b: Rechnungen Belastung und Stress

Selbst nachgestellt: alle acht Skripte des Helfers ausgeführt (rund 150 Handrechnungen zu TRIMP, Pulsmax, Ruhepuls, Ziel, Verhältnis, Stress je Messung, HRV-Grenzen, Basis aus 60 Tagen, Grenztage, Zeitumstellung; alle stimmen bis auf die Funde unten), dazu den Swift-Code der Pulsstufen selbst gelesen. Die Grundrechnung von Belastung und Stress stimmt mit Plan und Kommentaren überein. Neue Prüfungen in `tests/schlaf.js` (2b, 14c, 14d, 14e, 15b und eine Zeile in 2): am Stand v320 neun rot, jetzt alle grün.

- **T1b-1 · wichtig · Fehler · behoben (03a6fd4)**: Belastung von heute bleibt stehen, solange die App offen ist: der ältere gespeicherte Stand gewinnt gegen die Live-Messungen. Ort: `index.html` `blHH`. So sah man es: App morgens öffnen, offen lassen und trainieren: Die Belastung stieg nur um die Kraftsätze, nicht mit dem Puls (im Beispiel 0 % statt 20 %). Ursache: Es galt „der Stand mit mehr Minuten“, die iPhone-App zählt aber die Nacht mit, der Live-Stand nicht. Jetzt gilt der neuere Stand.
- **T1b-2 · wichtig · deine Entscheidung · offen**: Der angefangene Tag wird gegen ganze Tage gewertet: morgens immer „Ein ruhiger Tag“, „tiefer als sonst“, Schritte und Gesamtenergie „unter normal“. Ort: `index.html:11090 (Satz im Blatt Stress), index.html:11124–11126 (Trends), index.html:11040–11044 (Kacheln Schritte, Gesamtenergie, Trainingsdauer)`. So sieht man es: Morgens Heute → Stress-Karte antippen: Satz „Ein ruhiger Tag: Dein Stress liegt unter deinem üblichen Bereich.“ und Trends „tiefer als sonst“, obwohl der Tag erst begonnen hat. Gesundheit → Belastung: Kacheln „Schritte … unter normal“ und „Gesamtenergie … unter normal“ in Warnfarbe. Erwartet: Um 07:30 keine Wertung des Tages gegen ganze Tage (Prüfliste REVIEW.md: „Vergleichen alle Teile denselben Zeitraum?“). Tatsächlich: Satz „Ein ruhiger Tag …“, Trends „Stresswert 1 tiefer als sonst“, „Schritte 300 unter normal“, „Gesamtenergie 600 kcal unter normal“. Dazu: Die früheren Tage im Vergleich sind selbst nur der Stand des letzten Öffnens (bekannt, PROGRESS.md v319: „abends einmal Heute öffnen“). Vorschlag: Seine Entscheidung: Wertung erst ab einer festen Uhrzeit oder gegen den Stand früherer Tage zur selben Uhrzeit; bei Schritten und Energie heute nur die Zahl ohne Wertung.
- **T1b-3 · wichtig · deine Entscheidung · offen**: Belastungsverhältnis: Der angefangene Tag zählt als ganzer Tag mit, die Zahl ist morgens zu tief. Ort: `index.html:10813–10815 (blVerh rechnet ab morgen zurück, also mit heute)`. So sieht man es: Gesundheit → Belastung, Kachel „Verhältnis“ am Morgen: bei gleichmäßigem Training 0,89 statt 1,00; ein echtes 0,9 zeigt morgens „weniger als gewohnt“. Derselbe Wert geht als verhaeltnis_7_zu_28 in track-heute (index.html:12083), mit dem Claude den Tag plant. Erwartet: 1,00 bei 27 völlig gleichen Tagen (Kommentar index.html:10778: Schnitt der letzten 7 Tage ÷ Schnitt der 28 Tage). Tatsächlich: 0,89 um 06:30 Uhr; erst am Abend 1,00. Vorschlag: Seine Entscheidung: nur abgeschlossene Tage rechnen (gestern und davor, wie beim Ziel) oder den heutigen Tag erst abends einbeziehen.
- **T1b-4 · wichtig · deine Entscheidung · offen**: Belastungsverhältnis verschwindet für eine Woche, wenn an einem der letzten 7 Tage keine Pulsdaten da sind. Ort: `index.html:10807 (blSchnitt: l.length >= Math.min(7, n) verlangt für 7 Tage alle 7)`. So sieht man es: Uhr einen Tag nicht getragen: Die Kachel „Verhältnis“ fehlt 7 Tage lang, in track-heute fehlt verhaeltnis_7_zu_28. Für 28 Tage und das Ziel genügen dagegen 7 Tage mit Werten. Erwartet: 0,73 (Schnitt der vorhandenen Tage, wie die App die 28 Tage und das Ziel rechnet); 26 von 28 Tagen und heute haben Werte. Tatsächlich: kein Wert (null), Kachel fehlt. Vorschlag: Seine Entscheidung: für die 7 Tage eine eigene Mindestzahl (z. B. 5 von 7) oder Tage ohne Daten ausdrücklich als Lücke zeigen.
- **T1b-5 · wichtig · Fehler · behoben (dc47f6c)**: Tageslinie Stress an den Tagen der Zeitumstellung: Punkte stehen eine Stunde neben der Beschriftung, im Oktober läuft die letzte Stunde rechts aus der Karte. Ort: `index.html`, Tageslinie im Blatt Stress und auf Heute. An den zwei Tagen der Zeitumstellung stand jeder Punkt eine Stunde neben der Uhrzeit, im Oktober lief die letzte Stunde rechts aus der Karte. Jetzt teilt die Linie den Tag durch seine wahre Länge (23, 24 oder 25 Stunden).
- **T1b-6 · wichtig · Doku · offen, braucht den Mac**: Minuten je Pulsstufe werden zweimal verschieden gerechnet (live in der Seite, gespeichert von der iPhone-App); der Plan beschreibt nur eine davon. Ort: `PLAN-BELASTUNG.md:21 und index.html:10919–10921 (Zeit bis zur nächsten Messung, höchstens 10 min, nur wach) gegen ios/App/Gesundheit.swift:431–447 (jede Minute mit Messung zählt 1 Minute, auch im Schlaf)`. So sieht man es: Dieselbe Belastung eines Tages kann heute (live) anders sein als ab dem nächsten Abgleich (gespeichert); die Zahl kann nach dem Wiederöffnen der App sinken. Groß wird der Unterschied nur, wenn die Uhr bei erhöhtem Puls selten misst (ältere Uhren). Erwartet: eine Rechnung für beide Wege; PLAN-BELASTUNG.md:21 nennt für hh „Zeit bis zur nächsten Messung, höchstens 10 min“. Tatsächlich: Beispiel Puls 97 alle 5 Minuten über 3 Stunden: live 49 %, nach der Regel der iPhone-App (in JS nachgebildet, nicht am Gerät gemessen) 13 %. Vorschlag: Seine Entscheidung (betrifft ios/): eine Regel festlegen und beide Stellen samt Plan angleichen; bis dahin im Plan beide Regeln nennen.
- **T1b-7 · wichtig · Vermutung · am iPhone prüfen**: Vermutung: Schritte für den Stress zählen doppelt, wenn iPhone und Uhr dieselben Schritte melden. Ort: `ios/App/Gesundheit.swift:623 und 637 (einzelne Proben aller Quellen, kein Zusammenführen), index.html:10979 (Summe aller Proben der Viertelstunde)`. So sieht man es: Nicht am Gerät gezeigt. Folge wäre: Schon gut 50 echte Schritte in einer Viertelstunde nehmen sie aus dem Stress (Fläche „Bewegung“), die Schwelle von 100 gilt nur mit einem Gerät. Erwartet: 60 echte Schritte: alle 6 Messungen der halben Stunde zählen. Tatsächlich: mit zwei Proben zu je 60 (Uhr und iPhone, in der Seite nachgestellt): 3 von 6, die Viertelstunde fällt weg. Vorschlag: Am iPhone prüfen (track-tag-… am Server: Summe der Schritte des Tages gegen Health). Falls doppelt: in Swift je Minute über HKStatisticsCollectionQuery summieren (führt Quellen zusammen) oder in der Seite nur eine Quelle zählen.
- **T1b-8 · klein · Fehler · behoben (13788c7)**: Seite Belastung rechnet bei jedem Zeichnen rund 0,2 s (gebremst 0,8–1 s) für zwei Listen, die nie benutzt werden. Ort: `index.html` `blKachel`. Die Seite Belastung brauchte je Zeichnen rund 0,2 s (gebremst bis 1 s) für zwei Listen, die niemand benutzte; sie wird bei jeder neuen Pulsmessung neu gezeichnet. Jetzt 10 bis 30 ms, gleiche Kacheln.
- **T1b-9 · klein · deine Entscheidung · offen**: Belastung für Frauen: Vorfaktor 0,64 statt 0,86 aus Banisters Formel. Ort: `index.html:10801–10802 (b = 1,67, Faktor 0,64 bleibt); PLAN-BELASTUNG.md:14`. So sieht man es: Einstellungen → Gesundheit → Geschlecht „Frau“: Die Belastung ist niedriger als nach Banister. Ihn selbst (Mann) betrifft es nicht; wichtig erst für die veröffentlichte Fassung. Erwartet: nach Banister/Morton: Frauen 0,86 · e^(1,67 x) → im Beispiel TRIMP 66,29, 45 %. Tatsächlich: 0,64 · e^(1,67 x) → TRIMP 49,33, 36 %. Die Fassung mit 0,64 für beide gibt es auch in anderen Apps (z. B. „TRIMP exp“), die genannte Quelle rechnet aber mit 0,86. Vorschlag: Seine Entscheidung: 0,86 für Frauen übernehmen oder im Kommentar festhalten, dass bewusst die vereinfachte Fassung gilt.
- **T1b-10 · klein · Fehler · behoben (13788c7)**: Messungen nach dem Aufwachen zählen bis zum Ende der Viertelstunde als Schlaf. Ort: `index.html` `stViertel`. Messungen kurz nach dem Aufwachen trugen „Schlaf“ (ohne HRV, ohne Bewegungsfilter) und gingen in „Im Schlaf“ ein. Jetzt entscheidet jede Messung für sich.
- **T1b-11 · klein · Fehler · behoben (13788c7)**: Tageslinie: Lücke vor dem Einschlafen wird nicht markiert, wenn er nach Mitternacht ins Bett geht. Ort: `index.html`, Flächen der Tageslinie. Wer nach Mitternacht ins Bett geht und die Uhr vorher ablegt, bekam keine Fläche „ohne Uhr“ vor dem Schlaf. Jetzt ja.
- **T1b-12 · klein · Fehler · behoben (13788c7)**: Minuten je Stufe gehen am 25-Stunden-Tag beim Laden verloren, wenn eine Stufe über 1440 Minuten hat. Ort: `index.html` `normT`. Am Tag mit 25 Stunden gingen die Minuten je Stufe beim Laden verloren, wenn eine Stufe über 1440 Minuten hatte (praktisch kaum erreichbar). Grenze jetzt 1500.
- **T1b-13 · klein · deine Entscheidung · offen**: Erholung nach Training hängt am Viertelstunden-Raster: 13 Minuten Training nehmen 90 Minuten heraus, 14 Minuten nur 45. Ort: `index.html:10981–10983 (belastet, lang, raus)`. So sieht man es: Kurzes Training über eine Viertelstunden-Grenze (z. B. 10:07–10:20): Stress zählt erst ab 11:30 wieder; dasselbe Training 10:00–10:14: ab 10:45. Erwartet: gleiche Erholung für gleich lange Trainings (Beschreibung: 60 min, wenn die Belastung mindestens zwei Viertelstunden dauerte). Tatsächlich: die Regel zählt berührte Viertelstunden, nicht Dauer: 10:00–10:14 → wieder ab 10:45; 10:07–10:20 → wieder ab 11:30 (entspricht dem Wortlaut der Regel). Vorschlag: Seine Entscheidung, am besten mit Rechnung 2.0: Erholung nach der echten Dauer (z. B. 60 min ab 20 Minuten Belastung) und ab dem Ende des Trainings.
- **T1b-14 · klein · Doku · behoben (13788c7)**: Kommentare und Plan beschreiben an vier Stellen einen älteren Stand. Vier veraltete Stellen in Kommentaren und `PLAN-BELASTUNG.md` (Pulsmax „1 Minute“, Stress „je Viertelstunde gegen die HRV der Nacht“, „harte Sätze“, Basis „letzte Nacht“) an den Code angeglichen.
- **T1b-15 · klein · deine Entscheidung · offen**: Dieselbe Zahl heißt auf der Karte „Ø“, im Blatt unter Trends „Stresswert“ und am Server „schnitt“. Ort: `index.html:11064 (Karte „Ø“), index.html:11124 (Trends „Stresswert“), index.html:12084 (schnitt)`. So sieht man es: Blatt Stress: oben der Bogen mit dem Wert von jetzt, unten die Kachel „Stresswert“ mit dem Ø des Tages; wer liest, hält sie für dieselbe Größe. Erwartet: gleiche Größe überall gleich benannt (Prüfliste REVIEW.md). Tatsächlich: Karte „Ø 49“, Trends „Stresswert 49“ bei Bogen 31. Vorschlag: Seine Entscheidung: die Kachel „Ø Tag“ oder „Ø“ nennen.

**Nicht geprüft:** echtes iPhone und Uhr (alles Gelieferte ist nachgestellt), WebKit, Richtwerte des Plans an echten Tagen, Vergleich mit Bevel (braucht deine Bilder).

## Bester Weg

(offen)

## Was geprüft wurde, was nicht

(offen)
