# Track. – Design-System

Sein Wort vom 17.12.2026: „Ich will feste Design-Regeln … für jede Art von Elementen … damit man ein durchgängiges System hat. Wie Profi-Entwicklerteam mit Designern.“ Und: „Maximal durchdachtes Regelwerk. Simpel, aber alles abgedeckt. Systeme aufbauen von Grund auf. Soll Sinn machen und geil aussehen, funktionieren.“ Das löst „kein festes Regelwerk“ vom 1.12. ab.

Das System baut von unten nach oben. Jede Stufe benutzt nur, was die Stufe darunter festlegt:

**Grundwerte → Bausteine → Bedienteile → Gruppen → Flächen → Seite**

- Ein Wert steht an genau einer Stelle (eine Variable). Wer ihn ändert, ändert ihn überall.
- Jedes Teil gehört zu genau einer Art. Ein neues Teil nimmt eine bestehende Art (Abschnitt 9 führt in fünf Fragen hin). Passt keine: erst ihn fragen, dann die Art hier ergänzen, dann bauen.
- Diese Datei ist das Soll. Was die App davon noch nicht erfüllt, steht in Abschnitt 11, sonst nirgends.
- Stand: Fassung 2 (17.12.), von ihm noch nicht abgenommen. Gemessen am Bestand, nicht geschätzt (`tests/werkzeug/design-*.js`). Herleitung und Zitate: `BEREICHE.md`, „Design im Einzelnen“. Bilanz. trägt dasselbe System.

## 1. Leitsätze
1. **Ein System.** Gleiches sieht überall gleich aus. Eine Ausnahme braucht einen Grund, und der steht hier.
2. **Festes ist ruhig, Bewegliches ist Glas.** Was fest auf der Seite steht, ist eine einfarbige Fläche. Was gewählt ist oder schwebt, trägt den Glas-Ring.
3. **Eine Linie je Teil.** Kante oder Ring, nie beides, nie zwei dicht nebeneinander.
4. **Farbe heißt immer etwas.** Kein Schmuck ohne Bedeutung.
5. **Clean.** Ein Zeichen statt eines Worts, jede Angabe einmal je Ansicht, kein Knopf, wo ein Tipp auf das Teil selbst reicht.
6. **Groß vor dicht.** Erst die eine große Zahl, dann der Vergleich, dann die Einzelheiten.

## 2. Grundwerte
Sieben Leitern. Alles Weitere setzt sich nur aus ihnen zusammen.

### 2.1 Maß (eine Einheit: 4)
- Leiter: **4 · 8 · 12 · 16 · 24**. Andere Abstände gibt es nicht.
- 4 zwischen Dingen, die zusammengehören (Zahl und Einheit) · 8 zwischen Teilen einer Gruppe (Chips, Kacheln) · 12 zwischen Blöcken einer Seite und innen in der Karte · 16 Seitenrand · 24 vor einem neuen Abschnitt und Inhalt im Blatt.
- Tippfläche mindestens **44 × 44**, gemessen. Sieht ein Teil kleiner aus, wächst die unsichtbare Fläche.
- Höhen: Zeile 44, mit zweiter Zeile 52 · Knopf 44 · Feld 44 · Chip und Schalter 32 · runder Knopf 32 · Leiste 58.

### 2.2 Rundung (innen = außen − Abstand)
- Leiter: **32 Blatt → 24 Karte → 16 Kachel → 10 Klein**. Jede Stufe liegt 8 in der äußeren; so laufen die Ecken gleich.
- **Kapsel** (halbe Höhe) für alles Einzeilige, das man antippt: Knopf, Chip, Schalter, Feld, Leiste, Hinweis. **Kreis** für runde Knöpfe, Punkte, Symbole der Bereiche.
- Dünne Balken und Striche sind immer Kapseln.

