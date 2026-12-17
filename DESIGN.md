# Track. – Design-Regeln

Sein Wort vom 17.12.2026: „Ich will feste Design-Regeln. Was welche Farbe, was transparent, was Glas usw. Für jede Art von Elementen feste Design-Regeln, damit man ein durchgängiges System hat. Wie Profi-Entwicklerteam mit Designern.“ Das löst „kein festes Regelwerk“ vom 1.12. ab.

So gilt diese Datei:
- Jede Art von Teil hat genau eine Regel (Abschnitt 8). Ein neues Teil nimmt eine bestehende Art. Passt keine: erst ihn fragen, dann die Regel hier ergänzen, dann bauen.
- Was heute von einer Regel abweicht, steht in Abschnitt 11, mit Grund oder mit Vorschlag. Sonst nirgends Ausnahmen.
- Eine Regel ändert sich nur mit seinem Wort (Tafel mit „Heute“ und A, B, C). Dann zuerst hier ändern, dann im Code, dann in `tests/design.js`.
- Die Regeln sind am Stand vom 17.12. gemessen (`tests/werkzeug/design-bestand.js`, `design-mass.js`, `design-muster.js`), nicht geschätzt. Stand: Entwurf 1, von ihm noch nicht abgenommen.
- Herleitung, Zitate und Verworfenes bleiben in `BEREICHE.md` („Design im Einzelnen“) und `ARCHIV.md`. Bilanz. trägt dieselben Regeln.

## 1. Grundsätze
1. Ein System. Gleiches sieht überall gleich aus, Ausnahmen nur mit Grund (12.12.: „will nicht verschiedene Systeme und Farben“).
2. Festes ist ruhig, Bewegliches ist Glas. Was fest auf der Seite steht, ist eine einfarbige Fläche. Was gewählt ist oder schwebt, trägt den Glas-Ring (17.12.: „nur Bereiche, die sich ändern und variabel sind“).
3. Nie zwei Linien nebeneinander (17.12.: „doppelte irgendwie unsauber“). Ein Teil hat eine Kante oder einen Ring, nie beides, und liegt nie mit eigener Kante in einem Teil mit Ring.
4. Farbe heißt immer etwas (Abschnitt 4). Schmuck ohne Bedeutung gibt es nicht.
5. Clean: ein Zeichen statt eines Worts, jede Angabe einmal je Ansicht, keine Fläche ohne Inhalt, kein Knopf, wo ein Tipp auf das Teil selbst reicht.
6. Größe vor Dichte: die große Zahl zuerst, darunter der Vergleich, dann die Einzelheiten.

## 2. Ebenen: was liegt worauf
- **Grund**: `--bg`, ein ruhiges Licht von oben (`--licht`). Sonst nichts.
- **Karte** (auf dem Grund): Fläche `--surface`, eine Kante `--rand` (eine Linie von 1 px), Rundung 24. Kein Schatten, kein Milchglas.
- **Kachel** (im Raster neben anderen): Fläche und Kante wie die Karte (`--surface`, `--rand`), Rundung 16.
- **Bedienteil** (Knopf, Chip, Feld): eigene Regel je Art, Abschnitt 8.
- **Blatt** (alles, was sich öffnet): deckend `--sheet-fest`, Rundung 32, Umriss `--rand-l`, 8 px vom Rand schwebend, dahinter abgedunkelt und unscharf (`::backdrop`). Vollbild (laufendes Training, Kalender) ohne Rand. Flächen im Blatt sind eine Stufe heller (dunkel 7 % statt 3,5 %).
- **Schwebendes** (liegt über dem Inhalt und scrollt nicht mit): Glas, Abschnitt 3.
- Tiefer gehen heißt immer Blatt. Nie eine zweite Seite in der Seite.

