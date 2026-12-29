# System-Audit v357: Erholung, Schlafscore, StrideAge samt Alterungsrate, Belastung samt Ziel (29.12.2026)

Sein Auftrag: „tiefgründig analysieren, Kontingent und Zeit ist egal. Ich will, dass es optimal ist und repräsentativ anzeigt, wie es wirklich ist, passend zu Apple Watch Daten.“ Nur gelesen und gerechnet, an der App ist nichts geändert. **Gebaut wird erst auf sein Wort.** Zahlen aus seinen Tagen stehen nur im Chat.

**Weg:** 13 unabhängige Prüfer (je einer für jede Rechnung, die Statistik der Rate, den Weg der Daten aus Health, echte Tage, 14 erfundene Menschen über Monate, Messgenauigkeit, Stand der Technik samt Verständlichkeit; dazu drei, die die Formeln neu entwarfen, ohne unsere zu kennen), danach fünf Gegenprüfer, die 56 Funde widerlegen sollten und je Gebiet eine Fassung bauten. 12 Funde habe ich selbst am Code oder in der App nachgestellt. Zeilen meinen `index.html` v357.

**Fertiger Vorschlag:** `tests/werkzeug/audit-v357/vorschlag.patch` (alle fünf Gebiete zusammen, läuft ohne Fehler) und `vorschlag-mit-bedarf.patch` (dazu Schlafbedarf ohne Kante). Anwenden: `patch -p0 index.html < …`. Vor dem Bauen: Code lesen, Testreihen nachziehen (rund 50 geänderte Sollwerte, `belastungref.js` braucht dieselbe Regel), neue Prüfungen je Fund, frischer Prüfer.

## Urteil
- **Erholung:** richtig gerechnet und gut. Schwach ist der Rat daneben: Er übersieht Krankheitszeichen, das Training von heute und Überlastung.
- **Schlafscore:** richtig gerechnet, fast nur Schlafdauer (so gewollt und belegt). Fehler nur an Rändern, dazu eine Kante im Bedarf. Unsicherste Tageszahl: rund ± 11 Punkte allein durch die Uhr.
- **StrideAge:** vertretbar. Ein blinder Entwurf kommt für ihn bis auf 0,2 Jahre auf dasselbe. ± 3 Jahre stimmt.
- **Alterungsrate:** gerechnet wie beschrieben, aber nicht repräsentativ: für immer gedämpft, misst Jahreszeit und erste Uhr-Wochen mit.
- **Belastung:** guter Aufbau, zwei echte Fehler (Kante, Alltag ohne Bewegung). Das Ziel ist der schwächste Teil.

## Bestätigt und im Vorschlag gebaut
### Belastung
- **Kante (schwer):** Jede 5er-Pulsstufe zählte ganz oder gar nicht; ein Schlag Unterschied beim Ruhepuls machte bis zu 16 Punkte. Neu: Übergang weich über ± 5 % der Pulsreserve (`blGew`), größter Sprung 2.
- **Alltag ohne Bewegung (schwer):** Hoher Puls allein (Fieber, Stress, Hitze) sammelte Punkte. Neu: höchstens so viele Minuten, wie die Uhr als Trainingsminuten zählt, die mit dem höchsten Puls zuerst, ab 30 %. Ändert sein Ja vom 24.12. („Alltag ab 40 %“). Ohne Trainingsminuten aus Health wie bisher.
- **Lauf ohne gespeicherten Puls** zählte fast nichts und hieß „wenig belastet“: jetzt aus Dauer und Ø Puls; fehlt beides, steht „beim Training fehlt der Puls“ statt eines Urteils.
- Maximalpuls auch ohne Läufe einstellbar; „Viel Bewegung“ statt „Noch kein Training“ bei hoher Zahl.
### Ziel und „7 Tage“
- Neue Regel: **so viel wie sonst bei diesem Training, bei schwacher Erholung weniger, nie mehr.** Median der letzten acht gleichen Trainings aus 42 Tagen, 80 bis 120 %; je Punkt, den die Erholung mehr als 15 unter dem eigenen Median (60 Nächte) liegt, 1,5 % weniger, höchstens 40 %.
- Behebt: Ziel stieg nach schlechten Wochen; kurze Wege machten es zu „Ausdauer 10–20“ (Ausdauer jetzt ab 25 Punkten, Läufe nur gegen Läufe derselben Art); Ziel stand an Ruhetagen.
- Kein Ziel: heute „locker oder Pause“, krank, leichte Woche, Ruhetag. Worte erst ab 5 Punkten Abstand.
- „7 Tage“ gegen den Median von acht statt vier Wochen (nach Krankheit stand mehrere hundert Prozent), nicht mehr das Höhere aus zwei Fenstern.
### Erholung und Rat
- **Rat `erRat`, überall derselbe:** zwei oder mehr auffällige Vitalwerte (Temperatur nur nach oben) oder unter 30 → „heute locker oder Pause“; unter 45, oder unter 60 mit schwacher Woche → „heute eher locker“; unter 60 → „normal trainieren“; sonst „bereit für hartes Training“. Schon trainiert: kein Rat.
- **Ein „normal“** für Kacheln und Erholung (`nBreite`: Median, die schlimmsten 10 % der Abweichungen zählen nicht in die Breite). Vorher sagte die Kachel an gut der Hälfte der Tage „normal“, wo der Satz den Wert nannte.
- Atmung 6 statt 2 je Schwankung, höchstens 18. Nächte davor: durch mindestens drei geteilt. Nickerchen ohne Nacht unter 180 min zählt nicht als Nacht. Unter 10 HRV-Messungen nach einer Nacht mit 40: ohne HRV.
- Rechnung unter der Zahl geht auf; vor der 15. Nacht steht, wie viele fehlen; Hinweis „Dein Normal wird seit Wochen schlechter“ (28 Nächte gegen 61 bis 180 davor).
### Schlafscore (nur Fehler, die Formel bleibt wie von ihm am 26.12. gesagt)
- Über 90 min wach am Stück gab mehr Punkte als 85. Unbeantwortete Frage nach leerer Uhr zählte ab dem nächsten Tag als kurze Nacht. Spät angelegte Uhr: Es wird jetzt gefragt.
- Sätze: Hebel „Zu wenig Schlaf“ trotz genug im Schnitt; ab 90 „Nichts zu verbessern“; „einschlafen“ statt „ins Bett“; keine Uhrzeit bei Schicht und nach Fernreise. Mittagsschlaf ab 20 min zählt in der Bilanz. Richtwert unter 18 Jahren 9:00, ab 65 7:30.
### StrideAge und Rate
- Ruhepuls nach oben steiler (Apples Kurve mal ¾). Ohne Geschlechtswahl der Schnitt aus beiden. Krafttraining, das nur die Uhr kennt, zählt. „Sicherheit“ ohne neuen VO2max höchstens „mittel“, Alter des Werts wird genannt.
- **Alterungsrate = 1 + min(52, w) ÷ 52 · (Abstand jetzt − Abstand damals)**, jetzt und damals je der Schnitt des letzten und ersten Fünftels der Sonntage (höchstens 65, die ersten fünf zählen nicht). Nach 65 Sonntagen genau der Unterschied in der Kurve gegen dasselbe Vierteljahr davor. Vorher grau mit „aus n von 52 Wochen“, Farbe ab ± 0,5. Im ersten Jahr nicht genauer als heute, aber früher da und ehrlich beschriftet.
- **Blick nach vorn:** immer „wenn der Abstand bleibt“ (traf in der Simulation besser als die fortgeschriebene Rate). Verlauf 52 statt 26 Wochen.
- Aussehen ändert sich nur bei der Rate (graue Zahl, Zeile darunter): vor dem Bauen drei Varianten zeigen.