### 2.3 Schrift
- Drei Schriften, jede mit einer Aufgabe: **Titel** (Outfit 700) für Titel, Abschnitte, Reiter und die eine große Zahl · **Zahl** (Track Mono) für jede Zahl in Karten, Listen, Kacheln, Feldern · **Text** (System) für alles andere. Wörter als Einheit stehen in Text.
- Leiter zum Lesen: **10** nur wo Platz zwingt · **11** Etikett (Achse, Wochentag, Leiste) · **12** Nebentext · **13** kleines Bedienteil und kleine Zahl (Chip, Schalter, Aktion als Schrift) · **14** Text und Listen · **15** Wert in einer Zeile und Knopf · **16** Eingabe und Abschnittstitel · **17** Reiter und Zahl im Satz.
- Leiter zum Zeigen: **20** Titel im Blatt · **24** mittlere Zahl · **30** Titel der Seite und Zahl in der Karte · **46** die große Zahl der Seite.
- Gewicht: 400 Text und Zahl · 500 Bedienteil · 600 Gewähltes, Knopf, Wert mit Gewicht · 700 nur Titelschrift.
- Eingaben nie kleiner als 16 (sonst zoomt das iPhone).
- Fließend nur, wo eine Zahl an Breite oder Höhe ihres Rahmens hängt (große Zahl der Seite, Zahl in der Heute-Karte): Ihr größter Wert ist eine Stufe; kleiner wird sie nur, wenn der Platz fehlt.

### 2.4 Farbe
Nur über Variablen, je hell, dunkel und Nachtblau.
- **Text**, drei Stufen: `--ink` Inhalt · `--muted` Nebentext · `--mid` das Leiseste. Alle ab 4,5 : 1.
- **Flächen**, drei Stufen über dem Grund `--bg`: **1** `--surface` hält Inhalt (Karte, Liste, Kachel, Feld, Bahn des Schalters) · **2** `--fill` ist zum Antippen (Nebenknopf, Kästchen, Plus und Minus) · **3** `--sel` gedrückt oder markiert. Im Blatt (`--sheet-fest`) liegt jede Stufe eine Spur heller.
- Ein Teil liegt immer mindestens eine Stufe über dem, worauf es steht: Ein Chip auf der Seite hat Stufe 1, in einer Karte Stufe 2.
- **Hausfarbe** `--accent` (Blau, in den Einstellungen wählbar) = Aktion. Voll gefüllt trägt sie nur der Hauptknopf. Sonst als Schrift (`--at`) und als Linie des Fortschritts. Heute und Planer tragen die Hausfarbe auch als Kennfarbe: Sie sind das Zuhause der App.
- **Bedeutung**: Grün `--good` besser, erledigt · Rot `--rot` schlechter, `--danger` löschen · Gold `--gold` Rekord.
- **Kennfarben**: Gesundheit lila, Finanzen orange, Training grün. Nur an Symbol, Punkt im Titel, Strich am gewählten Reiter und im Graphen. Nie an Überschrift, Knopf oder Gewähltem.
- **Verläufe** nur an: Hauptknopf, Linie und Fläche der Graphen, Licht hinter der Seite. In Listen trägt nur die Veränderung Farbe.

### 2.5 Linie
- **Kante** `--rand`: eine Linie von 1 px rund um Karte und Kachel (hell dazu ein kaum sichtbarer Schatten von 1 px, damit Weiß auf Hell hält) · `--rand-s` um Bedienteile.
- **Haarlinie** `--line`: nur zwischen Zeilen einer Liste.
- **Glas-Ring**: ein Gerätepixel, oben und unten hell, an den Seiten schwach, weicher Auslauf nach innen. Ein Baustein, erzeugt von `tests/werkzeug/glas-bau.js`.

### 2.6 Tiefe (vier Ebenen)
- **Grund** → **Fläche** (Karte, Kachel; liegt auf, ohne Schatten) → **Blatt** (deckend, dahinter dunkel und unscharf) → **Schwebendes** (Glas, durchscheinend, Unschärfe 24, weicher Schatten nach unten).
- Tiefer gehen heißt immer Blatt. Nie eine zweite Seite in der Seite.