## 3. Glas, Transparenz, Deckend
Glas ist ein Baustein (Block „Glas (v303)“, erzeugt von `tests/werkzeug/glas-bau.js`): ein Ring von einem Gerätepixel, oben und unten hell, an den Seiten schwach, mit weichem Auslauf nach innen. Es gibt genau drei Fälle:
- **Gewähltes**: Ring ohne Fläche und ohne Farbe. Gewählter Chip, gewählter Reiter der Übung, gewählte Seite eines Schalters, gewählter Wochentag, heute in der Wochenleiste, gewählter Bereich in der Leiste unten.
- **Schwebendes**: Ring, durchscheinend, Unschärfe 24 px, weicher Schatten nach unten. Leiste unten, Hinweis, Menüs, Balken beim Anpassen. Die Unschärfe ist über das ganze Teil gleich.
- **Knöpfe am Rand** einer Seite oder eines Blatts: Ring ohne Fläche. Zahnrad, „+“, Schließen, „…“.

Alles andere ist kein Glas:
- Deckend: Blätter (`--sheet-fest`), der Kopf eines Blatts, Schilder im Graphen (`--schild`), Ringe um Punkte (`--cut`).
- Einfarbige Fläche mit einer Kante: Karten, Kacheln, Felder, nicht gewählte Knöpfe und Chips.
- Ohne Fläche: Text, Überschriften, Reiter der Seite, Zeilen in einer Liste (die Liste ist die Karte).

## 4. Farben und ihre Bedeutung
Farben nur über Variablen (hell `:root`, dunkel, Nachtblau). Jede Farbe hat eine Aufgabe:
- **Text**: `--ink` für Inhalt, `--muted` für Nebentext, `--mid` für das Leiseste (Achsen, nicht gewählte Reiter). Alle ab 4,5 : 1.
- **Flächen** (dunkel in Weiß mit Deckkraft): `--surface` 3,5 % (Karte, Kachel, Bahn des Schalters), `--fill` 10 % (Bedienteil: Nebenknopf, Zahlenfeld), `--sel` 16 % (gedrückt, markiert). Im Blatt je eine Stufe heller: 7 %, 12 %, 18 %.
- **Blau `--accent`** = Aktion. Voll blau ist nur der Hauptknopf (einer je Ansicht). Sonst Blau nur als Schrift für Aktionen (`--at`: „Hinzufügen“, „+“) und als Linie des Fortschritts.
- **Grün `--good`** = besser, erledigt. **Rot `--danger`** = löschen, **`--rot`** = schlechter und „heute“ im Kalender. **Gold `--gold`** = Rekord.
- **Kennfarbe des Bereichs** (Planer blau, Gesundheit lila, Finanzen orange, Training grün): am Symbol auf Heute, am Punkt im Titel, am Strich unter dem gewählten Reiter, an Linie und Fläche des Graphen. Nie an Überschriften, Knöpfen oder Gewähltem.
- **Verläufe** tragen nur: Hauptknopf, Linie und Fläche der Graphen, Licht hinter der Seite.
- In Listen trägt nur die Veränderung Farbe (grün oder rot), nie der Wert selbst.

## 5. Rundungen
Fünf Stufen, sonst keine:
- **Kapsel** (halbe Höhe): Knöpfe, Chips, Schalter, Leiste, Hinweis, einzeilige Felder (22 bei 44 hoch).
- **Kreis**: runde Knöpfe, Punkte, Symbole der Bereiche.
- **32**: Blatt. **24**: Karte, Liste. **16**: Kachel, Kästchen, Menü.
- Mehrzeiliges Textfeld: 22 wie das einzeilige Feld.

## 6. Schrift
Drei Schriften, jede mit einer Aufgabe:
- **Titel (Outfit, 700)**: Titel der Seite, Abschnittstitel, Reiter, Titel eines Blatts, die eine große Zahl über den Karten.
- **Zahl (Track Mono, 400 bis 600)**: jede Zahl in Karten, Listen, Kacheln und Feldern. Wörter als Einheit stehen in der Textschrift.
- **Text (System)**: alles andere.