## Seine Entscheidung
1. **Schlafbedarf ohne Kante** (`vorschlag-mit-bedarf.patch`): Heute springt er bei genau sechs passenden Nächten in Viertelstunden; 1 min Unterschied im Schnitt kann 13 Punkte machen. Neu gleitend: jede freie Nacht zählt so weit, wie er davor ausgeruht war, der Richtwert wie zehn Nächte. Empfehlung: jetzt, sonst springt der Bedarf mitten in den 30 Morgen.
2. **Alltag nur mit Beleg** statt ab 40 % (siehe Belastung). Empfehlung: ja.

## Nur mit neuer iPhone-App (Mac)
- **4.6 bauen** (schickt den Schlaf der ganzen Nacht selbst).
- Version der Uhr und des Schlaf-Algorithmus mitschicken; bei Wechsel beginnt das Normal der HRV neu. Heute merkt die App nichts davon.
- Alle Trainings aus Health lesen (heute nur Laufen und Kraft), dazu Apples Anstrengungswert (lesbar seit iOS 18); er könnte die Abend-Frage ersetzen.
- Schlafdauer und Phasen aus derselben Quelle (eine zweite Schlaf-App verlängert sonst den Schlaf). Gelöschtes aus Health übernehmen. Schlaf über 18 Uhr nicht zerschneiden.

## Widerlegt oder bewusst gelassen (nicht wieder vorschlagen)
- Ruhepuls zu HRV 70:30 statt 50:50: höchstens 4 Punkte Unterschied, nicht besser.
- Gym-Puls halb zählen: macht die Zahl schlechter. Sätze nach Reserve: erst mit den 30 Abend-Antworten.
- Schlafbedarf fest 7:30, aus der Gewohnheit oder „holt nichts nach“: übersieht zu viel Schlafmangel.
- Tief, REM, SpO₂ in die Zahlen: Die Uhr misst sie zu ungenau.
- Schrittkurve: Die Zwischenwerte der Studie ließen sich nicht nachlesen, andere Quellen liegen bei unserer Kurve. Schlafdauer und Rhythmus im Alter: nur andere Setzungen.
- Alten VO2max ausblenden: sieht wie Altern aus. Gehen direkt nach dem Training, abklingende Woche, vier Tagesarten, Zeichen „über 120 % der Woche“ als Warnung: kein Gewinn.

## Übrige Blickwinkel
- **Stand der Technik:** keine veröffentlichte bessere Rechnung gefunden. Schlafindex, Tagesform und Gesundheitsalter von Apple sind für andere Apps nicht lesbar. Apples Gesundheitsalter (iOS 27.3) zählt anders und wird ihn einige Jahre jünger zeigen: im Blatt mit einem Satz erklären.
- **Sicherheit:** Weg der Daten in Ordnung (nur eigener Server, verschlüsselt). `[DIAG-st02]` schickt noch jede Rohmessung des Tages: ausbauen, wenn er zustimmt.
- **Löschen:** veraltete Kommentare 12561, 14067, 14085, 12326, 12337; `data-teile`/`data-farbe` 11684; Erholung hat als einzige kein Blatt mit Verlauf (Wunsch, nicht im Vorschlag).

## Nicht prüfbar
Ob die Zahlen zu seinem Gefühl passen (keine Morgen-Antworten in den Daten; seit dem 21.12. kommt am Server nichts an) · echtes iPhone · Alterungsrate an echten Monaten · unabhängige Studien zur Series 12 (keine gefunden). Viele Grenzen sind Setzungen; im Patch stehen sie als solche im Kommentar.