### 2.7 Bewegung
- Zwei Kurven: `--aus` (kommt an, rollt aus) und `--feder` (federt leicht nach). Drei Dauern: kurz 0,15 s (gehen, drücken) · mittel 0,3 s (wechseln, gleiten) · lang 0,45 s (Blatt kommt).
- Nur mit Bedeutung: Markierung gleitet zur neuen Wahl, Blatt kommt von unten, Zahl zählt, Linie zeichnet sich. Alles fragt `ruhig()`.
- Haptik sparsam: Auswahl, Abhaken, Löschen, Starten, Speichern, Fehler.

## 3. Bausteine (das Kleinste)
- **Text**: Größe und Farbe aus den Leitern, je nach Aufgabe. Nie fett in der Textschrift über 600.
- **Zahl**: Zahlenschrift, Ziffern gleich breit, deutsch geschrieben (`kg()`, `eur()`), Einheit mit 4 Abstand in Text.
- **Zeichen** (Symbol): Linie statt Fläche, Strich am Bildschirm rund 2 px, runde Enden, Farbe wie die Schrift daneben. Größen 16, 20, 24.
- **Punkt**: Kreis 6 bis 8 in Kennfarbe oder Bedeutungsfarbe. Sagt „gehört zu“ oder „Zustand“.
- **Etikett und Wert**: Etikett klein und leise (11 oder 12, `--muted`), Wert darunter oder rechts (15 Zahl, `--ink`).
- **Veränderung**: Vorzeichen und Zahl, grün oder rot. Das Einzige in einer Liste, das Farbe trägt.

## 4. Bedienteile
- **Hauptknopf** `.primary`: Kapsel 44, Hausfarbe voll, Schrift weiß 15/600. Einer je Ansicht oder Blatt; im Blatt unten im Fuß.
- **Nebenknopf** `.ghost`: Kapsel 44, Fläche Stufe 2, Kante, Schrift 14/500. Löschend: dieselbe Kapsel mit roter Schrift, unter dem Hauptknopf. Steht er direkt neben einem Hauptknopf, trägt er dessen Schrift (15/600).
- **Runder Knopf** `.x`, `.add`, `#gear`, `.lx-m`: Kreis 32, Glas-Ring ohne Fläche. Nur am Rand einer Seite oder im Kopf eines Blatts.
- **Aktion als Schrift** `.sec-a`: keine Fläche, Schrift `--at` 13/600; löschend rot. Für die eine Aktion neben einer Überschrift und in Menüs.
- **Chip** `.chip`: Kapsel 32, Fläche eine Stufe über dem Grund, Kante, Schrift 13/500. Gewählt: Glas-Ring ohne Fläche, 600. Für eine Wahl aus wenigen, die nebeneinander passen.
- **Schalter** `.seg2`: Bahn als Kapsel 32 in Stufe 1 ohne Kante; die gewählte Seite ist ein gleitender Glas-Ring; Schrift 13/600, nicht gewählt `--muted`. Für zwei oder drei Ansichten desselben Inhalts.
- **Ein/Aus** `.tog`: Zeile in einer Liste, rechts der Schieber (Kapsel); an = grün.
- **Reiter der Seite** `.subtabs`: Titelschrift 17 ohne Fläche; gewählt `--ink` mit kurzem Strich in der Kennfarbe, sonst `--mid`.
- **Reiter im Blatt** `.lx-tab`: Kapsel 44; gewählt Glas-Ring.
- **Feld** `input`, `textarea`: Stufe 1, Kante, Kapsel (mehrzeilig Rundung 22), Schrift 16. Beim Tippen graue Kante, kein blauer Rahmen.
- **Kästchen** im Satz `.pv`, `.n`, `.chk`: 46 hoch, Stufe 2, Rundung 16, Zahl 17. **Plus und Minus**: Kreis, Stufe 2.