Stufen (Größe in px):
- 46 große Zahl der Seite (40 bei 320 px Breite) · 32 große Zahl in einer Karte · 30 Titel der Seite · 20 Titel eines Blatts und große Eingabe
- 17 Reiter und Zahl im Satz · 16 Abschnittstitel und jede Eingabe (nie kleiner, sonst zoomt iOS) · 15 Wert in einer Zeile und Knopf
- 13,5 Text in Listen und Knopf ohne Gewicht · 13 Chip, Schalter, Aktion als Schrift, kleine Zahl · 12 Nebentext · 11 Etikett (Achse, Wochentag, Fuß; in der Leiste unten bei 320 px Breite 10)
- Gewicht: 400 Text, 500 Bedienteil und Zahl, 600 Gewähltes, Knopf und Wert mit Gewicht, 700 nur Titelschrift.

## 7. Maße
- **Seitenrand** 16. **Im Blatt**: Inhalt 24, Listen und Karten 8 (das Blatt selbst steht 8 vom Rand).
- **Abstand** zwischen Blöcken einer Seite 12; vor einem Abschnittstitel 24; Stufen 4 · 8 · 12 · 16 · 24.
- **Karte innen** 12 (oben 11, unten 9, weil die Schrift oben Luft hat); Karte auf Heute 15/18; Kachel 7/9; Liste ohne Innenabstand (die Zeilen tragen ihn).
- **Zeile** 44 einzeilig, 52 zweizeilig; Gruppentitel in Listen 32. Trennlinie nur zwischen Zeilen einer Liste, Haarlinie `--line`, nie um Karten.
- **Tippfläche** mindestens 44 × 44, gemessen mit `elementFromPoint`; wo das Teil kleiner aussieht, vergrößert `::after`. Aktionen in einer Überschrift wachsen nur nach oben.
- **Höhen**: Knopf 44 · Chip 32 · runder Knopf 30 (Seite) und 32 (Blatt) · Schalter 32 · Feld 44 · Leiste 58.
- Hell, dunkel, Nachtblau und 320 px Breite. Nichts seitlich abgeschnitten.

## 8. Teile: eine Regel je Art
Flächen und Inhalt
- **Karte** `.card`, `.ov`, `.reminds`: Ebene Karte. Oben der Kopf (Titel links, Auswahl oder Aktion rechts), dann der Inhalt.
- **Liste** `.entries`, `.rows`, `.folds`: eine Karte ohne Innenabstand, Zeilen mit Haarlinie dazwischen. Zeile: Name links (13,5), Wert rechts (15 Mono), Nebentext darunter (12, `--muted`). Ein Tipp auf die Zeile öffnet; kein eigener Knopf dafür.
- **Klappzeile** (`foldHTML()`): Zeile mit Anzahl rechts und Pfeil; aufgeklappt gehört der Inhalt zur selben Karte.
- **Kachel** `.fig`: Ebene Kachel. Etikett oben (11, `--muted`), Zahl darunter (15 Mono). Immer im Raster zu zweit oder zu dritt.
- **Kästchen** im Satz (`.pv`, `.n`, `.chk`): Fläche `--fill`, Kante `--rand-s`, Rundung 16.
- **Titel der Seite**: 30 Titelschrift, Punkt in der Kennfarbe; rechts die runden Knöpfe.
- **Abschnittstitel** `.sec`: 16 Titelschrift in `--ink`; rechts höchstens eine Aktion als blaue Schrift (`.sec-a`).
- **Große Zahl** `.hero`: 46 Titelschrift, Einheit klein daneben; darunter eine Zeile Vergleich (12 `--muted`, Veränderung grün oder rot).
- **Graph**: Linie 1,5 pt mit Verlauf in der Kennfarbe, endet im Punkt; Fläche läuft nach unten aus; Achsenzahlen links 11 Mono `--mid`; Ablesen mit Schild.
- **Symbol des Bereichs**: Kreis in der Kennfarbe, Zeichen in `--ic-ink`.

