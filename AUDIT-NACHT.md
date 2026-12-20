# Audit in der Nacht 20./21.12.2026 (Stand v320)

Auftrag: vollständiges System-Audit, elf Teile, danach ein zweiter Durchgang für die Teile 1, 2 und 3. Diese Datei wird nach jedem fertigen Teil fortgeschrieben. Keine privaten Zahlen.

Beginn: 20.12., 20:27 Uhr. Ende spätestens 21.12., 7:00 Uhr.

## Stand der elf Teile

| Nr. | Teil | Stand |
|---|---|---|
| 1 | Rechnungen | offen |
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
- **T10-3, klein, Fehler im Messpunkt (`index.html:10885`):** Eine Lücke über ein Training hinweg zählt als Lücke „im Alltag“ (Beispiel im Test-Browser: HRV alle 5 min, eine Stunde Training dazwischen; erwartet längste Lücke 300 s, gezählt 3901 s). Die langen HRV-Lücken „im Alltag“ oben sind deshalb sehr wahrscheinlich das Training. Nachstellen: `node …/audit/teil10/messpunkt.js`. Status: siehe „Behoben“.
- **T10-4, wichtig, Doku:** `PROGRESS.md`, „Am iPhone noch zu prüfen“ verlangt Prüfungen an Teilen, die es seit v309/v310 nicht mehr gibt (Ausgabe eintragen, Kalender → Tag, Wochenplan, Kurve Finanzen). Status: beim Nachziehen von `PROGRESS.md` gestrichen.
- **T10-5, klein, Doku:** „Offene Probleme“ führt Erledigtes weiter: `addFoldHTML`, `satzDelta`, `alJ` stehen nicht mehr im Code; `LOHN` und `tests/arbeit.js` sind weg; „Verbesserung ⓘ“ und die doppelten Zeilen bei Heute gibt es nicht mehr; Apple Pay gehört zur App Planer. Status: beim Nachziehen gestrichen.
- **T10-6, klein, deine Entscheidung:** Messpunkt Schlaf `[DIAG-sl01]` ausbauen (Empfehlung: ja, die Frage ist beantwortet, soweit Zähler sie beantworten können) oder weiterlaufen lassen.
- **T10-7, klein, bekannt, jetzt belegt:** Bei 320 px ist „Gesundheit“ in der Leiste 10 statt 11 px, die Unterzeile von „Letzter Lauf“ bricht in zwei Zeilen. Dein iPhone ist 390 px breit; Geschmacksfrage, nicht geändert.
- Belegt und unverändert: Falle Uhrzeit in `tests/lib.js:10` (zwischen 0 und 1 Uhr deutscher Zeit rechnet `tag(0)` den Vortag); kein CSP-Meta-Tag, Zoom gesperrt.

**Nicht geprüft:** Verzug (keine Daten), Rohwerte des Tages (kein Dokument), alle Tage außer dem 20.12., alles am echten iPhone.


## Bester Weg

(offen)

## Was geprüft wurde, was nicht

(offen)