## 5. Gruppen
- **Zeile**: links Name (14), darunter Nebentext (12), rechts Wert (15 Zahl) oder Pfeil. Ein Tipp auf die Zeile öffnet. 44 oder 52 hoch.
- **Liste** `.entries`, `.rows`: eine Karte ohne Innenabstand, Zeilen mit Haarlinie dazwischen. Gruppentitel in der Liste 12/600, 32 hoch.
- **Klappzeile** (`foldHTML()`): Zeile mit Anzahl und Pfeil; aufgeklappt bleibt der Inhalt in derselben Karte.
- **Karte** `.card`: Kopf (Titel links, eine Auswahl oder Aktion rechts), dann Inhalt. Innen 12.
- **Kacheln** `.fig`: im Raster zu zweit oder zu dritt, 8 Abstand. Etikett 11 oben, Zahl 15 darunter.
- **Große Zahl** `.hero`: 46 Titelschrift, Einheit klein daneben, darunter eine Zeile Vergleich (12, Veränderung farbig).
- **Graph**: Linie 1,5 pt im Verlauf der Kennfarbe, endet im Punkt; Fläche läuft nach unten aus; Achsen links 11 Zahl `--mid`; Ablesen mit Schild.
- **Wochenleiste**: sieben Tage je 44 breit, Wochentag 11, Tag 17 Zahl; heute Glas-Ring.
- **Kopf eines Blatts**: Titel 20 links, Schließen rechts, deckend. **Fuß eines Blatts**: Hauptknopf, Löschen darunter; letztes Kind.
- **Leer**: ein Satz in `--muted` und die eine Aktion, die füllt. Nie eine leere Karte.

## 6. Flächen
- **Seite**: Grund mit Licht von oben, eine Spalte, Rand 16.
- **Blatt** `dialog`: deckend `--sheet-fest`, Rundung 32, Umriss, 8 vom Rand schwebend. Karten darin 8 vom Rand (darum 24). Vollbild (laufendes Training, Kalender) ohne Rand.
- **Menü** `.lx-pm`, `.pull-m`: Glas, Rundung 16, Zeilen 44 mit Rundung 10, löschend rot und zuletzt.
- **Hinweis** `.toast`: Glas-Kapsel über der Leiste, Text 14, höchstens eine Aktion.
- **Leiste unten** `.tabs-in`: Glas-Kapsel 58; der gewählte Bereich ist ein wandernder Ring.

Glas gibt es nur in drei Fällen: was **schwebt** (Leiste, Hinweis, Menü, Balken beim Anpassen), was **gewählt** ist (nur der Ring) und **runde Knöpfe am Rand**. Alles andere ist kein Glas.

## 7. Seite: der Aufbau
- Von oben nach unten: Titel mit runden Knöpfen → Reiter → große Zahl → Auswahl (Chips oder Schalter) → Graph → Karten → Listen → die eine Aktion.
- Höchstens ein Hauptknopf. Höchstens eine große Zahl. Was er selbst geordnet hat, ordnet die App nie um.
- Hell, dunkel, Nachtblau und 320 px Breite. Nichts seitlich abgeschnitten.

## 8. Zustände (für jedes Teil gleich)
- **Gewählt**: Glas-Ring, Schrift `--ink` und 600. Nie Fläche, nie Farbe.
- **Gedrückt**: Zeile bekommt Stufe 2 · Teil mit Fläche gibt nach (98 %) · Schrift oder Zeichen ohne Fläche 50 % Deckkraft.
- **Gesperrt**: 40 % Deckkraft.
- **Fokus** (Tastatur): Umriss 2 px in `--at`.
- **Fehler**: ein Satz in Rot unter dem Feld; nichts wird still gestrichen.
- **Leer**: siehe Gruppen. **Lädt**: der alte Wert bleibt stehen, bis der neue da ist; keine Platzhalter, die springen.