Bedienen
- **Hauptknopf** `.primary`: Kapsel 44, blauer Verlauf, Schrift weiß 15/600. Höchstens einer je Ansicht oder Blatt; im Blatt unten im Fuß.
- **Nebenknopf** `.ghost`: Kapsel 44, Fläche `--fill`, Kante `--rand-s`, Schrift `--ink` 13,5/500. Rot (`.danger`): dieselbe Kapsel, Schrift `--danger`, mittig, unter dem Hauptknopf.
- **Runder Knopf** `.x`, `.add`, `#gear`, `.lx-m`: Kreis, Glas-Ring ohne Fläche, Zeichen in `--ink`. Nur am Rand einer Seite oder im Kopf eines Blatts.
- **Aktion als Schrift** (`.sec-a`, Zeilen im Menü): keine Fläche, Schrift `--at`, 13/600; löschend `--danger`.
- **Chip** `.chip`: Kapsel 32, Fläche wie die Ebene darunter plus eine Stufe (`--fill`), Kante `--rand-s`, Schrift 13/500. Gewählt: Glas-Ring ohne Fläche, Schrift 600.
- **Schalter** `.seg2` (zwei oder drei Seiten): Bahn als Kapsel mit Fläche `--surface`, ohne Kante; die gewählte Seite ist ein gleitender Glas-Ring; Schrift 13/600, nicht gewählt `--muted`.
- **Ein/Aus** `.tog` mit `.sw`: Zeile in einer Liste, rechts der Schieber; an = `--good`.
- **Reiter der Seite** `.subtabs`: Titelschrift 17/700 ohne Fläche; gewählt `--ink` mit kurzem Strich in der Kennfarbe, sonst `--mid`.
- **Reiter im Blatt** `.lx-tab`: Kapsel 44; gewählt Glas-Ring.
- **Feld** `input`, `textarea`: Fläche `--surface`, Kante `--rand-s`, Rundung 22, Schrift 16. Beim Tippen eine graue Kante (`--mid`), blau nur bei Bedienung mit Tastatur.
- **Zahlenfeld** im Satz `.pv`, Nummer `.n`, Haken `.chk`: Kästchen 46 hoch, Zahl 17 Mono.
- **Wochenleiste** `.wd`: jeder Tag 44 breit, Tag als Zahl 17 Mono, Wochentag 11; heute Glas-Ring.

Schwebendes und Blätter
- **Leiste unten** `.tabs-in`: Glas-Kapsel 58; gewählter Bereich ein wandernder Ring; Zeichen `--ink`, nicht gewählt `--mid`.
- **Hinweis** `.toast`: Glas-Kapsel über der Leiste, Text 13,5, rechts höchstens eine Aktion („Rückgängig“).
- **Menü** `.lx-pm`, `.pull-m`: Glas, Rundung 16, Zeilen 44, löschend rot und zuletzt.
- **Blatt** `dialog`: Ebene Blatt. Kopf deckend mit Titel (20 Titelschrift) links und Schließen rechts; Inhalt; Fuß mit dem Hauptknopf, Löschen darunter. Lange Blätter für Zahlen über `openZ()`.

## 9. Zustände
- **Gewählt**: Glas-Ring, Schrift `--ink` und 600. Nie Fläche, nie Farbe.
- **Gedrückt**: Zeile bekommt `--fill`; Teil mit Fläche gibt nach (`scale(.98)`); Schrift oder Zeichen ohne Fläche 50 % Deckkraft.
- **Gesperrt**: 40 % Deckkraft, kein Zeiger.
- **Fokus** (Tastatur): Umriss 2 px `--at`; Felder beim Tippen graue Kante.
- **Leer**: ein Satz in `--muted` und die eine Aktion, die füllt. Keine leere Karte.
- **Besser, schlechter**: nur die Veränderung grün oder rot, mit Vorzeichen.

## 10. Bewegung
- Zwei Kurven für alles: `--aus` (kommt an, rollt aus) und `--feder` (federt leicht nach). Dauern: Kommen 0,3 bis 0,45 s, Gehen 0,15 bis 0,2 s, kleine Wechsel 0,15 bis 0,2 s.
- Bewegung nur mit Bedeutung: Markierung gleitet zur neuen Wahl, Blatt kommt von unten, große Zahl zählt, Linie zeichnet sich. Beim Wechsel des Bereichs nur kurzes Überblenden.
- Alles fragt `ruhig()` („Bewegung reduzieren“). Milchglas wächst über `backdrop-filter`, nie über Deckkraft.
- Haptik sparsam: Auswahl, Abhaken, Löschen, Starten, Speichern, Fehler.