## 9. Neues Teil: in fünf Fragen zur Regel
1. Liegt es über dem Inhalt und scrollt nicht mit? → Schwebendes (Glas).
2. Öffnet es sich über die Seite? → Blatt.
3. Hält es Inhalt? → Karte; mehrere gleiche nebeneinander → Kacheln; untereinander → Liste.
4. Löst ein Tipp etwas aus? → die wichtigste Aktion der Ansicht: Hauptknopf; sonst Nebenknopf; neben einer Überschrift: Aktion als Schrift; am Rand: runder Knopf.
5. Wählt man damit etwas aus? → wenige Werte: Chips; zwei oder drei Ansichten: Schalter; an oder aus: Ein/Aus; Bereiche der Seite: Reiter.

Danach: Maße, Rundung, Schrift und Farbe aus den Leitern nehmen, nie einen eigenen Wert.

## 10. Wie sich das System ändert
- Eine Regel ändert sich nur mit seinem Wort. Aussehen immer als Bild: links „Heute“ oder „Vorher“, daneben die Varianten.
- Reihenfolge: hier ändern → den Grundwert an seiner einen Stelle ändern → `tests/design.js` nachziehen → jede Seite vorher und nachher ansehen (`tests/werkzeug/vorher-nachher.js`).
- Jede Änderung bekommt eine Zeile im Protokoll unten: Datum, was, warum. Was abgelöst wurde, geht mit Herleitung nach `BEREICHE.md`.
- Protokoll: 17.12. Fassung 1 (Bestand als Regeln) · 17.12. Fassung 2 (Aufbau von Grund auf; Leitern für Maß, Rundung und Schrift in ganzen Zahlen; Chip-Regel „eine Stufe über dem Grund“; Hausfarbe; Zeichen).

## 11. Was die App noch nicht erfüllt (Stand 17.12., gemessen)
Mit Grund, bleibt:
- Unschärfe der Menüs mit `saturate(1.2)`, Leiste und Hinweis 1.8: Im Menü schlug sonst Grün durch.
- Aktion in der Überschrift ist nur nach oben 44 hoch: Darunter beginnt die Karte.
- „Training verwerfen“ ist rote Schrift ohne Fläche: soll leise sein.
- Große Zahl 40 statt 46 bei 320 px Breite; die Zahl in den Karten auf Heute wächst mit der Höhe der Karte.

Noch offen (ändert das Aussehen leicht; Vorher/Nachher gezeigt am 17.12., wartet auf sein Wort; Vorlage: `tests/werkzeug/regeln-anwenden.py`):
- **Schrift**: Die App hat 26 Größen (unter anderem 10,5 · 11,5 · 12,5 · 13,5 · 14,5 · 18 · 19 · 22 · 25 · 28 · 34 · 52), keine läuft über eine Variable. Soll: die zwölf Stufen als Variablen `--t-…`.
- **Rundung**: 14 an Kästchen und Wochentag, 12 und 9 an einzelnen Teilen. Soll: 16 und 10.
- **Abstände** außerhalb der Leiter: 13, 18, 20, 22, 26, 28, 30 (Gesundheit → Gewicht, Blatt Notiz, Fortschritt).
- **Gedrückt** mit 50, 55, 60 und 70 %, **gesperrt** mit 28 bis 68 %.
- **Zeichen**: Strichstärken von 1,1 bis 2,6 im Code; am Bildschirm noch nicht gemessen.

Behoben am 17.12.: Plus und Minus an der Pause im Menü der Übung waren 40 breit zu tippen, jetzt 44.

## 12. Prüfung
- `node tests/design.js` misst an 19 Seiten und Blättern (390 px dunkel, 320 px hell): Schriftstufen, Rundungen, Milchglas nur an Schwebendem, Tippflächen und je Art von Teil seine Regel. Bis das Angleichen gebaut ist, kennt die Reihe die offenen Punkte aus Abschnitt 11 als Listen (`…_ALT`); alles Neue außerhalb der Regeln fällt auf. `STRENG=1` misst das Soll ohne diese Listen.
- Gegenprobe: Eine absichtlich verdorbene Kopie (`ALT=<ordner>`) muss rot werden.
- Den Ring und das Glas im Einzelnen messen `tests/glas.js` und `tests/auswahl.js`. Werkzeuge: `tests/werkzeug/LIESMICH.md`.