## 11. Abweichungen heute (Stand 17.12., gemessen; dieselben Listen stehen in `tests/design.js`)
Mit Grund, bleiben:
- Unschärfe der Menüs mit `saturate(1.2)`, Leiste und Hinweis mit 1.8: Im Menü schlug sonst Grün durch.
- Termin-Block im Kalender Rundung 9: kleine Form wie in iOS.
- Aktion in der Überschrift (`.sec-a`) ist nur nach oben 44 hoch: Darunter beginnt die Karte.
- „Training verwerfen“ (`#l-del`) ist rote Schrift ohne Fläche: unter dem Hauptknopf, soll leise sein.
- Nebenknopf direkt neben einem Hauptknopf (Finanzen: „Ausgabe“ und „Einnahme“, `.duo`) trägt dessen Schrift 15/600: Das Paar soll gleich wirken.
- Große Zahl 40 statt 46 und Name in der Leiste 10 statt 11 bei 320 px Breite: Platz.

Ohne Grund, Vorschlag folgt als Tafel (ändert das Aussehen, er wählt):
- **Schrift**: sieben Größen außerhalb der Stufen an 38 Arten von Stellen. 12,5 (Schalter, Vergleich unter der großen Zahl, Aktion in der Überschrift, Chips im Blatt Notiz, Veränderung in Listen), 11,5 (kleine Zeile unter einem Namen), 14 (Name der Übung, Einheit, Wiederholungen), 14,5 (Hauptknopf im Training, Zeile im Blatt Plan), 16,4 (Einheit an der großen Zahl), 18 (Zahlenfeld im Satz, Pause), 22 (Plus und Minus im Blatt Wiegen, Titel im Training).
- **Rundung 14** statt 16: Kästchen im Satz (Zahlenfeld, Nummer, Haken) und Tag in der Wochenleiste.
- **Chip nicht gewählt**: Fläche `--surface` statt `--fill` in Gesundheit und im Blatt Notiz; Schrift 12, 12,5 und 13 je nach Ort.
- **Hauptknopf** im laufenden Training: Schrift 14,5 statt 15.
- **Abstände** zwischen Blöcken außerhalb der Stufen: 13, 18, 20, 22, 26, 28, 30 (Gesundheit → Gewicht, Blatt Notiz, Fortschritt). Noch nicht in der Testreihe.
- **Gedrückt**: Deckkraft 50, 55, 60 und 70 %. **Gesperrt**: 28, 35, 38, 40, 45 und 68 %. Noch nicht in der Testreihe.

Behoben am 17.12.: Plus und Minus an der Pause im Menü der Übung waren 40 breit zu tippen, jetzt 44 (sieht gleich aus).

## 12. Prüfung
- `node tests/design.js` misst an 19 Seiten und Blättern (390 px dunkel, 320 px hell): Schriftstufen, Rundungen, Milchglas nur an Schwebendem, Tippflächen ab 44 und je Art von Teil seine Regel (Karte, Kachel, Hauptknopf, Nebenknopf, Chip, Gewähltes, Schalter, runder Knopf, Feld, Abschnittstitel, Schwebendes, Blatt). Die Abweichungen aus Abschnitt 11 stehen dort als Listen (`…_ALT`); alles Neue außerhalb der Regeln fällt auf. `ZEIG=1` nennt jede bekannte Abweichung mit Ort.
- Gegenprobe: Eine absichtlich verdorbene Kopie (`ALT=<ordner>`) muss rot werden.
- Den Ring selbst und das Glas im Einzelnen messen weiter `tests/glas.js` und `tests/auswahl.js`.
- Werkzeuge zum Nachmessen und für Bilder: `tests/werkzeug/LIESMICH.md`.
